---
title: Monitoring and rollout
minutes: 9
---

Log the prompt version, model, token counts, latency and outcome for each request. Remove personal data before storing it.

Pin the model version, and treat a prompt or model change like a code change: run the evals, release to a small share of users, compare, then expand. Keep the old version ready to **roll back**.

Plan for failure as well. Set timeouts, retry with backoff, and decide what the user sees when the model is unavailable.

## Worked example

A call fails because the service is busy. With a base wait of 1 second and a limit of 8, the retries wait 1, 2, 4, 8 and 8 seconds.

If 1,000 clients fail at the same moment, they would all retry together and overload the service again. Add **jitter**: wait a random time between 0 and the calculated value.

A careful rollout could look like this:

- Run the evals on the new prompt.
- Send it 5% of users, chosen by user ID, so each person always gets the same version.
- Compare errors, latency, cost and user feedback with the old version.
- Expand to 25%, then to 100%.

## Common mistakes

- Retrying errors that cannot succeed, such as an invalid request. Retry only timeouts, rate limits and server errors.
- Retrying an action that is not safe to repeat, such as a payment, without a key that stops it from happening twice.
- Watching only for errors. An LLM feature can answer quickly, without errors, and be wrong.

## What the research shows

AWS simulated many clients competing for the same resource. Waiting longer after each failure was not enough, because the retries still came in waves. Adding randomness spread them out, and many AWS client libraries now do this for you.

# Exercise

Write `backoff(attempt, base, max)`, the wait before retry number `attempt`, counting from 0. It starts at `base`, doubles each time and never goes above `max`. Then write `inRollout(userId, percent)`: a user is in the rollout when `userId % 100` is below `percent`, so the same user always gets the same version.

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

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1540s) | Hamel Husain | From 25:40: why you still need online tests.
- read | [Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/) | AWS Architecture Blog | Simulations that show why retries need randomness.
- read | [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) | Google SRE Book | What to measure, and what deserves an alert.
