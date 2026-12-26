---
question: What is the difference between a liveness and a readiness check? Should either call the model provider?
round: Theory
difficulty: Easy
keywords: deployment Kubernetes probes health check
---

- **Liveness** asks whether a copy is stuck for good. If it fails, the platform **restarts** the copy.
- **Readiness** asks whether it can take a request now. If it fails, the copy gets **no new requests** and keeps running, for example while it loads a model or shuts down.

Neither should call the provider. An outage there hits all copies at once. In the liveness check, it causes restarts that help nobody. In the readiness check, it takes the whole service away, together with its fallback. It would also cost money every few seconds. Watch the provider with an alert or a circuit breaker.

For a slow start, add a **startup** check, so that liveness does not kill a copy that is still loading.
