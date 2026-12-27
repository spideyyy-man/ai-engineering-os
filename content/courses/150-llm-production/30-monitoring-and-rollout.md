---
title: Monitoring and rollout
minutes: 10
---

Ordinary software fails loudly: an error, a red line in a chart. An LLM feature can fail quietly. It answers quickly, returns no error, and is wrong. So you need to record more, and release more carefully.

## What to record

For each request, log:

| Record | So that you can answer |
|---|---|
| Prompt version and model | "What changed on Tuesday?" |
| Input and output tokens, latency | "Why did the bill double?" |
| Tool calls and errors | "Where in the run did it go wrong?" |
| Outcome: thumbs down, edited, asked again, passed to a person | "Do the answers help?" |

Remove personal data before storing it. From the text of requests, keep a sample that you may keep by law, and let people read some of it every week.

## Release in small steps

**Pin** the model version if the provider allows it, so that the model does not change under you. Old versions are switched off after a while, so note the date and test the next one in time.

Treat a prompt or model change like a code change. A careful rollout could look like this:

1. Run the evals on the new prompt.
2. Send it 5% of users, chosen by user ID, so each person always gets the same version.
3. Compare errors, latency, cost and user feedback with the old version.
4. Expand to 25%, then to 100%.

Keep the old version ready to **roll back**. That means one setting, not a new release.

```check
You send 5% of requests, chosen at random each time, to a new prompt. What goes wrong compared with choosing 5% of users?
- [ ] More than 5% of the requests get the new prompt
- [ ] The new prompt costs more for random requests
- [x] The same person gets a mix of both versions
- [ ] The evals can no longer be run
> The share of traffic is the same. But a user may see the style change from message to message, and you cannot tell which version made that person leave or stay.
```

## Plan for failure

The model will be unavailable at some point. Set a **timeout**, retry with a growing wait, and decide what the user sees when nothing helps: a second model, a simpler answer or an honest message.

**Backoff** means waiting longer after each failure. With a base wait of 1 second and a limit of 8, the retries wait 1, 2, 4, 8 and 8 seconds.

If 1,000 clients fail at the same moment, they all retry together and overload the service again. Add **jitter**: wait a random time between 0 and the calculated value.

```python run
import numpy as np

rng = np.random.default_rng(0)
clients, base, limit = 1000, 4, 8

def arrivals(jitter):
    now, counts = np.zeros(clients), np.zeros(24)
    for attempt in range(3):
        longest = min(limit, base * 2 ** attempt)
        now += rng.uniform(0, longest, clients) if jitter else longest
        np.add.at(counts, now.astype(int), 1)
    return counts   # retries in each second

without, with_jitter = arrivals(jitter=False), arrivals(jitter=True)
print("busiest second:", int(without.max()), "against", int(with_jitter.max()))
np.array([without, with_jitter])
```

Each cell is one second, and the first wait is 4 seconds here. Without jitter, the service gets three blows of 1,000 requests with silence in between. With jitter, the same retries spread out. Now set `base` to 1. The first second becomes as bad as a blow, because a wait of up to 1 second is too short to spread anyone. Jitter needs room to work in.

If the reply says how long to wait, for example in a `Retry-After` header, follow that instead. Many official SDKs already retry for you. Check before you add your own, because 3 retries inside 3 retries can become 16 calls.

| Error | Retry? |
|---|---|
| Rate limit reached, server error, timeout | Yes, with backoff |
| Invalid request, wrong key, unknown model | No, it will fail again |

```check
An agent calls a payment tool, and the call times out. What is the safest next step?
- [ ] Retry at once, because a timeout means that nothing happened
- [x] Retry with the same unique key, so that it can count only once
- [ ] Retry with backoff and jitter, as for any timeout
- [ ] Tell the user that the payment has failed
> A timeout means that you do not know. The payment may have gone through before the answer was lost. With an **idempotency key**, the service recognises the second request and does not pay again.
```

## Common mistakes

- Retrying errors that cannot succeed, such as an invalid request.
- Watching only for errors, and never reading the answers.
- Changing the prompt and the model in the same release. If quality drops, you cannot tell which one did it.
- Always using the same 5% of users. They meet every bug first. Mix the name of the experiment into the choice.

## What the research shows

AWS ran a larger version of this simulation, with clients competing for the same resource. Waiting longer after each failure was not enough, because the retries still came in waves. Adding randomness spread them out, and many AWS client libraries now do this for you.

# Objectives

- decide what to log so that you can explain a change in quality or cost
- plan a rollout that you can compare and undo
- compute retry waits, and say which errors must not be retried

# Exercise

Write two functions. Neither is random, so they can be checked.

- `backoff(attempt, base, limit)` returns the wait before retry number `attempt`, counting from 0. It starts at `base`, doubles each time and never goes above `limit`.
- `in_rollout(user_id, percent, experiment)` returns `True` if this user gets the new version. Take the SHA-256 hash of the text `EXPERIMENT:USER_ID`, for example `prompt-2:42`, read its hex digits as one whole number, and take the remainder after dividing by 100. The user is in if that is below `percent`.

The hash mixes the users well, so each experiment gets a different 5%, and one user always gets the same version.

```python starter
import hashlib


def backoff(attempt, base, limit):
    ...


def in_rollout(user_id, percent, experiment):
    return user_id % 100 < percent  # the same people in every experiment
```

```python solution
import hashlib


def backoff(attempt, base, limit):
    return min(limit, base * 2**attempt)


def in_rollout(user_id, percent, experiment):
    digest = hashlib.sha256(f"{experiment}:{user_id}".encode()).hexdigest()
    return int(digest, 16) % 100 < percent
```

```python checks
[backoff(attempt, 1, 8) for attempt in range(5)]  # => [1, 2, 4, 8, 8]
backoff(3, 100, 500)  # => 500
[user_id for user_id in range(100) if in_rollout(user_id, 5, "prompt-2")]  # => [3, 18, 40, 62, 75]
[user_id for user_id in range(100) if in_rollout(user_id, 5, "new-model")]  # => [10, 33, 48, 68, 83]
all(in_rollout(user_id, 25, "prompt-2") for user_id in range(1000) if in_rollout(user_id, 5, "prompt-2"))  # => True
any(in_rollout(user_id, 0, "prompt-2") for user_id in range(1000))  # => False
```

# Hints

- Doubling from `base` gives `base`, `2 * base`, `4 * base`. Write that with a power of 2, and use `min` to stay at or below the limit.
- Do not use Python's built-in `hash()`. For strings it gives other values each time the program starts, so users would change version after a restart.
- `hashlib.sha256(text.encode()).hexdigest()` gives the hex digits, and `int(digits, 16)` turns them into a number. Its remainder `% 100` is from 0 to 99, so with 5% only 0, 1, 2, 3 and 4 are in.

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1540s) | Hamel Husain | From 25:40: why you still need online tests.
- read | [Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/) | AWS Architecture Blog | Simulations that show why retries need randomness.
- read | [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) | Google SRE Book | What to measure, and what deserves an alert.
