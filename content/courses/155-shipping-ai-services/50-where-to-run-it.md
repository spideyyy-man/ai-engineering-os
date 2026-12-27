---
title: Where to run it
minutes: 15
keywords: deployment serverless Cloud Run Lambda Kubernetes GPU cold start autoscaling queue worker liveness readiness probe rollback
---

You have an image, and now you need a machine. Choose badly, and the first user each morning waits half a minute, answers are cut off at 29 seconds, or a GPU costs money all night while nobody uses it.

A service that calls a **hosted** model is a light program. It mostly waits. A service that runs **its own** model needs a GPU. Decide this first, because it changes everything after it.

## Four places

| | Serverless functions | Container platform | Kubernetes | GPU host |
|---|---|---|---|---|
| You hand over | A function or an image | An image | Images and a description of the whole system | An image with a model server |
| Fits this traffic | Rare, or in sudden bursts | Most web services | Many services, with a team to look after them | Steady use of your own model |
| Cold start | Yes, after a quiet time | Only if you let it go to zero copies | None while copies are running | Long: the weights must load |
| Long requests | Hard limits | Up to a limit that you can set | You decide | You decide |
| You pay for | Time in use | Running copies | The machines, busy or not, and people's time | The GPU, busy or not |

A **cold start** is the wait while a new copy starts. For a small Python service it is often a few seconds. With your own model it is more. Google says that a GPU instance on its Cloud Run starts in about 5 seconds, and loading the model comes on top. In its own lab tests, it took 11 to 35 seconds from zero to the first word.

If that is too long, keep at least one copy running. You then pay for quiet hours too.

Look up the limits before you decide. These are from December 2026:

- **Google Cloud Run**: a request may take 5 minutes by default and 60 at most.
- **AWS Lambda**: up to 30 minutes for work started by an event, and 15 for the newer functions that answer web requests.
- **Amazon API Gateway**, often placed in front of Lambda: 29 seconds by default for a normal response. Streaming has other limits.

The shortest limit on the path wins. Also check whether the platform passes on a stream piece by piece.

## Worked example: how much runs at once?

Requests per day times seconds per request gives the busy time. Each answer takes 10 seconds, nearly all of it waiting for the model, and the busiest hour has 20% of the day's requests:

| Questions a day | Busy time | At once in the peak hour |
|---|---|---|
| 500 | 1.4 hours | 100 x 10 / 3,600 = 0.3 |
| 10,000 | 27.8 hours | 2,000 x 10 / 3,600 = 5.6 |
| 100,000 | 278 hours | 20,000 x 10 / 3,600 = 56 |

Now compare two ways of paying. On a platform that gives **each request its own copy**, you pay for the busy time: 1.4, 27.8 or 278 hours a day. With **two copies that always run**, you pay for 48 hours a day in all three rows. An `async` service can hold dozens of waiting requests in one process, so two copies are enough even for the last row. In a test, one copy of the service from the first lesson answered 60 requests at once in the time of a single one.

Few requests favour the first, and many favour the second. The exact point depends on prices and memory. Remember the reason: a model call is long and idle, and paying for each waiting request separately gets expensive.

```check
A company tool gets 40 questions a day, all between 9 and 17. Each takes 8 seconds. It uses a hosted model. Where do you start?
- [ ] A GPU host, because it is an AI service
- [ ] Kubernetes, so that it can grow later
- [x] A serverless or container platform that can go to zero
- [ ] Two large servers, to avoid every cold start
> The busy time is 40 x 8 = 320 seconds a day. The model runs at the provider, so no GPU is needed. A few seconds of cold start now and then is a small price here, and the same image can move to another platform later.
```

Kubernetes is powerful and has a price in time: somebody must know it, update it and be on call. Many AI job adverts ask for it because larger companies already run it. For a first service, choose a container platform.

For your own model, start from the memory numbers in **Memory for weights and cache**. A GPU pays off when it is busy, so also read **Batching and throughput**.

## Slow jobs go into a queue

Reading a 300-page contract takes 6 minutes. No user should hold a connection open for that. A phone locks, a proxy gives up, a new version is released, and the work is lost.

Accept the job, answer at once with status **202** ("accepted") and an ID, and let a separate **worker** do the work. Here is the whole idea with SQLite as the queue. It runs in this page, with a database in memory:

```python run
# app/jobs.py
import sqlite3
import uuid

def connect(path=":memory:"):          # in the service: "jobs.db"
    db = sqlite3.connect(path, autocommit=True)
    db.execute("""create table if not exists jobs (id text primary key,
                  input text, status text default 'waiting', result text)""")
    return db

def add(db, text):
    job_id = str(uuid.uuid4())
    db.execute("insert into jobs (id, input) values (?, ?)", (job_id, text))
    return job_id

def claim(db):
    """Take the oldest waiting job. One statement, so no two workers share one."""
    return db.execute("""update jobs set status = 'running' where id =
        (select id from jobs where status = 'waiting' order by rowid limit 1)
        returning id, input""").fetchone()

def finish(db, job_id, result):
    db.execute("update jobs set status = 'done', result = ? where id = ?",
               (result, job_id))
```

Three requests come in, and each gets its ID at once. Then two workers start:

```python run
db = connect()
for text in ("contract A", "contract B", "contract C"):
    add(db, text)

first, second = claim(db), claim(db)            # two workers
finish(db, first[0], f"summary of {first[1]}")

for row in db.execute("select input, status, result from jobs"):
    print(row)
```

One job is done, one is running and one waits. Now the worker with contract B dies. Add `print(claim(db), claim(db))` before the loop. The second call finds nothing, and contract B stays "running" for ever. Real queues repair this.

Two endpoints complete the service:

```python
# app/main.py
from contextlib import closing

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from app import jobs

app = FastAPI()

class JobRequest(BaseModel):
    text: str

@app.post("/jobs", status_code=202)
def create_job(body: JobRequest) -> dict[str, str]:
    with closing(jobs.connect()) as db:
        return {"id": jobs.add(db, body.text)}

@app.get("/jobs/{job_id}")
def read_job(job_id: str) -> dict[str, str | None]:
    with closing(jobs.connect()) as db:
        row = db.execute("select status, result from jobs where id = ?", (job_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Unknown job.")
    return {"status": row[0], "result": row[1]}
```

The worker is a loop: `claim`, call the model, `finish`. In production, use the queue of your platform, or a library on top of Redis or Postgres. Real queues add what is missing here: if a worker dies, its job becomes free again after a time. Then a job can run **twice**, so make the work idempotent, as in **Keys, limits and retries**.

FastAPI's `BackgroundTasks` is not such a queue. It runs in the same process, and a restart loses the task. It suits small extras, such as sending an email.

A queue also protects you in a rush. 500 uploads at once make a longer wait, not 500 model calls at the same moment. Watch the age of the **oldest waiting job**. If it grows, add workers.

## Two health questions

The platform asks each copy two questions, and it acts differently on the answers:

| | Liveness | Readiness |
|---|---|---|
| Question | Is this copy stuck for good? | Can this copy take a request now? |
| On "no" | It is **restarted** | It gets **no new requests**, and keeps running |
| Say "no" when | The program no longer responds | It is still loading, is shutting down, or is full |
| Do not check | Anything outside the program | The model provider |

Why not the provider? If it goes down, it goes down for all copies together. With the provider in the **liveness** check, all copies restart, again and again, and nothing gets better. With it in the **readiness** check, all copies stop taking requests, and your fallback and your honest message never reach anyone.

In Kubernetes, this looks like this:

```yaml
containers:
  - name: assistant
    image: registry.example.com/assistant:3f9c2ab
    ports:
      - containerPort: 8000
    startupProbe:
      httpGet: { path: /health/live, port: 8000 }
      periodSeconds: 5
      failureThreshold: 60
    livenessProbe:
      httpGet: { path: /health/live, port: 8000 }
      periodSeconds: 10
      timeoutSeconds: 3
      failureThreshold: 3
    readinessProbe:
      httpGet: { path: /health/ready, port: 8000 }
      periodSeconds: 5
```

The **startup probe** holds back the other two until it succeeds once. Here it allows 60 x 5 = 300 seconds, which leaves time to load a model.

```check
A copy that loads its own model needs 90 seconds to start. It has only a liveness check, every 10 seconds, and 3 failures in a row cause a restart. What happens?
- [ ] It starts after 90 seconds, and then the checks begin
- [ ] It gets requests too early and answers them slowly
- [x] It is restarted again and again, and never finishes loading
- [ ] It is marked as not ready until the model is loaded
> After about 30 seconds the third check fails and the copy is killed, long before it is ready. A startup probe gives it time. Raising the liveness limit would also work, but then a stuck copy is noticed later.
```

When a copy must stop, for a new version for example, it first gets a signal and then some time. In Kubernetes the default is 30 seconds. Use it to finish open answers. If yours can be longer, raise the limit, and keep uvicorn's `--timeout-graceful-shutdown` a little below it.

## Roll back the prompt as well as the code

An answer depends on code, prompt, model and settings, so a bad release can come from any of them. **Monitoring and rollout** asks for a way back that is one setting, not a new release. There are two ways to have it:

| | Go back to the previous image | Switch the prompt inside the image |
|---|---|---|
| How | Deploy the last good tag | Keep the last good `release.toml` in the image too, and choose with an environment variable |
| Brings back | Everything together | Only prompt, model and settings |
| Good for | Any problem | A bad prompt or model, when the new code should stay |
| Watch out for | You also lose the bug fixes in that image | Test the old prompt with the **new** code before you need it |

Never edit a prompt directly in production to fix a problem. The next release would silently bring the old one back.

Some things do not roll back on their own:

- **Saved data.** If the new version changed a table, the old code may not be able to read it. First add the new column, and remove the old one only in a later release.
- **Cached answers and waiting jobs.** Put the release ID in the cache key and in the job.
- **The provider's side.** A model that has been switched off cannot come back. Note its end date.

Practise it once. Measure how long it takes from the decision to the old answers.

## Common mistakes

- Choosing the platform by fashion. Write down requests a day, seconds per request and the longest job, and the table answers most of it.
- Scaling on CPU load. A service that waits for a model has an idle CPU even when it is full. Use the number of open requests, or the age of the oldest job.
- Adding copies without looking at the provider's rate limit. Ten copies reach it ten times sooner.
- One copy only. Each release and each crash is then an outage.

# Objectives

- choose a place to run a service from its traffic, its longest request and its cost
- estimate how many requests are open at once
- move a slow job out of the request and into a queue
- decide what belongs in a liveness check and what belongs in a readiness check
- plan a rollback that covers the prompt, the model and the data

# Exercise

Write `plan(copies, now)`, which decides what a platform does with each copy of a service. Return a dict with two lists of names, in the given order: `"restart"` and `"send"` (copies that get new requests).

Each copy is a dict:

- `name`
- `started`: `True` once loading is finished
- `heartbeat`: the time in seconds when its main loop last showed a sign of life
- `draining`: `True` if it is shutting down
- `open` and `max_open`: how many requests it has, and how many it can hold
- `provider_ok`: whether its last call to the model provider worked

Restart a copy that has started and whose heartbeat is **more than** 30 seconds old. Loading may take long, so never restart a copy that has not started. Send requests to a copy that has started, is not being restarted, is not draining and has room for one more.

Think about what `provider_ok` should change.

```python starter
def plan(copies, now):
    restart = []
    send = [c["name"] for c in copies if c["started"] and c["provider_ok"]]
    return {"restart": restart, "send": send}


def copy(name, **changes):
    normal = {"started": True, "heartbeat": 100, "draining": False, "open": 0, "max_open": 50, "provider_ok": True}
    return {"name": name, **normal, **changes}
```

```python solution
def plan(copies, now):
    def stuck(c):
        return c["started"] and now - c["heartbeat"] > 30

    def ready(c):
        return c["started"] and not stuck(c) and not c["draining"] and c["open"] < c["max_open"]

    return {
        "restart": [c["name"] for c in copies if stuck(c)],
        "send": [c["name"] for c in copies if ready(c)],
    }


def copy(name, **changes):
    normal = {"started": True, "heartbeat": 100, "draining": False, "open": 0, "max_open": 50, "provider_ok": True}
    return {"name": name, **normal, **changes}
```

```python checks
plan([copy("a"), copy("b", heartbeat=60), copy("c", heartbeat=70)], 100)  # => {"restart": ["b"], "send": ["a", "c"]}
plan([copy("a", started=False, heartbeat=0), copy("b")], 100)  # => {"restart": [], "send": ["b"]}
plan([copy("a", draining=True), copy("b", open=50), copy("c", open=49)], 100)  # => {"restart": [], "send": ["c"]}
plan([copy("a", provider_ok=False), copy("b", provider_ok=False)], 100)  # => {"restart": [], "send": ["a", "b"]}
```

# Hints

- Write one small function for each question: is this copy stuck, and is it ready? Then build the two lists from them.
- The order of the conditions matters for a copy that is still loading. Its heartbeat may be old, and that is no reason to restart it.
- If the provider is down, it is down for every copy. Imagine that all of them say "not ready": who then shows the user your fallback message?

# Learn more

- video | [Kubernetes Health Checks with Readiness and Liveness Probes](https://www.youtube.com/watch?v=x23TA2XSqRA) | Daily Code Buffer | The two checks in a running cluster.
- read | [Liveness, Readiness, and Startup Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) | Kubernetes documentation | What each probe does, and a warning about careless liveness checks.
- read | [Implementing health checks](https://aws.amazon.com/builders-library/implementing-health-checks/) | Amazon Builders' Library | What can go wrong when a health check looks at other systems.
- read | [A Guide to AI Cold Starts on Cloud Run](https://cloud.google.com/blog/topics/developers-practitioners/a-guide-to-ai-cold-starts-on-cloud-run) | Google Cloud | Where the time goes when a model starts from zero, and how to shorten it.
