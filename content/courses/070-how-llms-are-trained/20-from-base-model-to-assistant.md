---
title: From base model to assistant
minutes: 9
keywords: SFT supervised fine-tuning post-training chat template instruct conversations
---

Ask a base model "How do I reset my password?" and it may continue with three more questions from a help forum. It has the knowledge, but nothing has taught it that a question should be followed by an answer.

To turn it into an assistant, training goes on with a new dataset: **conversations** with good answers. This is **supervised fine-tuning (SFT)**. The algorithm is still next-token prediction. Only the data changes.

People write such answers by following long guidelines: be helpful, be truthful, refuse harmful requests. Today other models often draft the answers and people check them. So when a chat model replies, it imitates the kind of answer those guidelines asked for.

| | Base model | Chat or "instruct" model |
|---|---|---|
| Trained on | web pages, books, code | the same, then conversations |
| Given a question | continues the text | answers it |
| Good for | further training, research | almost every application |

## Chat templates

A model still sees only one sequence of tokens, so a **chat template** marks who is speaking:

```text
<|im_start|>user
What is 2 + 2?<|im_end|>
<|im_start|>assistant
2 + 2 = 4<|im_end|>
```

The markers are special tokens. To get a reply, your server sends everything up to `<|im_start|>assistant` and lets the model continue until it writes `<|im_end|>`. That token is how the model says "I am done".

You rarely write this by hand. The tokenizer brings the right template with it:

```python
messages = [{"role": "user", "content": "What is 2 + 2?"}]
inputs = tokenizer.apply_chat_template(
    messages,
    add_generation_prompt=True,  # adds the start of the assistant's turn
    return_tensors="pt",
)
```

If you forget `add_generation_prompt=True`, the text ends after the user's turn, and the model may carry on writing as the user.

## Worked example

Here is a very short conversation, with a made-up loss for each token. The mask is 1 where the loss counts:

```python run
import numpy as np

chat = "<user> hi <end> <assistant> hello my friend <end>".split()
loss = np.array([0.1, 5.0, 2.0, 0.1, 1.5, 3.0, 1.0, 0.5])
mask = np.array([0, 0, 0, 0, 1, 1, 1, 1])

print("all tokens:   ", loss.mean())
print("answer only:  ", (loss * mask).sum() / mask.sum())
loss, mask, loss * mask
```

- The loss should usually count only the assistant's tokens, including the final `<end>`. The model should learn to answer. Here the largest single loss is for the user's "hi", and learning to guess that is of no use.
- The other tokens are still read. They are the context for the answer.
- Divide by the number of tokens that count, not by all of them.

Leaving tokens out of the loss is called **masking**. Do not assume that your training tool does it: some tools count every token unless you switch masking on.

```check
By mistake, the mask also hides the `<|im_end|>` after each answer. What will the trained model most likely do?
- [ ] Refuse to answer, because its turn never starts
- [ ] Answer in the voice of the user
- [x] Answer well at first, then keep writing past the end
- [ ] Behave as usual, because `<|im_end|>` carries no meaning
> The loss never rewarded the model for ending its turn, so it does not learn when to stop. The start of the answer is trained as normal. Replies that never end are a well-known sign of this fault.
```

A toy model shows the fault. It learns which token follows which, but only where `mask` is 1:

```python run
import random
from collections import defaultdict

mask = [0, 0, 0, 0, 1, 1, 1, 1]

learned = defaultdict(list)
for before, token, counts in zip(chat, chat[1:], mask[1:]):
    if counts:
        learned[before].append(token)

random.seed(0)
token, reply = "<assistant>", []
while token != "<end>" and len(reply) < 12:
    # Where it has learned nothing, it picks any word
    token = random.choice(learned[token] or ["hi", "hello", "my"])
    reply.append(token)
print(" ".join(reply))
```

**Try it:** set the last number of `mask` to 0. The reply starts as before, and then goes on until the length limit stops it.

## Teaching a model to say "I don't know"

The same kind of data can reduce invented answers. Ask the model many questions, find those it keeps getting wrong, and add examples where the right reply is to admit it. The model then learns to connect its own uncertainty with the words "I don't know".

```check
You add 500 examples that all answer "I don't know", written for questions picked at random. What is the risk?
- [x] The model learns to say it even where it knows the answer
- [ ] The model forgets how to use the chat template
- [ ] Nothing changes, because 500 examples are too few
- [ ] The model becomes more likely to invent facts
> Some of those questions were ones it could answer, so the data teaches it to hide what it knows. First test what the model gets wrong, then write such examples for those questions only.
```

## Common mistakes

- Using the wrong template. Every model family has its own, and a wrong one gives poor answers without any error. Use the template that comes with the tokenizer.
- Adding special tokens twice. If you create the text with the template and tokenize it in a second step, switch off `add_special_tokens` there.
- Sending chat messages to a base model. Choose the version called "instruct" or "chat".
- Asking a model who made it, and trusting the reply. Without a system prompt or training examples about itself, it guesses from what it read.

## What the research shows

The LIMA paper (2023) fine-tuned a 65B model on only **1,000** carefully chosen prompts with answers. People judged its answers equal to or better than those of GPT-4 in 43% of cases. The authors conclude that almost all knowledge comes from pretraining, and that a small amount of good data is enough to teach the style.

# Objectives

- write a list of messages as the single sequence a chat model reads
- choose which tokens the training loss should count
- trace a reply that never ends, or a model that speaks as the user, to its cause

# Exercise

Write `to_prompt(messages, add_generation_prompt=False)`, a small version of the tokenizer's template. Each message is a dict with a `role` and `content`, both strings. Write each one as `<|im_start|>role`, a new line, the content and `<|im_end|>`, followed by a new line. If `add_generation_prompt` is true, end with `<|im_start|>assistant` and a new line, so that the model writes the next turn. Training data does without that ending. Return one string.

```python starter
def to_prompt(messages, add_generation_prompt=False):
    return "\n".join(f"{m['role']}: {m['content']}" for m in messages)
```

```python solution
def to_prompt(messages, add_generation_prompt=False):
    turns = [f"<|im_start|>{m['role']}\n{m['content']}<|im_end|>\n" for m in messages]
    if add_generation_prompt:
        turns.append("<|im_start|>assistant\n")
    return "".join(turns)
```

```python checks
to_prompt([{"role": "user", "content": "Hi"}], add_generation_prompt=True)  # => "<|im_start|>user\nHi<|im_end|>\n<|im_start|>assistant\n"
to_prompt([{"role": "user", "content": "2 + 2?"}, {"role": "assistant", "content": "4"}])  # => "<|im_start|>user\n2 + 2?<|im_end|>\n<|im_start|>assistant\n4<|im_end|>\n"
to_prompt([{"role": "system", "content": "Be brief."}, {"role": "user", "content": "Hi"}], add_generation_prompt=True)  # => "<|im_start|>system\nBe brief.<|im_end|>\n<|im_start|>user\nHi<|im_end|>\n<|im_start|>assistant\n"
to_prompt([], add_generation_prompt=True)  # => "<|im_start|>assistant\n"
to_prompt([])  # => ""
```

# Hints

- Build the text of one message first, with `\n` for each new line, and compare it with the first check.
- Every turn already ends with its own new line, so join the turns with an empty string: `"".join(turns)`.
- The opening of the assistant's turn comes once, after all turns, and only if it was asked for. It has no `<|im_end|>`, because the model writes that.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=3629s) | Andrej Karpathy | From 1:00:29: conversations as training data, and how they become tokens.
- read | [Chat templates](https://huggingface.co/docs/transformers/chat_templating) | Hugging Face | How to apply the right template in code.
- read | [LIMA: Less Is More for Alignment](https://arxiv.org/abs/2305.11206) | Zhou et al., 2023 | What 1,000 good examples can do.
