---
title: Monitoring and rollout
minutes: 9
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

If 1,000 clients fail at the same moment, they would all retry together and overload the service again. Add **jitter**: wait a random time between 0 and the calculated value.

```python
def wait_before_retry(attempt, base=1, limit=8):
    return random.uniform(0, min(limit, base * 2 ** attempt))
```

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

AWS simulated many clients competing for the same resource. Waiting longer after each failure was not enough, because the retries still came in waves. Adding randomness spread them out, and many AWS client libraries now do this for you.

# Objectives

- decide what to log so that you can explain a change in quality or cost
- plan a rollout that you can compare and undo
- compute retry waits, and say which errors must not be retried

# Exercise

Write two functions, both without randomness so that they can be checked.

- `backoff(attempt, base, max)` returns the wait before retry number `attempt`, counting from 0. It starts at `base`, doubles each time and never goes above `max`.
- `inRollout(userId, percent)` returns true when `userId % 100` is below `percent`, so the same user always gets the same version. `userId` is a whole number, 0 or more.

```js starter
function backoff(attempt, base, max) {
}

function inRollout(userId, percent) {
}
```

```js solution
function backoff(attempt, base, max) {
  return Math.min(max, base * 2 ** attempt);
}

function inRollout(userId, percent) {
  return userId % 100 < percent;
}
```

```js checks
[0, 1, 2, 3].map((n) => backoff(n, 100, 500)) // => [100,200,400,500]
[4, 5, 104, 250].map((id) => inRollout(id, 5)) // => [true,false,true,false]
inRollout(0, 0) // => false
```

# Hints

- Doubling from `base` gives `base`, `2 * base`, `4 * base`. Write that with a power of 2.
- `Math.min` keeps a value from going above a limit.
- For the rollout, `userId % 100` is a number from 0 to 99. With 5%, only 0, 1, 2, 3 and 4 are in.

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1540s) | Hamel Husain | From 25:40: why you still need online tests.
- read | [Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/) | AWS Architecture Blog | Simulations that show why retries need randomness.
- read | [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) | Google SRE Book | What to measure, and what deserves an alert.
