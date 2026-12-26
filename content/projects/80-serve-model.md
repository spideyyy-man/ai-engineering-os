---
title: Serve and measure an open model
type: Production
description: Run a small open model behind an API and find out how many users it can take.
hours: 8–12 hours
tags: Inference, GPU
needs: A GPU, your own or rented by the hour, and a small open model whose licence you have read. Check the price before you rent, and stop the machine afterwards.
---

## Calculate first

From the model's configuration, work out the memory for the weights and for the cache per token. Estimate how many users fit.

> Done when: You have written down a number to compare with reality.

## Start the server

Run the model with a serving engine such as vLLM. Require a key, and do not open the port to the whole internet.

> Done when: One request returns an answer, and one without the key is refused.

## Build a realistic load

Collect prompts with mixed lengths and write a script that sends 1, 4, 16 and 64 at the same time.

> Done when: The script reports time to first token, time per token and total tokens per second.

## Find the limit

Raise the load until the 95th percentile of the delay crosses a limit you set beforehand.

> Done when: You have a chart of throughput against delay, with the limit marked.

## Make it cheaper

Try a quantised version. Repeat the load test, and compare quality on at least 50 examples.

> Done when: You have a table with quality, delay and memory for both versions.

## Compare the cost

Divide the hourly price by the tokens served in an hour. Compare it with an API, at full load and at the load you really expect.

> Done when: You can say at which volume running it yourself starts to pay off.
