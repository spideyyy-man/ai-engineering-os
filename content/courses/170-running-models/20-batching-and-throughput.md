---
title: Batching and throughput
minutes: 9
keywords: prefill decode continuous batching time to first token vLLM
---

A GPU that serves one request at a time leaves most of its computing power unused. A second user then waits in a queue while the hardware is mostly idle. To see why, look at the two phases of a request:

- **Prefill** reads the whole prompt and fills the KV cache. All prompt tokens can be processed together. The length of the prompt mostly decides the **time to first token**, plus any time in the queue.
- **Decode** writes the answer one token at a time. Every step has to read the model's weights from memory, whether it serves one user or many.

In decode, reading the weights usually takes longer than the arithmetic for one user. So the server can calculate for several requests, a **batch**, each time it reads the weights. Each step takes a little longer, but it produces one token for every user in the batch.

```check
You raise the batch from 8 to 32 requests. Total tokens per second double. What does each user notice?
- [x] Their answer is written half as fast
- [ ] Their answer is written twice as fast
- [ ] Nothing, because the total went up
- [ ] Their answer is written four times slower
> Twice the output is shared by four times as many users, so each gets half the speed. Throughput can rise while every single user waits longer.
```

There are two ways to run a batch:

| | Static batching | Continuous batching |
|---|---|---|
| Who starts | A fixed group, together | Anyone, when a place is free |
| When a place is free again | When the longest answer is done | After the next step |
| Good for | Offline jobs with similar lengths | Live traffic with mixed lengths |

With **continuous batching**, the server checks after every step: finished requests leave and waiting ones take their place. Serving engines such as vLLM do this for you. You set limits, such as the largest number of requests at once. The memory for the KV cache is often what sets that limit.

## Worked example

Four requests need 10, 10, 10 and 100 tokens, and run as one static batch:

- The batch takes 100 steps with 4 places, so 400 places in total.
- Only 130 of them produce a token.
- The hardware is used to **32.5%**. For 90 steps, three places are empty.

With continuous batching, new requests fill those three places from step 11.

```python
lengths = [10, 10, 10, 100]
places = len(lengths) * max(lengths)
print(sum(lengths) / places)  # 0.325
```

Watch both ways serve the same queue.

```widget
batching
```

```check
Four requests need exactly 50 tokens each, and no other requests are waiting. How much does continuous batching gain over a static batch here?
- [ ] It is four times as fast
- [ ] It uses 32.5% of the hardware
- [x] Nothing, because no place is ever empty
- [ ] It halves the time to first token
> All four finish at step 50, so a static batch already fills every place: 200 of 200. The gain comes from mixed lengths and from requests that are waiting.
```

## What to measure

- **Time to first token** and **time per token**, at the median and the 95th percentile.
- **Throughput**: tokens per second over all users.
- These pull in opposite directions, so set a limit for the delay first and raise throughput within it.

## Common mistakes

- Ignoring long prompts. Prefill for one huge document can delay the next token of everyone else. Many servers can split a long prompt into chunks to soften this.
- Testing with one user. The numbers look great and say nothing about a busy hour.
- Testing with prompts that all have the same length. Real traffic is mixed, and that is what makes batching hard.

## What the research shows

Kwon et al. (2023) noticed that serving systems wasted much of the memory reserved for the KV cache. Their method stores it in small **pages**, as an operating system does. The resulting system, vLLM, reached **2 to 4 times** the throughput of FasterTransformer and Orca, two strong systems of the time, at a similar delay.

# Objectives

- explain a delay by naming the phase that causes it
- compute how much of a static batch is wasted
- predict how a larger batch changes throughput and the speed for each user

# Exercise

Write `steps_needed(lengths, places)` for continuous batching. Requests start in order. In each step every running request writes one token. A finished request frees its place for the next step. Every length is at least 1 and `places` is at least 1. Return the number of steps until all are done, or 0 if there are no requests.

```python starter
def steps_needed(lengths, places):
    free_at = [0] * places  # the step at which each place becomes free
    ...
```

```python solution
import heapq

def steps_needed(lengths, places):
    free_at = [0] * places
    for length in lengths:
        # Take the place that is free first, and put it back with its new time
        heapq.heapreplace(free_at, free_at[0] + length)
    return max(free_at)
```

```python checks
steps_needed([10, 10, 10, 100], 4)  # => 100
steps_needed([2, 2, 2, 2], 2)  # => 4
steps_needed([1, 3, 1, 1], 2)  # => 3
steps_needed([5, 5, 5], 1)  # => 15
steps_needed([], 4)  # => 0
```

# Hints

- You do not need to simulate each step. For each place, remember the step at which it becomes free.
- Give the next request to the place that is free first. Its new free time is the old one plus the length of the request.
- `free_at.index(min(free_at))` finds that place. A heap from `heapq` does the same faster when there are many places. The answer is the largest free time at the end.

# Learn more

- video | [Continuous Batching](https://www.youtube.com/watch?v=iiyu86UZwGg) | Ready Tensor | A step-by-step simulation in 8 minutes.
- read | [Continuous batching from first principles](https://huggingface.co/blog/continuous_batching) | Hugging Face | From attention to batching, with diagrams.
- read | [Efficient Memory Management for LLM Serving with PagedAttention](https://arxiv.org/abs/2309.06180) | Kwon et al., 2023 | The paper behind vLLM.
