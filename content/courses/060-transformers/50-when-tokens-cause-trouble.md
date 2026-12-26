---
title: When tokens cause trouble
minutes: 10
keywords: spelling count letters arithmetic glitch token trailing space JSON special tokens
---

A model never sees letters. It sees token IDs, so some failures that look like bad reasoning start in the **tokenizer**:

- **Spelling**: a long word can be one token. The model must have learned which letters are inside, because it cannot look.
- **Numbers**: digits are cut into groups that need not line up with thousands, hundreds and tens.
- **Other languages**: a tokenizer trained mostly on English cuts other text into more pieces. The same message then costs more and fills more of the context.
- **Spaces**: in many tokenizers the space belongs to the word after it. A prompt that ends in a space leaves half a token behind, which the model has rarely seen.

The fix is often to change the text, not the model.

## Worked example

Take the number 1234567 and a tokenizer that groups up to three digits, starting from the left:

- `1234567` becomes `123`, `456`, `7`. The last group holds only the ones.
- `1,234,567` is split at the commas: `1`, `234`, `567`. Each group is now millions, thousands or ones.

When you add two numbers of different lengths, groups from the right line up and groups from the left do not.

## What to do about it

- For exact spelling, counting or arithmetic, let the model call a **tool** or write code.
- Without a tool, ask for the letters one by one first, and then for the answer. Separate letters are separate tokens.
- Remove spaces at the end of a prompt when you use a completion model.
- Compare formats with the real tokenizer. The same data can take fewer tokens as YAML than as JSON.
- Treat special tokens in user input, such as `<|endoftext|>`, as ordinary text. Otherwise a user can send your model control signals.

## Common mistakes

- Judging a model's reasoning by letter puzzles. They mostly test what it remembers about spelling.
- Changing the tokenizer of a trained model. The IDs would no longer match what it learned.

## What the research shows

Singh and Strouse (2024) gave GPT-3.5 addition problems. With plain numbers it got **75.6%** right; with commas, which group digits from the right, **97.8%**. The gap was smaller for larger models.

Land and Bartolo (2024) searched many models for **glitch tokens**: entries in the vocabulary that the model hardly ever saw in training. They are common, and a prompt that contains one can produce nonsense.

# Exercise

Write `groupDigits(digits)`. Split a string of digits into groups of three, counted from the right, so that only the first group can be shorter.

```js starter
function groupDigits(digits) {
  // This one counts from the left
  return digits.match(/.{1,3}/g);
}
```

```js solution
function groupDigits(digits) {
  const groups = [];
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end));
  }
  return groups;
}
```

```js checks
groupDigits("1234567") // => ["1","234","567"]
groupDigits("123456") // => ["123","456"]
groupDigits("42") // => ["42"]
groupDigits("1000") // => ["1","000"]
```

# Learn more

- video | [Let's build the GPT Tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE&t=6710s) | Andrej Karpathy | From 1:51:50: spelling, arithmetic, trailing spaces and glitch tokens, one by one.
- read | [Tokenization counts](https://arxiv.org/abs/2402.14903) | Singh and Strouse, 2024 | How the direction of digit groups changes arithmetic.
- read | [Fishing for Magikarp](https://arxiv.org/abs/2405.05417) | Land and Bartolo, 2024 | Finding tokens that a model never learned.
