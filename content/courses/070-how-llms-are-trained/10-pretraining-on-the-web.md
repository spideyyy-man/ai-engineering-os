---
title: Pretraining on the web
minutes: 9
keywords: pre-training pretrain base model web data Common Crawl FineWeb trained ChatGPT
---

A new language model starts with random weights, so it writes random tokens. To become useful it has to learn grammar, facts and some reasoning, and nobody could write labelled examples for all of that. The way out is to use text that already exists, and let the text supply the answers.

Training a chat model has three stages:

| Stage | Data | What it adds |
|---|---|---|
| **Pretraining** | trillions of tokens of web pages, books and code | language and knowledge |
| **Supervised fine-tuning** | thousands of example conversations or more | how an assistant answers |
| **Reinforcement learning** | tasks with a score | habits that lead to good results |

This lesson covers the first one. It costs by far the most.

## From web pages to training text

Raw web pages are mostly menus, adverts, copies and spam. Much of the work is throwing things away:

- **Filter addresses**: drop spam, malware and adult sites.
- **Extract the text**: remove menus, code and layout.
- **Choose languages**: a model is weak in languages you filter out.
- **Remove duplicates**: a page copied 1,000 times would count 1,000 times and be learned by heart.
- **Remove personal data**, such as email addresses and ID numbers.

## The training task

The training loop repeats one small task: read a window of tokens, predict the **next token**, and adjust the weights so the right one becomes a little more likely. One sentence gives many examples at once:

```text
Input so far          Right answer
The                   tide
The tide              rises
The tide rises        twice
The tide rises twice  daily
```

To do this well across the web, a model has to pick up spelling, facts, code and arguments, because all of them help it predict what comes next.

The result is a **base model**. It continues documents. Ask it a question and it may well answer with more questions, because that is what often follows a question on the web. You can still get work out of it by writing the start of a document whose natural continuation is your answer.

```check
You only have a base model, and you want the French word for "cheese". Which prompt is most likely to work?
- [ ] Please translate the word cheese into French.
- [ ] You are a helpful translator. What is cheese in French?
- [x] bread = pain, milk = lait, cheese =
- [ ] Translate: cheese. Think step by step.
> A base model continues patterns. After two pairs, the most likely continuation is the third translation. The other prompts are requests, and on the web a request may be followed by anything, including more requests.
```

## Worked example

How long does it take to train a model with 8 billion parameters on 15 trillion tokens? A common estimate is 6 operations per parameter per token: 2 for the prediction (one multiplication and one addition) and about 4 for working out the updates.

- Work: 6 x 8 billion x 15 trillion = 7.2 x 10^23 operations.
- Suppose one GPU sustains 4 x 10^14 operations per second. It needs 1.8 billion seconds, or **500,000 hours**.
- With 1,000 such GPUs, that is 500 hours: about **3 weeks**, if nothing breaks.

At a rental price of 2 dollars per GPU hour, that single run costs 1 million dollars. Failed runs, experiments and staff come on top.

```check
You keep the same 1,000 GPUs, but train a 16-billion-parameter model on 7.5 trillion tokens. How long does it take?
- [ ] About 6 weeks, because the model is twice as large
- [x] About 3 weeks, because the work is the same
- [ ] About 10 days, because there is half as much text
- [ ] About 12 weeks, because attention grows with the square of the size
> The work is 6 x parameters x tokens. Twice the parameters and half the tokens cancel out. The square law for attention is about the length of the input, and it does not concern the number of parameters.
```

## Do you need to pretrain?

Almost never. Start from the cheapest option that solves your problem:

| Your situation | What to do |
|---|---|
| A normal task in a common language | Prompt an existing model |
| Private or changing facts | Give the model the text at run time (retrieval) |
| A fixed style or a narrow task | Fine-tune an existing model |
| A field or language that open models barely know, and billions of tokens of it | Continue pretraining an open base model |
| No existing model may be used, or you are studying pretraining itself | Pretrain from scratch, small first |

## Common mistakes

- Thinking the model stores its training text like a database. It keeps patterns. Text that appeared often may be recalled word for word, and rare facts are often wrong.
- Expecting knowledge of recent events. The data ends on some date, the **knowledge cut-off**. Anything later must come through the prompt or a search tool.
- Testing a model on questions that were in its training data. The score then measures memory. This is called **contamination**.

## What the research shows

The FineWeb team (2024) published a pretraining dataset with every step explained: 15 trillion tokens from 96 snapshots of the web. They also filtered out a smaller, educational part of 1.3 trillion tokens. Models trained on that part did much better on tests of knowledge and reasoning, so **quality** can matter more than size.

# Objectives

- turn a piece of text into next-token training examples
- estimate the GPU time of a training run from parameters and tokens
- write a prompt that gets a useful answer out of a base model
- decide whether a project needs pretraining at all

# Exercise

Write `clean_pages(pages, min_words)`. `pages` is a list of strings. Drop pages with fewer than `min_words` words, and drop duplicates. Words are separated by any amount of white space. Two pages are duplicates if they differ only in capital letters and white space. Keep the first copy, exactly as it was, and keep the order.

```python starter
def clean_pages(pages, min_words):
    # Finds exact copies only. Compare a normalised copy, but return the original
    return list(dict.fromkeys(pages))
```

```python solution
def clean_pages(pages, min_words):
    seen = set()
    kept = []
    for page in pages:
        words = page.lower().split()
        key = " ".join(words)
        if len(words) >= min_words and key not in seen:
            seen.add(key)
            kept.append(page)
    return kept
```

```python checks
clean_pages(["Tides follow the moon", "tides  follow\nthe MOON"], 2)  # => ["Tides follow the moon"]
clean_pages(["Login", "How to bake bread"], 3)  # => ["How to bake bread"]
clean_pages([" a b ", "a b c"], 2)  # => [" a b ", "a b c"]
clean_pages(["now here", "nowhere", "a   b"], 1)  # => ["now here", "nowhere", "a   b"]
clean_pages(["", "a   b"], 3)  # => []
```

# Hints

- Make a normalised copy of each page to compare with, and return the original.
- `split()` without an argument splits on any white space and gives no empty strings. `split(" ")` does give them, so `"a   b"` would count as 4 words.
- Join the lower-case words with single spaces to get the key. Keep a `set` of the keys you have seen, and add a page only if it is long enough and its key is new.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=60s) | Andrej Karpathy | From 1:00: collecting and cleaning web text. Training starts at 15:05.
- read | [FineWeb: decanting the web for the finest text data at scale](https://huggingface.co/spaces/HuggingFaceFW/blogpost-fineweb-v1) | Hugging Face | Every filtering step, with experiments that show what it changed.
- read | [The FineWeb Datasets](https://arxiv.org/abs/2406.17557) | Penedo et al., 2024 | The paper about the dataset.
