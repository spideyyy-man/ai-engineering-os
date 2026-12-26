---
title: Pretraining on the web
minutes: 11
keywords: pre-training pretrain base model web data Common Crawl FineWeb trained ChatGPT
---

Training a chat model has three stages. **Pretraining** builds knowledge from a huge amount of text. **Supervised fine-tuning** shows the model how an assistant answers. **Reinforcement learning** lets it practise and rewards what works.

Pretraining comes first and costs by far the most. It starts with raw web pages, and most of the work is throwing things away:

- **Filter addresses**: drop spam, malware and adult sites.
- **Extract the text**: remove menus, code and layout.
- **Choose languages**: a model is weak in languages you filter out.
- **Remove duplicates and personal data**, such as addresses and ID numbers.

Then the training loop repeats one small task: take a window of tokens, predict the **next token**, and adjust the weights so the right one becomes a little more likely. Nobody labels anything, because the text itself holds the answers.

The result is a **base model**. It continues documents. Ask it a question and it may well answer with more questions, because that is what often follows a question on the web.

## Worked example

How long does it take to train a model with 8 billion parameters on 15 trillion tokens? A common estimate is 6 operations per parameter per token:

- Work: 6 x 8 billion x 15 trillion = 7.2 x 10^23 operations.
- A GPU that sustains 4 x 10^14 operations per second needs 1.8 billion seconds, or **500,000 hours**.
- With 1,000 such GPUs, that is 500 hours: about **3 weeks**, if nothing breaks.

This is why most teams start from a model that someone else pretrained.

## Common mistakes

- Thinking the model stores its training text like a database. It keeps patterns. Text that appeared often may be recalled word for word, and rare facts are often wrong.
- Expecting knowledge of recent events. The data ends on some date. Anything later must come through the prompt or a search tool.
- Testing a model on questions that were in its training data. The score then measures memory.

## What the research shows

The FineWeb team (2024) published such a dataset with every step explained: 15 trillion tokens from 96 snapshots of the web. They also filtered out a smaller, educational part of 1.3 trillion tokens. Models trained on that part did much better on tests of knowledge and reasoning, so **quality** can matter more than size.

# Exercise

Write `cleanPages(pages, minWords)`. Drop pages with fewer than `minWords` words, and drop duplicates. Two pages are duplicates if they differ only in capital letters and spacing. Keep the first one, unchanged.

```js starter
function cleanPages(pages, minWords) {
  // Compare a normalised copy, but return the original
  return [...new Set(pages)];
}
```

```js solution
function cleanPages(pages, minWords) {
  const seen = new Set();
  return pages.filter((page) => {
    const words = page.toLowerCase().split(/\s+/).filter(Boolean);
    const key = words.join(" ");
    if (words.length < minWords || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
```

```js checks
cleanPages(["Tides follow the moon", "tides  follow the MOON"], 2) // => ["Tides follow the moon"]
cleanPages(["Login", "How to bake bread"], 3) // => ["How to bake bread"]
cleanPages([" a b ", "a b c"], 2) // => [" a b ","a b c"]
cleanPages(["", "one"], 1) // => ["one"]
```

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=60s) | Andrej Karpathy | From 1:00: collecting and cleaning web text. Training starts at 15:05.
- read | [FineWeb: decanting the web for the finest text data at scale](https://huggingface.co/spaces/HuggingFaceFW/blogpost-fineweb-v1) | Hugging Face | Every filtering step, with experiments that show what it changed.
- read | [The FineWeb Datasets](https://arxiv.org/abs/2406.17557) | Penedo et al., 2024 | The paper about the dataset.
