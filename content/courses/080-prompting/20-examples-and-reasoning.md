---
title: Examples and reasoning
minutes: 8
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

Write `pickExamples(examples, perLabel)`. Each example is `{ text, label }`, and labels are strings. Return the first `perLabel` examples of every label as an array. Keep the original order of the examples, so no label dominates the prompt and nothing is regrouped.

```js starter
function pickExamples(examples, perLabel) {
  return examples;
}
```

```js solution
function pickExamples(examples, perLabel) {
  const used = new Map();
  return examples.filter(({ label }) => {
    const count = (used.get(label) ?? 0) + 1;
    used.set(label, count);
    return count <= perLabel;
  });
}
```

```js checks
pickExamples([{ text: "a", label: "spam" }, { text: "b", label: "spam" }, { text: "c", label: "ok" }], 1).map((e) => e.text) // => ["a","c"]
pickExamples([{ text: "a", label: "x" }, { text: "b", label: "y" }, { text: "c", label: "x" }, { text: "d", label: "x" }], 2).map((e) => e.text) // => ["a","b","c"]
pickExamples([], 3) // => []
```

# Hints

- You do not need to know the labels in advance. Go through the list once and count as you go.
- Keep one counter per label, for example in a `Map` that starts empty. A label you have not seen has a count of 0.
- Use `filter`: raise the counter for this example's label, then keep the example if the counter is at most `perLabel`.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=6416s) | Andrej Karpathy | From 1:46:56: why models need tokens to think.
- read | [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903) | Wei et al., 2022 | The paper on worked reasoning in prompts.
- read | [The Decreasing Value of Chain of Thought in Prompting](https://arxiv.org/abs/2506.07142) | Meincke et al., 2025 | When asking for steps still helps, and when it only costs time.
- read | [The Decreasing Value of Chain of Thought in Prompting](https://arxiv.org/abs/2506.07142) | Meincke et al., 2025 | When asking for steps still helps, and when it only costs time.
