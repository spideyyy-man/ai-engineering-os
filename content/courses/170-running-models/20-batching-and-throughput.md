---
title: Batching and throughput
minutes: 10
keywords: prefill decode continuous batching time to first token vLLM
---

A request has two phases:

- **Prefill** reads the whole prompt at once. Its length decides the **time to first token**.
- **Decode** writes the answer one token at a time. Every step has to read the model's weights from memory, whether it serves one user or many.

That is why serving several requests together, in a **batch**, raises the total output so much. Each user may wait slightly longer, but the hardware does far more work.

With **static batching**, a group starts together and ends when its longest answer is done. With **continuous batching**, the server checks after every step: finished requests leave and waiting ones take their place.

## Worked example

Four requests need 10, 10, 10 and 100 tokens, and run as one static batch:

- The batch takes 100 steps with 4 places, so 400 places in total.
- Only 130 of them produce a token.
- The hardware is used to **32.5%**. For 90 steps, three places are empty.

With continuous batching, new requests fill those three places from step 11.

## What to measure

- **Time to first token** and **time per token**, at the median and the 95th percentile.
- **Throughput**: tokens per second over all users.
- These pull in opposite directions, so set a limit for the delay first and raise throughput within it.

## Common mistakes

- Testing with one user. The numbers look great and say nothing about a busy hour.
- Testing with prompts that all have the same length. Real traffic is mixed, and that is what makes batching hard.

## What the research shows

Kwon et al. (2023) noticed that serving systems wasted much of the memory reserved for the KV cache. Their method stores it in small **pages**, as an operating system does. The resulting system, vLLM, served **2 to 4 times** as many requests as the best systems of the time with the same delay.

# Exercise

Write `stepsNeeded(lengths, places)` for continuous batching. Requests start in order. In each step every running request writes one token. A finished request frees its place for the next step. Return the number of steps until all are done.

```js starter
function stepsNeeded(lengths, places) {
  // Keep track of the step at which each place becomes free
}
```

```js solution
function stepsNeeded(lengths, places) {
  const free = Array(places).fill(0);
  for (const length of lengths) {
    const first = free.indexOf(Math.min(...free));
    free[first] += length;
  }
  return Math.max(...free);
}
```

```js checks
stepsNeeded([10, 10, 10, 100], 4) // => 100
stepsNeeded([2, 2, 2, 2], 2) // => 4
stepsNeeded([1, 3, 1, 1], 2) // => 3
stepsNeeded([5, 5, 5], 1) // => 15
stepsNeeded([], 4) // => 0
```

# Learn more

- video | [Continuous Batching](https://www.youtube.com/watch?v=iiyu86UZwGg) | Ready Tensor | A step-by-step simulation in 8 minutes.
- read | [Continuous batching from first principles](https://huggingface.co/blog/continuous_batching) | Hugging Face | From attention to batching, with diagrams.
- read | [Efficient Memory Management for LLM Serving with PagedAttention](https://arxiv.org/abs/2309.06180) | Kwon et al., 2023 | The paper behind vLLM.
