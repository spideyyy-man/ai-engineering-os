---
question: Call an API that sometimes fails, without making an outage worse.
round: Coding
difficulty: Medium
---

Retry only errors that can pass, such as a timeout, 429 or 503. Wait longer after each failure, and pick the wait at random so that clients do not all return together.

```python
import random, time

def call_with_retry(call, tries=5, base=0.5, cap=20):
    for attempt in range(tries):
        try:
            return call()
        except TemporaryError:
            if attempt == tries - 1:
                raise
            time.sleep(random.uniform(0, min(cap, base * 2 ** attempt)))
```

`TemporaryError` stands for the errors worth retrying in your client library. Then mention what the code does not show: respect a `Retry-After` header, limit the total time, and retry an action such as a payment only if a repeat is safe.
