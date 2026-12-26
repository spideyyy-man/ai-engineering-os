---
title: Shipping AI Services
topic: Production
level: Advanced
description: Put an LLM behind an API, protect it with keys and limits, pack it in a container, test it in CI and choose where to run it.
tags: Deployment, FastAPI, Docker, CI/CD
---

# Quiz

## A streamed answer fails halfway. How should the client learn about it?

- [ ] From the status code, which changes to 500
- [x] From an error event in the stream, or a missing end event
- [ ] From the length of the text, which is too short
- [ ] From the Retry-After header of the response

> The status and the headers were sent before the first word. After that, the only way to say something is inside the stream.

## A user closes the page after two seconds, and the model would write for 40. What should your service do?

- [ ] Let the call finish, because it is already paid for
- [ ] Start the call again when the user returns
- [ ] Return status 504 to the user
- [x] Cancel the model call and close its connection

> Nobody will read the rest, and the model usually keeps writing at your cost until the connection is closed.

## A token bucket has capacity 5 and refills at 1 per second. It is full, and a user sends 8 requests at the same moment. How many are accepted?

- [ ] 1
- [ ] 3
- [x] 5
- [ ] 8

> The bucket allows a burst up to its capacity. The other 3 get status 429, and the next permit is there after one second.

## The provider answers 429 with "Retry-After: 120". Your user has been waiting for 5 seconds. What is the best next step?

- [x] Try the fallback now
- [ ] Retry after 1 second, then after 2
- [ ] Wait 120 seconds and then retry
- [ ] Return the 429 to the user, because they caused it

> Nobody waits two minutes for a chat answer, and retrying sooner ignores what the provider said. The limit belongs to your account, so it is not the user's fault.

## Each small code change makes Docker install all libraries again. What is the most likely cause?

- [ ] The image runs as root
- [ ] The base image is too small
- [ ] The lock file is missing from the final stage
- [x] The code is copied before the libraries are installed

> A changed file makes its step and all later steps run again. Copy the lock file, install, and copy the code after that.

## Main passes 90% of 100 eval cases on average. A change scores 88. What does a gate that accounts for noise do?

- [ ] It blocks, because 88 is less than 90
- [x] It passes, because main itself often scores this low
- [ ] It runs again until the score is at least 90
- [ ] It passes, because the change is proven to be harmless

> An unchanged system scores 88 or less in about 30% of runs. So the result is no evidence of harm. It is no proof of the opposite either, so still look at the cases that changed.

## The model provider is down. What should the liveness and readiness checks of your service say?

- [ ] Not live, so that the copies restart
- [ ] Live, but not ready, so that no requests arrive
- [x] Live and ready, so that users get the fallback
- [ ] Ready, but not live, so that the queue is emptied

> Restarting your copies does not repair the provider. If all of them stop taking requests, users get a bare error and not the fallback that you prepared.

## A report takes 8 minutes to write. How do you offer it over an API?

- [x] Accept the job, return an ID, and let a worker do it
- [ ] Raise every timeout on the path to 10 minutes
- [ ] Send the report as a stream, so that nothing times out
- [ ] Run it as a background task in the web process

> The job must survive a closed laptop and a new release. A stream breaks with the connection, and a background task is lost when the process restarts.
