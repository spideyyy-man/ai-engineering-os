---
title: Keys, limits and retries
minutes: 15
keywords: secrets API key environment variable rate limit token bucket 429 idempotency key fallback circuit breaker Retry-After
---

Your service is online. On Monday someone finds the API key in your repository. On Tuesday one user's script sends 5,000 questions. On Wednesday the model provider is down for an hour. None of these is a bug in your prompt, and each can end the product.

## Keep keys out of the code

A key in a file that you commit stays in the history, even after you delete the line. Read it from the **environment**, the set of named values that the system gives a program when it starts:

```python
# app/settings.py
import os

MODEL_API_KEY = os.environ["MODEL_API_KEY"]
```

The square brackets matter. If the key is missing, the program stops at once with `KeyError: 'MODEL_API_KEY'`. With `os.environ.get(...)` it would start, look healthy and fail on the first user.

- On your laptop, keep the values in a `.env` file and list it in `.gitignore`.
- In production, use the platform's secret store, which sets the variable for you.
- Use a separate key for each environment, with a spending limit where the provider offers one.
- If a key leaks, **revoke it first**. Cleaning the history comes later, because copies may already exist.

## Give each user a limit

The provider limits your account as a whole. Without limits of your own, one busy user takes everyone's share and your budget. First you must know who is asking, so give each customer a key for your service. Then count per customer.

A **token bucket** is a common way to count. These tokens are permits and have nothing to do with the words of a model. Each user has a bucket that holds at most `capacity` permits. It refills at a steady `rate`, and each request takes one. If the bucket is empty, the request is refused.

### Worked example

Capacity 3, rate 0.5 per second, and the bucket starts full:

| Time | Permits before | Request | Permits after |
|---|---|---|---|
| 0 s | 3 | 3 at once, all accepted | 0 |
| 1 s | 0.5 | refused, wait 1 s more | 0.5 |
| 2 s | 1 | accepted | 0 |
| 60 s | 3, not 29 | accepted | 2 |

So a user can have a short burst of 3, and 30 requests a minute over a longer time. The refusal is status **429**, "too many requests", and the header `Retry-After` says how many seconds to wait. You will write `TokenBucket` in the exercise. Here it guards an endpoint:

```python
# app/limits.py
import math
import time
from typing import Annotated

from fastapi import Depends, Header, HTTPException

from app.bucket import TokenBucket

CUSTOMERS = {"demo-key-anna": "anna", "demo-key-ben": "ben"}  # in production: a database, with hashed keys
buckets: dict[str, TokenBucket] = {}

def current_user(x_api_key: Annotated[str, Header()]) -> str:
    if x_api_key not in CUSTOMERS:
        raise HTTPException(401, "Unknown API key.")
    return CUSTOMERS[x_api_key]

def limited_user(user: Annotated[str, Depends(current_user)]) -> str:
    if user not in buckets:
        buckets[user] = TokenBucket(rate=0.5, capacity=3, clock=time.monotonic)
    wait = buckets[user].take()
    if wait > 0:
        raise HTTPException(429, "Too many requests.", headers={"Retry-After": str(math.ceil(wait))})
    return user
```

An endpoint asks for it with a parameter, `user: Annotated[str, Depends(limited_user)]`.

```check
You run 4 copies of this service behind a load balancer that spreads requests evenly. Each copy keeps its buckets in memory. What limit does a heavy user get in practice?
- [ ] The same as before, because the code did not change
- [ ] A quarter of it, because the copies share the bucket
- [x] About four times as much, because each copy counts alone
- [ ] None at all, because in-memory limits need one user per copy
> Each copy sees a quarter of the requests and has a full bucket for this user. To count together, keep the buckets in a shared store such as Redis, and update them in one atomic step.
```

Requests are not equal: one with a long document can cost a hundred times more than a short one. So add a daily budget in model tokens or money for each user. The lesson **Latency and cost** shows how to compute it.

## Retry with a deadline

**Monitoring and rollout** covers which errors to retry, backoff and jitter. A service needs one thing more. Your user is waiting, so there must be a total time after which you give up:

```python
# app/retry.py
import asyncio
import random
import time

RETRYABLE = {429, 500, 502, 503, 504}  # check your provider's list

class ProviderError(Exception):
    def __init__(self, status: int, retry_after: float | None = None):
        super().__init__(f"provider returned {status}")
        self.status = status
        self.retry_after = retry_after

async def with_retries(call, *, tries=3, base=0.5, cap=8.0, budget=20.0):
    deadline = time.monotonic() + budget
    for attempt in range(1, tries + 1):
        try:
            return await call()
        except ProviderError as error:
            wait = error.retry_after
            if wait is None:
                wait = random.uniform(0, min(cap, base * 2 ** (attempt - 1)))
            too_late = time.monotonic() + wait > deadline
            if error.status not in RETRYABLE or attempt == tries or too_late:
                raise
            await asyncio.sleep(wait)
```

Watch it decide. This version has the same rules without `async`, a fake clock instead of real waiting, and a list of made-up replies instead of a provider:

```python run
import random

random.seed(1)

def with_retries(replies, tries=3, base=0.5, cap=8.0, budget=20.0):
    clock = 0.0
    for attempt, (status, retry_after) in enumerate(replies[:tries], start=1):
        clock += 1.0                         # each call takes a second
        if status == 200:
            return f"answer after {clock:.1f} s, {attempt} call(s)"
        wait = retry_after
        if wait is None:
            wait = random.uniform(0, min(cap, base * 2 ** (attempt - 1)))
        if status not in {429, 500, 502, 503, 504}:
            return f"gave up at {clock:.1f} s: {status} will not get better"
        if attempt == tries or clock + wait > budget:
            return f"gave up at {clock:.1f} s: no try or no time left"
        clock += wait

print("short hiccup: ", with_retries([(503, None), (503, None), (200, None)]))
print("wrong request:", with_retries([(400, None), (200, None)]))
print("long wait:    ", with_retries([(429, 60), (200, None)]))
print("outage:       ", with_retries([(503, None)] * 9))
```

If the provider says "wait 60 seconds" and your budget is 20, waiting is pointless. The code fails at once, and you can try something else. Set `tries=9`: in an outage, the user now waits about 19 seconds before anyone tells them.

The budget covers the waits. Each call needs its own timeout as well, as in the last lesson.

> [!WARNING]
> Retry in one place only. The Google SRE book describes a stack in which three layers each retry 3 times. One click can then cause 4 x 4 x 4 = 64 attempts on a database that is already struggling. Many provider libraries retry by default, so switch that off or count it in.

With a stream, retry only **before the first word** has gone out. After that, a second try would write a different answer under half of the first.

## The same request twice

A phone loses its connection after sending a question. The app sends it again. Now you pay for two answers, and if the request also books a table, there are two bookings.

The client can prevent this with an **idempotency key**: a random ID, made once for each action and sent again with each retry. The server remembers what it did for that key.

```python
# app/once.py
import asyncio

from fastapi import HTTPException

started: dict[tuple[str, str], tuple[str, asyncio.Task]] = {}

async def once(user: str, key: str, question: str, work):
    slot = (user, key)
    if slot not in started:
        started[slot] = (question, asyncio.create_task(work(question)))
    known_question, task = started[slot]
    if known_question != question:
        raise HTTPException(422, "This idempotency key belongs to another request.")
    try:
        return await asyncio.shield(task)
    except Exception:
        if started.get(slot) == (known_question, task):
            del started[slot]  # a failed try may be repeated
        raise
```

Four details do the work:

- The user is part of the slot, so nobody can read another person's answer by guessing a key.
- The **task** is stored before it is finished. A retry that arrives during the first call waits for it and does not start a second one.
- `shield` keeps the work running when the first client is gone. That is the case we want to rescue.
- A key that comes back with another question is a bug in the client, so say so.

In production, store this in a database and delete entries after a day or so. This dictionary forgets everything on a restart and grows without end.

```check
A client creates a new idempotency key for every HTTP request it sends, including retries. What does this protect against?
- [ ] Double answers, but only when the server restarts
- [ ] Double bookings, but not double model calls
- [ ] Everything, because the keys are unique
- [x] Nothing, because a retry looks like a new action
> The key must identify what the user wanted to do. It has to be created once, before the first try, and repeated with each retry.
```

## When the provider is down

Retries help with a short hiccup. In a real outage they only add waiting. Decide in advance what comes next:

| Fallback | Good for | Watch out for |
|---|---|---|
| The same model from another region or cloud | Keeping the same behaviour | Its own keys, limits and data rules |
| Another model | Most outages | The prompt may work less well, so run your evals on it now and not during the outage |
| A simpler feature, such as search results without a summary | Products where the model is an extra | It must work without the model |
| An honest message | Always, as the last step | Say what to do next |

```python
# app/answer.py
from fastapi import HTTPException

from app.retry import RETRYABLE, ProviderError, with_retries

MODELS = ["main-model", "backup-model"]

async def answer(question: str, call_model) -> tuple[str, str]:
    for model in MODELS:
        try:
            text = await with_retries(lambda: call_model(model, question), budget=8)
            return model, text
        except ProviderError as error:
            if error.status not in RETRYABLE:
                raise  # a bad request stays bad with another model
    raise HTTPException(503, "The assistant is unavailable. Please try again in a few minutes.")
```

Return and log which model answered. Otherwise a fallback can run for weeks before anyone wonders why the answers got worse.

During a long outage, even the first try wastes time for each user. A **circuit breaker** remembers recent failures. After, say, 5 in a row it skips the main model for 30 seconds, then lets one request through to test it.

## Common mistakes

- Printing the settings or the request headers in a log. Keys end up there.
- Limiting by IP address only. A whole office can share one, and an attacker can have many.
- A fallback that nobody has tried. Switch the main model off in a test environment once a month.
- Retrying a 429 that means "your monthly budget is used up". Waiting two seconds will not change that.

# Objectives

- load a secret so that a missing one stops the service at the start
- compute what a token bucket allows, and return a useful 429
- write retries that respect a deadline and do not multiply
- use an idempotency key so that a repeated request does its work once
- choose a fallback for a provider outage

# Exercise

Write the class `TokenBucket`. It gets `rate` (permits per second), `capacity` and `clock`, a function that returns the time in seconds. The bucket starts full.

`take()` first refills the bucket for the time that has passed, never above `capacity`. If there is at least 1 permit, it takes one and returns `0`. Otherwise it takes nothing and returns how many seconds are left until there is 1 permit.

Always read the time from `clock()`. That way a test does not have to wait. `replay` is ready for you: it calls `take()` at the given times and collects the results.

```python starter
class TokenBucket:
    def __init__(self, rate, capacity, clock):
        self.rate = rate
        self.capacity = capacity
        self.clock = clock

    def take(self):
        return 0


def replay(rate, capacity, times):
    now = times[0]
    bucket = TokenBucket(rate, capacity, clock=lambda: now)
    results = []
    for now in times:
        results.append(bucket.take())
    return results
```

```python solution
class TokenBucket:
    def __init__(self, rate, capacity, clock):
        self.rate = rate
        self.capacity = capacity
        self.clock = clock
        self.permits = capacity
        self.updated = clock()

    def take(self):
        now = self.clock()
        self.permits = min(self.capacity, self.permits + (now - self.updated) * self.rate)
        self.updated = now
        if self.permits >= 1:
            self.permits -= 1
            return 0
        return (1 - self.permits) / self.rate


def replay(rate, capacity, times):
    now = times[0]
    bucket = TokenBucket(rate, capacity, clock=lambda: now)
    results = []
    for now in times:
        results.append(bucket.take())
    return results
```

```python checks
replay(0.5, 3, [0, 0, 0, 1, 2])  # => [0, 0, 0, 1, 0]
replay(1, 2, [0, 0, 100, 100, 100])  # => [0, 0, 0, 0, 1]
replay(0.25, 1, [50, 50, 51, 52, 54])  # => [0, 4, 3, 2, 0]
```

# Hints

- You need no timer that fills the bucket. Remember when you last looked, and add the permits for the time since then.
- `__init__` needs two more values: the current number of permits, and the time of the last update, read from the clock. Do not assume that the clock starts at 0.
- Refill with `min(capacity, permits + seconds * rate)` and store the new time, also when you refuse. The missing part of a permit is `1 - permits`, and dividing it by `rate` gives seconds.

# Learn more

- video | [Design a Distributed Rate Limiter](https://www.youtube.com/watch?v=MIJFyUPG4Z4) | Hello Interview | Token buckets, and how several servers can share them.
- read | [Designing robust and predictable APIs with idempotency](https://stripe.com/blog/idempotency) | Stripe | Why a lost reply is the hard case, and how keys solve it.
- read | [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) | Google SRE Book | How retries turn a small problem into an outage.
- read | [Config](https://12factor.net/config) | The Twelve-Factor App | The short argument for keeping settings in the environment.
