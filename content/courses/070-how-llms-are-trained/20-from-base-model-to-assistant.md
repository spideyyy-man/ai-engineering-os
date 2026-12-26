---
title: From base model to assistant
minutes: 10
keywords: SFT supervised fine-tuning post-training chat template instruct conversations
---

A base model continues text. To turn it into an assistant, training goes on with a new dataset: **conversations** with good answers. This is **supervised fine-tuning (SFT)**. The algorithm stays the same, and only the data changes.

People write many of these answers by following long guidelines: be helpful, be truthful, refuse harmful requests. Today other models often draft the answers and people check them. So when a chat model replies, it imitates the kind of answer those guidelines asked for.

A model still sees only one sequence of tokens, so a **chat template** marks who is speaking:

```text
<|im_start|>user
What is 2 + 2?<|im_end|>
<|im_start|>assistant
2 + 2 = 4<|im_end|>
```

The markers are special tokens. To get a reply, your server sends everything up to `<|im_start|>assistant` and lets the model continue until it writes `<|im_end|>`.

## Worked example

A conversation has 40 tokens: 25 from the user and the markers, and 15 from the assistant.

- During SFT, the loss usually counts only the **15** assistant tokens. The model should learn to answer, not to write the user's questions.
- The other 25 tokens are still read. They are the context for the answer.

The same data teaches a model to say "I don't know". Ask it questions, find those it keeps getting wrong, and add examples where the right answer is to admit it.

## Common mistakes

- Using the wrong template. Every model family has its own, and a wrong one gives poor answers without any error. Use the template that comes with the tokenizer.
- Sending chat messages to a base model. Choose the version called "instruct" or "chat".
- Asking a model who made it, and trusting the reply. Without a system prompt or training examples about itself, it guesses from what it read.

## What the research shows

The LIMA paper (2023) fine-tuned a 65B model on only **1,000** carefully chosen conversations. People judged its answers equal to or better than those of GPT-4 in 43% of cases. The knowledge came from pretraining; the examples mostly taught the style.

# Exercise

Write `toPrompt(messages)`. Each message has a `role` and `content`. Write each one as `<|im_start|>role`, a new line, the content and `<|im_end|>`, followed by a new line. End with `<|im_start|>assistant` and a new line, so the model writes the next turn.

```js starter
function toPrompt(messages) {
  return messages.map((m) => m.role + ": " + m.content).join("\n");
}
```

```js solution
function toPrompt(messages) {
  const turns = messages.map((m) => "<|im_start|>" + m.role + "\n" + m.content + "<|im_end|>\n");
  return turns.join("") + "<|im_start|>assistant\n";
}
```

```js checks
toPrompt([{ role: "user", content: "Hi" }]) // => "<|im_start|>user\nHi<|im_end|>\n<|im_start|>assistant\n"
toPrompt([{ role: "system", content: "Be brief." }, { role: "user", content: "Hi" }]) // => "<|im_start|>system\nBe brief.<|im_end|>\n<|im_start|>user\nHi<|im_end|>\n<|im_start|>assistant\n"
toPrompt([]) // => "<|im_start|>assistant\n"
```

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=3629s) | Andrej Karpathy | From 1:00:29: conversations as training data, and how they become tokens.
- read | [Chat templates](https://huggingface.co/docs/transformers/chat_templating) | Hugging Face | How to apply the right template in code.
- read | [LIMA: Less Is More for Alignment](https://arxiv.org/abs/2305.11206) | Zhou et al., 2023 | What 1,000 good examples can do.
