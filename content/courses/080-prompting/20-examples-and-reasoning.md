---
title: Examples and reasoning
minutes: 9
---

**Few-shot** prompting shows the model a handful of worked examples. Examples teach format and edge cases better than long rules do. Include a difficult case, and keep the labels varied so the model does not just copy the most common one.

For problems with several steps, asking the model to work through them before answering often helps. This is called **chain-of-thought** prompting. It costs extra tokens and time, so use it where it measurably improves results.

## Worked example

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

## Common mistakes

- Examples that are all easy. The model already gets those right.
- Examples in a different format from the real input. The format is part of what the model copies.
- Putting test cases in the prompt. The score then says nothing about new messages.
- Treating written reasoning as proof. A model can explain a wrong answer convincingly.

## What the research shows

Wei et al. (2022) put eight examples with worked reasoning in the prompt of a very large model. It set a new best score at the time on a benchmark of school maths problems, without any training. The gain appeared mainly in **large** models, so test it on yours.

# Exercise

Write `pickExamples(examples, perLabel)`. Each example is `{ text, label }`. Return the first `perLabel` examples of every label, in their original order, so no label dominates the prompt.

```js starter
function pickExamples(examples, perLabel) {
  return examples;
}
```

```js solution
function pickExamples(examples, perLabel) {
  const used = {};
  return examples.filter(({ label }) => {
    used[label] = (used[label] ?? 0) + 1;
    return used[label] <= perLabel;
  });
}
```

```js checks
pickExamples([{ text: "a", label: "spam" }, { text: "b", label: "spam" }, { text: "c", label: "ok" }], 1).map((e) => e.text) // => ["a","c"]
pickExamples([{ text: "a", label: "x" }, { text: "b", label: "y" }, { text: "c", label: "x" }, { text: "d", label: "x" }], 2).map((e) => e.text) // => ["a","b","c"]
pickExamples([], 3) // => []
```

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=6416s) | Andrej Karpathy | From 1:46:56: why models need tokens to think.
- read | [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903) | Wei et al., 2022 | The paper on worked reasoning in prompts.
