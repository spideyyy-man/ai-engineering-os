---
title: Tokenization
minutes: 8
keywords: tokenizer token BPE byte-pair encoding
---

Most language models do not read text letter by letter. A **tokenizer** first cuts it into pieces, called tokens, and gives each an ID.

**Byte-pair encoding (BPE)** starts from single characters or bytes and keeps merging the most frequent neighbouring pair. Common words become one token, and rare words split into several.

This explains some odd behaviour: models can struggle to count letters in a word, and text in some languages costs more because it splits into more tokens. Try it in the [Tokenizer playground](/playground/tokenizer).

## Worked example

Train BPE on `low low lower`, one letter at a time:

- `l o` appears 3 times, and so does `o w`. Take the first: merge `l o` into `lo`.
- Now `lo w` appears 3 times: merge it into `low`.
- The text is now `low`, `low` and `low e r`.

After two merges, "low" is a single token and "lower" takes three. More training text would teach it `er` as well.

## Common mistakes

- Counting words to estimate cost. For English, a token is often about three quarters of a word, but code, numbers and other languages differ. Count with the model's own tokenizer.
- Mixing tokenizers. IDs from one model mean something else in another.

## What the research shows

Sennrich et al. (2015) brought byte-pair encoding to machine translation because fixed word lists cannot handle rare words. Splitting into pieces lets a model build names and compound words it has never seen whole.

# Exercise

Write `mostFrequentPair(tokens)`, the heart of BPE training. Return the neighbouring pair that appears most often, as `[left, right]`. If there is a tie, return the pair that appears first.

```js starter
function mostFrequentPair(tokens) {
  // Count each pair of neighbours
}
```

```js solution
function mostFrequentPair(tokens) {
  const counts = new Map();
  for (let i = 0; i + 1 < tokens.length; i++) {
    const key = JSON.stringify([tokens[i], tokens[i + 1]]);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let best = null;
  for (const [key, count] of counts) {
    if (best === null || count > counts.get(best)) best = key;
  }
  return JSON.parse(best);
}
```

```js checks
mostFrequentPair([..."banana"]) // => ["a","n"]
mostFrequentPair([..."hello yellow"]) // => ["e","l"]
mostFrequentPair(["th", "e", " ", "th", "e"]) // => ["th","e"]
```

# Learn more

- video | [Let's build the GPT Tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE&t=1430s) | Andrej Karpathy | From 23:50: byte-pair encoding, then written in code.
- read | [Byte-Pair Encoding tokenization](https://huggingface.co/learn/llm-course/chapter6/5) | Hugging Face LLM Course | The training algorithm in Python.
