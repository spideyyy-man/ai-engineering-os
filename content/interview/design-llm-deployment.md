---
question: Take an LLM prototype from a notebook to a service for 10,000 users. What do you build?
round: System design
difficulty: Medium
keywords: deployment FastAPI container CI/CD
---

First ask about the traffic: requests a day, seconds per answer, the longest job, and whether the model is hosted or your own.

- **API:** validated requests, streamed answers, a timeout, and a cancelled model call when the client leaves.
- **Protection:** keys from a secret store, a limit and a budget per user, retries within a deadline, and a fallback that has passed the evals.
- **Packing:** one container image, not running as root, tagged with the commit. No secrets inside.
- **Delivery:** unit tests with a fake model on each push, an eval gate when prompt, model or code change, then a rollout to a small share of users.
- **Hosting:** with a hosted model, start on a container platform with two copies. The service mostly waits, so one process can hold many requests.
- **Slow jobs** go to a queue with workers.

Say what you leave out at first, such as Kubernetes or your own GPUs, and what number would change your mind.
