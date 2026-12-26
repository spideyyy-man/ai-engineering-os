---
title: Matching pictures and words
minutes: 9
keywords: CLIP contrastive learning zero-shot image text embedding
---

Before a model can draw what you describe, it needs a link between words and pictures. **CLIP** (2021) learned one from 400 million images with captions.

It has two encoders, one for images and one for text. Both give a vector of the same size, and training pulls matching pairs together:

- Take a batch of images and their captions.
- Compare **every** image with **every** caption, using cosine similarity.
- Raise the similarity of the real pairs and lower all the others.

This is **contrastive learning**. No one labels anything beyond the captions, and the wrong pairs in the batch serve as the bad examples.

The result is one space for both kinds of input. You can search photos with a sentence, or classify an image without training: write a caption for each class and pick the closest one. That is called **zero-shot** classification.

## Worked example

A batch has 3 images and 3 captions. That gives 3 x 3 = **9 pairs**: 3 real ones and 6 wrong ones. With 1,000 images there are 1,000 real pairs and 999,000 wrong ones, which is why large batches help.

Now classify a photo. Its similarities are 0.30 with "a photo of a cat", 0.22 with "a photo of a dog" and 0.15 with "a photo of a car":

- The gaps look small, but CLIP multiplies the scores, by up to 100, before softmax: 30, 22 and 15.
- Softmax then gives the cat more than **99.9%**.

## Common mistakes

- Reading a similarity of 0.30 as "30% sure". Only the comparison between captions means something.
- Using a bare word as the caption. "A photo of a crane, a type of bird" is clearer than "crane".
- Expecting it to count or to understand positions. Captions rarely say how many things there are or what is on the left.
- Forgetting that it learned from the web, with the stereotypes that are found there.

## What the research shows

Radford et al. (2021) reported that CLIP matched the accuracy of the original ResNet-50 on ImageNet **without** using any of the labelled examples that ResNet-50 was trained on.

# Exercise

Write `classify(image, labels)`. `labels` maps each caption to its vector. Return the caption whose vector has the highest cosine similarity to `image`. The vectors do not all have the same length, so divide by it.

```js starter
function classify(image, labels) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const names = Object.keys(labels);
  return names.reduce((best, n) => (dot(image, labels[n]) > dot(image, labels[best]) ? n : best));
}
```

```js solution
function classify(image, labels) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const cosine = (a, b) => dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));
  const names = Object.keys(labels);
  return names.reduce((best, n) => (cosine(image, labels[n]) > cosine(image, labels[best]) ? n : best));
}
```

```js checks
classify([1, 0], { cat: [1, 0], dog: [0, 1] }) // => "cat"
classify([1, 0], { cat: [1, 0], dog: [5, 5] }) // => "cat"
classify([3, 4], { car: [10, 0], tree: [0.6, 0.8] }) // => "tree"
classify([-1, 2], { sun: [1, 1], moon: [-2, 4] }) // => "moon"
```

# Learn more

- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=238s) | Welch Labs for 3Blue1Brown | From 3:58: how CLIP is trained, and arithmetic with its vectors.
- read | [CLIP: Connecting text and images](https://openai.com/index/clip/) | OpenAI | The idea, the results and the known limits.
- read | [Learning Transferable Visual Models From Natural Language Supervision](https://arxiv.org/abs/2103.00020) | Radford et al., 2021 | The CLIP paper.
