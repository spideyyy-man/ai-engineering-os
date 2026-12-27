---
title: Sharing work between requests
minutes: 13
keywords: prefix caching chunked prefill disaggregated prefill decode TTFT ITL TPOT inter-token latency goodput cache_salt vLLM scheduler stall
---

A user pastes a long report into your chat app. For almost a second, the answers of all other users stop in the middle of a sentence. Your dashboard still looks fine, because the average speed has hardly changed.

The cause is **prefill**, the reading of the prompt. It shares the GPU with **decode**, the writing of the answers. This lesson covers three ways to handle it: skip it, split it, or move it to another GPU.

First, two delays that users feel in different ways:

- **Time to first token** (TTFT): how long until the answer starts. Prefill and the queue decide it.
- **Time between tokens**, also called inter-token latency (ITL): how evenly the answer then arrives. Everything else that runs in the same step can slow it down.

## Skip it: prefix caching on your own server

If two prompts start with the same tokens, the server can keep the keys and values of that part and use them again. You know this from hosted APIs, where it lowers the bill. On your own server nobody bills you per token. You save GPU time, and other things matter:

- **It is often on already.** vLLM, a widely used serving engine, turns it on by default.
- **It works in blocks.** vLLM only reuses full blocks, 16 tokens long by default. If two prompts share 1,000 tokens, that is 62 full blocks, or 992 tokens. The rest is computed again.
- **It uses the same memory as running requests.** When memory gets tight, the blocks that were unused for longest go first. So the cache can be weakest in your busiest hour.
- **Each server has its own cache.** If you run several copies of the model, send requests with the same start to the same copy.

It shortens only prefill. If your prompts are short and your answers long, you will hardly notice it.

```check
One server handles a chat app well. You add three more copies and spread requests at random. The load on each GPU falls, but the time to first token in long chats gets worse. Why?
- [ ] The three new copies use smaller cache blocks
- [ ] Decode is slower when it is spread over four GPUs
- [x] The next message often reaches a copy without that chat's cache
- [ ] The queue gets longer because there are more servers
> Each copy only knows the chats it has seen. With random routing, the next message goes to the same copy one time in four. Otherwise another copy may have to read the whole chat again. Route by chat or by prefix to fix it.
```

> [!WARNING]
> A shared cache can leak information. A fast first token tells a stranger that someone else has sent the same start. In vLLM you can send a secret `cache_salt` with each request, and only requests with the same salt share blocks. Use one per customer when prompts are private.

## Split it: chunked prefill

The server works in steps, and all requests in a step finish it together. If one step includes a huge prefill, everyone waits for it.

**Chunked prefill** gives each step a **token budget**. Running answers get their one token first. What is left of the budget goes to a piece of the waiting prompt. The long prompt takes several steps, and the others keep writing in between.

### Worked example

Use a simple model of a server. A step takes 20 ms for the running answers, plus 1 ms for every 10 prompt tokens it reads. A prompt with 8,000 tokens arrives. It gets its first token at the end of the step that reads its last piece.

| Prompt tokens per step | Steps | Time of each step, so the gap for others | Time to first token for the new user |
|---|---|---|---|
| 8,000 (not split) | 1 | 20 + 800 = 820 ms | 820 ms |
| 1,000 | 8 | 20 + 100 = 120 ms | 960 ms |
| 500 | 16 | 20 + 50 = 70 ms | 1,120 ms |

Smaller pieces give the others a smoother answer, and the new user waits longer. That is the trade you make with the budget.

Now add the prefix cache. If 6,000 of the 8,000 tokens are cached, 2,000 are left. With 1,000 per step, that takes 2 x 120 = **240 ms** instead of 960.

In vLLM, chunked prefill is on by default where the model allows it. The budget is `max_num_batched_tokens`:

```bash
# A smaller budget: smoother answers, later first tokens
vllm serve Qwen/Qwen3-8B --max-num-batched-tokens 2048
```

Its documentation gives 2,048 as an example of a small value, and suggests more than 8,192 for the best throughput, especially with small models on large GPUs. Test with your own traffic.

```check
Users complain that answers often pause while they are being written. The first token comes quickly. Which change do you try first?
- [ ] A larger token budget per step
- [x] A smaller token budget per step
- [ ] A shorter system prompt for everyone
- [ ] A longer limit for each answer
> Pauses in the middle come from large pieces of other people's prompts in the same step. A smaller budget makes each step shorter. You have room to do this, because the first token is already fast. A larger budget does the opposite.
```

## Move it: separate prefill and decode

Splitting makes the pauses shorter, but every piece still slows down the answers. The next idea is to use different GPUs. One group only reads prompts, and the other only writes answers. This is called **disaggregated** prefill. You can then set up and scale each group for its own delay.

The price is a transfer. The keys and values have to move from one group to the other. For the 8B model from the memory lesson, with 131,072 bytes per token, a prompt of 8,000 tokens needs 1.05 GB. Over a link that moves 10 GB per second, that adds about 105 ms before the second token can be written.

Disaggregation gives you control over the delays. By itself, it does not produce more tokens per second, as vLLM's documentation says clearly. It can raise **goodput**: the number of requests per second that stay within your limits for both delays.

| | Prefix caching | Chunked prefill | Separate GPUs |
|---|---|---|---|
| Helps when | Many prompts share a start | Long prompts arrive among running answers | Large traffic with long prompts and strict limits |
| Time to first token | Shorter on a hit | Often a little longer | Set separately |
| Time between tokens | Fewer interruptions | Smoother | No prefill in the way |
| The price | Memory and routing | A budget to tune | More GPUs, a fast link and more parts that can fail |

Start with the first two. They are settings on one server. Think about the third when you run several GPUs and measurements show that prefill still causes the delays.

## Measure the gaps, not the average

Take one user who receives 100 tokens, while someone else's prompt of 8,000 tokens arrives. The step times come from the simple server above:

```python run
import numpy as np

def gaps(budget, prompt=8000, tokens=100):
    """Milliseconds between the tokens of the user who is already reading."""
    pieces = np.full(tokens, 0)
    pieces[40 : 40 + prompt // budget] = budget   # prompt tokens in each step
    return 20 + pieces / 10

for budget in (8000, 1000, 500):
    g = gaps(budget)
    print(f"budget {budget}: mean {g.mean():.0f}, p95 {np.percentile(g, 95):.0f}, "
          f"longest {g.max():.0f} ms")
gaps(8000)[36:52], gaps(1000)[36:52]
```

The mean is **28 ms** each time, which looks healthy. Without splitting, even the 95th percentile is 20 ms and hides the pause completely. The user saw the text freeze for most of a second. With a budget of 1,000 the pause becomes 8 short ones, and now p95 shows them. Try a budget of 250.

So log the longest gap of each answer as well as the usual percentiles.

## Common mistakes

- Testing speed by sending the same prompt again and again. After the first request you measure the cache. Use different prompts, or turn the cache off for that test.
- Counting on the cache to save memory for unique prompts. It only helps where the start is really shared.
- Setting the budget for the best throughput in a live chat. The largest budget also gives the longest pauses.
- Buying more GPUs for separation before you have measured what causes the delay. It may be the queue.

## What the research shows

Agrawal et al. (2024) combined chunked prefill with a scheduler that never pauses running answers. With a limit on the slowest tokens, their system Sarathi-Serve handled **2.6 times** the load of the vLLM of that time for Mistral-7B on one GPU. Today, vLLM itself splits prefills.

Zhong et al. (2024) put the two phases on different GPUs. Their system DistServe served up to **7.4 times** as many requests within the limits for both delays, compared with the systems of the time. Both numbers are best results against older software, so do not expect them on yours.

# Objectives

- tell from two delays whether prefill or decode is the problem
- compute how a token budget changes the first token and the longest gap
- predict when a prefix cache helps and when it does not
- decide whether separate GPUs for prefill are worth it

# Exercise

Write `plan(prompt_tokens, shared_tokens, block_size, budget)` for the server in the worked example. The first `shared_tokens` tokens match a cached prompt, but only full blocks of `block_size` tokens are reused. The rest is read in steps of at most `budget` prompt tokens. Each step takes 20 ms, plus 1 ms for every 10 prompt tokens it reads.

Return a dictionary with two times in milliseconds: `"first_token"` is the time until the last step is done, and `"longest_gap"` is the time of the longest step. `shared_tokens` is always smaller than `prompt_tokens`, and `block_size` and `budget` are at least 1. Do not round.

```python starter
def plan(prompt_tokens, shared_tokens, block_size, budget):
    # No cache and no chunks: one large step
    step = 20 + prompt_tokens / 10
    return {"first_token": step, "longest_gap": step}
```

```python solution
from math import ceil

def plan(prompt_tokens, shared_tokens, block_size, budget):
    reused = shared_tokens // block_size * block_size
    left = prompt_tokens - reused
    steps = ceil(left / budget)
    return {
        "first_token": steps * 20 + left / 10,
        "longest_gap": 20 + min(left, budget) / 10,
    }
```

```python checks
plan(8000, 0, 16, 8000)  # => {"first_token": 820, "longest_gap": 820}
plan(8000, 0, 16, 1000)  # => {"first_token": 960, "longest_gap": 120}
plan(8000, 6000, 16, 1000)  # => {"first_token": 240, "longest_gap": 120}
plan(1000, 250, 100, 500)  # => {"first_token": 120, "longest_gap": 70}
plan(1000, 0, 16, 400)  # => {"first_token": 160, "longest_gap": 60}
plan(300, 90, 100, 500)  # => {"first_token": 50, "longest_gap": 50}
```

# Hints

- Start with the tokens that are really reused: how many full blocks fit into `shared_tokens`? `//` divides and rounds down.
- The number of steps is the remaining tokens divided by the budget, rounded up with `math.ceil`. Every step costs 20 ms, even a short one.
- The reading time in total is `left / 10`, however you split it. The longest step reads `min(left, budget)` tokens.

# Learn more

- video | [DistServe: disaggregating prefill and decoding for goodput-optimized LLM inference](https://www.youtube.com/watch?v=Bh-jlh5vlF0) | PyTorch, with Hao Zhang | One of the authors explains why the two phases disturb each other.
- read | [Optimization and Tuning](https://docs.vllm.ai/en/stable/configuration/optimization/) | vLLM documentation | Chunked prefill and how to choose the token budget.
- read | [Automatic Prefix Caching](https://docs.vllm.ai/en/stable/design/prefix_caching/) | vLLM documentation | Blocks, eviction and the cache salt.
- read | [Taking vLLM Apart: A Practical Guide to Disaggregated Serving](https://vllm.ai/blog/2026-09-29-disaggregated-serving-guide) | vLLM, 2026 | When separate GPUs pay off, and what to check first.
- read | [Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve](https://arxiv.org/abs/2403.02310) | Agrawal et al., 2024 | The paper on chunked prefill and scheduling.
- read | [DistServe](https://arxiv.org/abs/2401.09670v3) | Zhong et al., 2024 | The paper on separate GPUs and goodput.
