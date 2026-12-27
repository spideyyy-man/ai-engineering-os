---
title: Examples and reasoning
minutes: 9
keywords: few-shot zero-shot chain-of-thought CoT in-context learning
---

Some rules are hard to put into words. Is "The invoice page shows an error" a billing question or a bug? You could write a paragraph about it, or you could show one example. And some tasks fail even with clear rules, because the model jumps to an answer that needs several steps. This lesson covers both: showing, and giving room to work.

## Few-shot prompting

A prompt with instructions alone is called **zero-shot**. **Few-shot** prompting adds a handful of worked examples. Examples teach format and edge cases better than long rules do. The model's weights do not change: the examples are simply part of the text it continues.

You sort messages into `bug`, `billing` and `other`. A good set of examples covers the boundaries:

```text
Message: The export button does nothing.
Label: bug

Message: I was charged twice this month.
Label: billing

Message: The invoice page shows an error.
Label: bug
```

The third example matters most. It mentions an invoice, but the problem is a fault in the software. Without it, the model may sort by keywords.

```check
With this prompt, "The refund button is greyed out" is still labelled `billing`. Which new example is most likely to help?
- [ ] "The app closes when I open it." with the label `bug`
- [ ] "I would like a refund for March." with the label `billing`
- [ ] "Which plans do you offer?" with the label `other`
- [x] "The payment form does not load on my phone." with the label `bug`
> The mistake is on the line between a money word and a software fault, so add another case on that line. The other three are easy cases that the model already gets right.
```

You can feel why the boundary matters with a much simpler imitator. It gives a message the label of the example that shares the most words with it. A language model is far better at this, but it also leans on the examples you choose:

```python run
import re

examples = [
    ("The export button does nothing.", "bug"),
    ("My invoice is too high.", "billing"),
    ("Which plans do you offer?", "other"),
]

def words(text):
    return set(re.findall(r"\w+", text.lower()))

def label(message):
    def alike(example):
        a, b = words(message), words(example[0])
        return len(a & b) / len(a | b)
    return max(examples, key=alike)[1]

for message in ["My invoice is wrong.", "The invoice page is empty.",
                "Which plans are cheapest?"]:
    print(f"{label(message):8} {message}")
```

The first and the last label are right. The empty page is a fault in the software, but the word "invoice" pulls it towards `billing`.

**Try it:** add `("The app closes when I open it.", "bug"),` to the list. It is one more example, and it changes nothing here. Put the boundary case at the same place instead, `("The invoice page shows an error.", "bug"),`, and look again.

Vary the labels, and do not sort the examples by label. If 9 of 10 examples say `bug`, the model leans towards `bug` as well.

## Chain-of-thought prompting

A model writes one token after another, and each new token can use everything already written. If it has to give the answer first, it must do all the work in one go. Asking it to work through the steps before answering is called **chain-of-thought** prompting.

For example: 3 boxes hold 12 pens each, 5 pens are broken, and 4 people share the rest equally. How many does each person get?

```text
Work through the steps first. Then write the result
on the last line as "Answer: <number>".

3 x 12 = 36 pens
36 - 5 = 31 good pens
31 / 4 = 7 each, 3 left over
Answer: 7
```

The fixed last line lets your code find the result without reading the steps.

```python run
def result(reply):
    found = re.findall(r"^Answer: (-?\d+)$", reply, re.MULTILINE)
    return int(found[-1]) if found else None

print(result("3 x 12 = 36\n36 - 5 = 31\n31 / 4 = 7, 3 left\nAnswer: 7"))
print(result("Answer: 9\nWait, 5 pens are broken.\nAnswer: 7"))
print(result("Each person gets 7 pens."))
```

The code takes the last match, because a model sometimes corrects itself. The third reply is right but breaks the format, so the result is `None`. Count these cases as failures, or you will never notice them.

```check
Your program wants JSON with the fields `answer` and `reasoning`. Why does their order matter?
- [ ] JSON parsers read the first field faster
- [x] With `answer` first, the reasoning comes too late to help it
- [ ] With `reasoning` first, the reply uses fewer tokens
- [ ] It does not matter, because the model plans the whole reply first
> Tokens are written from left to right. If the answer comes first, the text after it can only justify a choice already made. Put `reasoning` first.
```

## Which one to use

| Situation | Try first |
|---|---|
| The format or tone is wrong | 2 to 5 examples |
| Borderline cases are wrong | Examples on the boundary |
| A task with several steps, with a model that answers at once | Chain of thought |
| The same, with a model that already thinks before it answers | A clear goal; no request for steps |
| The model lacks a fact | Neither. Put the fact in the prompt |

Both cost tokens on every request, and worked steps also cost time. Keep them only if they improve results on your own test cases.

## Common mistakes

- Examples that are all easy. The model already gets those right.
- Examples in a different format from the real input. The format is part of what the model copies.
- Putting test cases in the prompt. The score then says nothing about new messages.
- Treating written reasoning as proof. A model can explain a wrong answer convincingly.

## What the research shows

Wei et al. (2022) put eight examples with worked reasoning in the prompt of a very large model. It set a new best score at the time on a benchmark of school maths problems, without any training. The gain appeared mainly in **large** models.

Newer models have changed the picture. Meincke et al. (2025) tested the request to think step by step on hard science questions. Models that do not reason by default gained a little on average. Models with built-in reasoning gained almost nothing and took longer. So test it on the model you use.

# Objectives

- choose the example that fixes a given classification mistake
- order the fields of a reply so that reasoning can improve the answer
- decide between examples, worked steps and more context for a failing prompt

# Exercise

Write `pick_examples(examples, per_label)`. Each example is a dict with the keys `text` and `label`, both strings. Return a list with the first `per_label` examples of every label, so that no label dominates the prompt. Keep the examples in their original order, and do not group them by label.

```python starter
def pick_examples(examples, per_label):
    # This takes the first ones, whatever their label
    return examples[:per_label]
```

```python solution
from collections import Counter

def pick_examples(examples, per_label):
    used = Counter()
    picked = []
    for example in examples:
        label = example["label"]
        if used[label] < per_label:
            used[label] += 1
            picked.append(example)
    return picked
```

```python checks
[e["text"] for e in pick_examples([{"text": "a", "label": "spam"}, {"text": "b", "label": "spam"}, {"text": "c", "label": "ok"}], 1)]  # => ["a", "c"]
[e["text"] for e in pick_examples([{"text": "a", "label": "x"}, {"text": "b", "label": "y"}, {"text": "c", "label": "x"}, {"text": "d", "label": "x"}], 2)]  # => ["a", "b", "c"]
pick_examples([{"text": "a", "label": "x"}], 3)  # => [{"text": "a", "label": "x"}]
pick_examples([], 3)  # => []
```

# Hints

- You do not need to know the labels in advance. Go through the list once and count as you go.
- Keep one counter per label. A plain dict raises a `KeyError` for a label it has not seen. A `Counter` gives 0.
- For each example, look at the counter of its label. If it is below `per_label`, raise it and keep the example.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=6416s) | Andrej Karpathy | From 1:46:56: why models need tokens to think.
- read | [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903) | Wei et al., 2022 | The paper on worked reasoning in prompts.
- read | [The Decreasing Value of Chain of Thought in Prompting](https://arxiv.org/abs/2506.07142) | Meincke et al., 2025 | When asking for steps still helps, and when it only costs time.
