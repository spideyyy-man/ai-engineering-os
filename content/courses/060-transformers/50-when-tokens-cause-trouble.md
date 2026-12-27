---
title: When tokens cause trouble
minutes: 11
keywords: spelling count letters arithmetic glitch token trailing space JSON special tokens
---

A model writes a good essay and then miscounts the letters in a word. That looks like bad reasoning, but it often starts earlier. A model never sees letters. It sees token IDs, and some failures come from how the **tokenizer** cut the text.

This matters in practice, because the fix is then to change the text, which is far cheaper than changing the model.

## Four kinds of trouble

- **Spelling.** A long word can be one token. The model must have learned which letters are inside, because it cannot look.
- **Numbers.** Many tokenizers cut digits into groups that need not line up with thousands, hundreds and tens. Others make each digit its own token.
- **Other languages.** A tokenizer trained mostly on English cuts other text into more pieces. The same message then costs more and fills more of the context.
- **Spaces.** In many tokenizers the space belongs to the word after it. A prompt that ends in a space separates the two, and the model has rarely seen that.

## Worked example: digits

Take the number 1234567 and a tokenizer that groups up to three digits, starting from the left:

- `1234567` becomes `123`, `456`, `7`. The last group holds only the ones.
- `1,234,567` is split at the commas: `1`, `234`, `567`, with the commas as separate tokens. Each group now holds millions, thousands or ones.

Now add two numbers of different lengths. On paper, you write them so that the ones stand under the ones. Groups counted from the right do that. Groups counted from the left do not.

```check
The same tokenizer reads "12345 + 678", without commas. Which digits of 12345 end up in the second group?
- [ ] 345, the hundreds, tens and ones
- [x] 45, only the tens and ones
- [ ] 5, only the ones
- [ ] 2345, everything after the first digit
> From the left, the groups are 123 and 45. The other number is one group, 678, with hundreds, tens and ones. So the last groups of the two numbers do not cover the same places. Written as 12,345, the last group would be 345.
```

This stand-in cuts digits like that tokenizer. Real ones differ for the rest of the text:

```python run
import re

def cut(text):
    return re.findall(r"\d{1,3}|\w+|[^\w\s]", text)

for text in ["12345 + 678", "12,345 + 678", "1234567", "1,234,567"]:
    print(f"{text:14}", cut(text))
```

**Try it:** add more numbers of different lengths. With commas, the last group always holds hundreds, tens and ones. Without them, that is true only when the number of digits can be divided by 3.

## What to do about it

| Trouble | Fix |
|---|---|
| exact spelling, counting, arithmetic | let the model call a **tool** or write code |
| the same, but no tools available | ask for the letters one by one first, then for the answer |
| odd results from a prompt that ends in a space | remove the space |
| structured data takes too many tokens | compare formats with the real tokenizer |
| special tokens in user input, such as `<\|endoftext\|>` | treat them as ordinary text |

Asking for separate letters helps because separate letters are separate tokens. The model then has something to count.

In code, the problem does not exist, because Python does see the letters. This is what a model with a code tool would run:

```python run
word = "strawberry"
print(list(word))
print("r appears", word.count("r"), "times")
```

For structured data, the layout matters as much as the format. Here is the same data twice:

```python run
import json

orders = [{"id": 812, "status": "shipped"}, {"id": 813, "status": "pending"}]

indented = json.dumps(orders, indent=4)
one_line = json.dumps(orders, separators=(",", ":"))

print(indented)
print(one_line)
print(len(indented), "characters against", len(one_line))
```

A tokenizer can pack several spaces into one token, so the difference in tokens is smaller than in characters, but one line usually wins. YAML can be shorter than indented JSON. Results depend on your data and tokenizer, so measure with the real one.

Special tokens mark things like the end of a document. If your code turns text typed by a user into the real special token, that user can send your model control signals.

```check
A form must check that a product code has exactly 12 characters. Your LLM gets it wrong now and then. What is the best fix?
- [ ] Set the temperature to 0, so that it counts more carefully
- [ ] Use a larger model, because it knows more words
- [x] Check the length in code, and leave the LLM out of it
- [ ] Put the code in quotation marks, so that it becomes one token
> Counting characters takes one line of code and is always right. A model has to guess what is inside its tokens. Temperature 0 would only make the same mistakes repeatable.
```

## Common mistakes

- **Judging a model's reasoning by letter puzzles.** They mostly test what it remembers about spelling.
- **Changing the tokenizer of a trained model.** The IDs would no longer match what it learned.
- **Blaming the tokenizer for everything.** If the same error appears when you spell the text out, look for another cause.

## What the research shows

Singh and Strouse (2024) gave GPT models addition problems. With plain numbers, GPT-3.5 got **75.6%** right. With commas, which group digits from the right, it got **97.8%**. GPT-4 improved less, from 84.4% to 98.9%. These are older models, so test your own.

Land and Bartolo (2024) searched many models for **glitch tokens**: entries in the vocabulary that the model hardly ever saw in training. They found them in model after model. A prompt that contains one can produce nonsense.

# Objectives

- recognise failures that come from tokenization
- predict how a number is cut, with and without commas
- choose a fix: change the text, call a tool, or use plain code

# Exercise

Write `group_digits(digits)`. Split a string of digits into groups of three, counted from the right, so that only the first group can be shorter. Return a list of strings, from left to right. The string has at least one digit, and all zeros must be kept, also those at the start.

```python starter
def group_digits(digits):
    # This one counts from the left
    return [digits[i : i + 3] for i in range(0, len(digits), 3)]
```

```python solution
def group_digits(digits):
    first = len(digits) % 3
    groups = [digits[i : i + 3] for i in range(first, len(digits), 3)]
    return [digits[:first], *groups] if first else groups
```

```python checks
group_digits("1234567")  # => ["1", "234", "567"]
group_digits("123456")  # => ["123", "456"]
group_digits("42")  # => ["42"]
group_digits("0012000")  # => ["0", "012", "000"]
```

# Hints

- Do not turn the string into a number. `f"{int(digits):,}"` puts the commas in the right places, but `int` drops the zeros at the start.
- Only the first group can be short. Its length is what remains when you divide the number of digits by 3: `len(digits) % 3`.
- Cut off that first part, then take steps of three from there. If nothing remains, there is no short group, so do not add an empty string.

# Learn more

- video | [Let's build the GPT Tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE&t=6710s) | Andrej Karpathy | From 1:51:50: spelling, arithmetic, trailing spaces and glitch tokens, one by one.
- read | [Tokenization counts](https://arxiv.org/abs/2402.14903) | Singh and Strouse, 2024 | How the direction of digit groups changes arithmetic.
- read | [Fishing for Magikarp](https://arxiv.org/abs/2405.05417) | Land and Bartolo, 2024 | Finding tokens that a model never learned.
