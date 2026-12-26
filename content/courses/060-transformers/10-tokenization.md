---
title: Tokenization
minutes: 10
keywords: tokenizer token BPE byte-pair encoding vocabulary
---

A model works with numbers, and you have text. Something has to cut the text into pieces and give each piece a number. How you cut decides what the model can see, how much it costs to run, and which odd mistakes it makes.

A **tokenizer** does the cutting. The pieces are called **tokens**, and the list of all tokens it knows is its **vocabulary**. Each token has an ID, its position in that list.

## Why not letters or words?

| Pieces | Problem |
|---|---|
| Letters | Few pieces to learn, but texts become very long, and long texts are slow |
| Words | Short texts, but a new name or a typo is not in the list at all |
| Parts of words | A compromise: common words stay whole, rare ones are split |

Most language models use parts of words. GPT-2 has a vocabulary of 50,257 tokens, and many newer models have 100,000 or more.

## Byte-pair encoding

**Byte-pair encoding (BPE)** learns the pieces from data. Start with single characters or bytes. Find the pair of neighbours that appears most often and merge it into one new token. Repeat until the vocabulary has the size you want.

Train it on `low low lower`, one letter at a time:

1. `l o` appears 3 times, and so does `o w`. Take the first: merge `l o` into `lo`.
2. Now `lo w` appears 3 times: merge it into `low`.
3. The text is now `low`, `low` and `low e r`.

After two merges, "low" is a single token and "lower" takes three. More training text would teach it `er` as well.

```widget
tokenizer-merges
```

To tokenize new text, split it into characters and apply the same merges in the same order. Nothing is learned at this point.

```check
You use the tokenizer from the example, with its two merges, on the word "slowly". What are the tokens?
- [ ] s, l, o, w, l, y, because the word was never seen in training
- [ ] slowly, as one token, because it contains a known word
- [x] s, low, l, y, because the learned merges apply inside new words
- [ ] An error, because s and y are not in the vocabulary
> The merges turn l o into lo, and lo w into low, wherever they appear. The rest stays as single characters. A real tokenizer starts from all 256 bytes, so no text can be outside its vocabulary.
```

Try it with real text in the [Tokenizer playground](/playground/tokenizer).

## What follows from it

- **You pay per token.** For English, 100 tokens are roughly 75 words. Code, numbers and other languages differ, often towards more tokens for the same content.
- **The model does not see letters.** A word that is one token is one number. Counting its letters is hard for the model, because it cannot look inside.
- **Spaces count.** In many tokenizers, " dog" with a space in front and "dog" without it are different tokens.

```check
Your app sends 300-word English messages. You launch it in Thai and find that messages of the same content cost twice as much. What is the most likely reason?
- [ ] The provider charges a higher price per token for Thai
- [x] The tokenizer cuts Thai text into more pieces
- [ ] The model translates the text to English first and bills both
- [ ] Thai has more letters in its alphabet than English
> The merges are learned from the training text. If that text contained little Thai, few Thai pieces were merged, so the same content needs more tokens. How large the effect is depends on the tokenizer, so measure it before you set a price.
```

## Common mistakes

- **Counting words to estimate cost.** Count with the model's own tokenizer, or read the token count that comes back with the API's answer.
- **Mixing tokenizers.** IDs from one model mean something else in another. A model and its tokenizer belong together.

## What the research shows

Sennrich et al. (2015) brought byte-pair encoding to machine translation, because fixed word lists cannot handle rare words. Splitting into pieces lets a model build names and compound words it has never seen whole.

# Objectives

- run byte-pair encoding by hand on a short text
- predict how a trained tokenizer splits a new word
- explain why the same message can cost more in another language

# Exercise

Write `mostFrequentPair(tokens)`, the heart of BPE training. `tokens` is a list of at least two strings, and a token can be longer than one character. Return the neighbouring pair that appears most often, as `[left, right]`. If there is a tie, return the pair that appears first in the list.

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
mostFrequentPair(["a", "bc", "ab", "c", "ab", "c"]) // => ["ab","c"]
```

# Hints

- Go through the list and look at each token with the one after it. The last token has no partner.
- Count in a `Map`. It needs one key per pair, and joining the two strings is not safe: "a" + "bc" and "ab" + "c" look the same. `JSON.stringify([left, right])` is.
- A `Map` keeps its keys in the order you added them. If you replace the best pair only when a count is strictly higher, ties go to the first pair.

# Learn more

- video | [Let's build the GPT Tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE&t=1430s) | Andrej Karpathy | From 23:50: byte-pair encoding, then written in code.
- read | [Byte-Pair Encoding tokenization](https://huggingface.co/learn/llm-course/chapter6/5) | Hugging Face LLM Course | The training algorithm in Python.
