---
title: Matching pictures and words
minutes: 10
keywords: CLIP contrastive learning zero-shot image text embedding
---

You type "a red bicycle in the snow" and want a picture. But a picture is a grid of colour values and your prompt is a list of words. Nothing in the two formats says that they belong together. Before a model can draw what you describe, it needs a link between words and pictures.

**CLIP** (2021) learned such a link from 400 million images with captions. It has two encoders, one for images and one for text. Both give a vector of the same size, and training pulls matching pairs together:

- Take a batch of images and their captions.
- Compare **every** image with **every** caption, using cosine similarity.
- Raise the similarity of the real pairs and lower all the others.

This is **contrastive learning**. No one labels anything beyond the captions, and the wrong pairs in the batch serve as the bad examples.

So each image takes a multiple-choice test: which of the captions in this batch is mine? Each caption takes the same test with the images.

You can train a tiny version. Here 4 images and 4 captions start as random vectors, and pair number i belongs together. (Real CLIP trains two networks that produce the vectors. This moves the vectors themselves.)

```python run
import numpy as np

rng = np.random.default_rng(1)
images, texts = rng.normal(size=(2, 4, 8))
images /= np.linalg.norm(images, axis=1, keepdims=True)
texts /= np.linalg.norm(texts, axis=1, keepdims=True)

def softmax(scores):
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

before, scale, right = images @ texts.T, 5, np.eye(4)
for step in range(100):
    scores = scale * images @ texts.T   # row i, column j: image i, caption j
    wrong = softmax(scores) + softmax(scores.T).T - 2 * right
    images, texts = (images - 0.05 * wrong @ texts,
                     texts - 0.05 * wrong.T @ images)
    images /= np.linalg.norm(images, axis=1, keepdims=True)
    texts /= np.linalg.norm(texts, axis=1, keepdims=True)

before, images @ texts.T
```

Before training, any cell can be warm. Afterwards the diagonal is above 0.8, and every other cell is below 0. Set `range(100)` to `range(5)` to stop early: the diagonal is only starting to win. Then swap two captions with `right = np.eye(4)[[1, 0, 2, 3]]`: the model learns whatever pairs you give it, wrong ones included.

## What you can do with it

The result is one space for both kinds of input:

- **Search photos with a sentence.** Embed the sentence and find the nearest images.
- **Classify without training.** Write a caption for each class and pick the closest one. That is called **zero-shot** classification.
- **Guide an image generator.** Several of them, including the first Stable Diffusion, use CLIP's text encoder to read the prompt.

## Worked example

A batch has 3 images and 3 captions. That gives 3 x 3 = **9 pairs**: 3 real ones and 6 wrong ones. With 1,000 images there are 1,000 real pairs and 999,000 wrong ones, which is why large batches help.

Now classify a photo. Its similarities are 0.30 with "a photo of a cat", 0.22 with "a photo of a dog" and 0.15 with "a photo of a car":

The gaps look small, but CLIP multiplies the scores, by up to 100, before softmax:

```python run
similarity = np.array([[0.30, 0.22, 0.15]])   # cat, dog, car

for scale in (1, 10, 100):
    print(f"times {scale:<3}", (100 * softmax(scale * similarity)).round(2), "%")
```

Without scaling, the three captions look almost equal. Times 100, the cat gets more than **99.9%**. Add the same number to all three similarities: the result does not change, because only the differences count.

```check
Another photo scores 0.30 for "cat" and 0.29 for "dog", and these are the only captions. The scores are multiplied by 100. How much does softmax give to "cat"?
- [ ] About 30%
- [ ] About 51%
- [x] About 73%
- [ ] More than 99%
> The scaled scores are 30 and 29, a difference of 1, and softmax of two values depends only on their difference: 1 / (1 + e^-1) is about 0.73. Without the scaling it would be about 50%.
```

## Where it falls short

CLIP looks for a caption that fits the picture as a whole. Captions rarely say how many things there are or what is on the left, so it is weak at counting and at positions. "A dog chasing a man" and "a man chasing a dog" get similar vectors. For questions about details, use a model that reads images and answers in words.

```check
You give the cat and dog classifier a photo of a train. The captions are only "cat" and "dog". What can happen?
- [ ] Both captions get a value close to 0%
- [ ] The two always share the value 50 to 50
- [ ] CLIP answers with the caption "train"
- [x] One of them gets a high value, even though both are wrong
> Softmax makes the values add up to 100%, so it only says which caption fits less badly. Add a caption such as "a photo of something else", or set a lower limit for the similarity itself, and test it on photos that belong to no class.
```

## Common mistakes

- Reading a similarity of 0.30 as "30% sure". Only the comparison between captions means something.
- Using a bare word as the caption. "A photo of a crane, a type of bird" is clearer than "crane".
- Forgetting that it learned from the web, with the stereotypes that are found there. Test it on the groups of people your product serves.

## What the research shows

Radford et al. (2021) reported that CLIP matched the accuracy of the original ResNet-50 on ImageNet **without** using any of the 1.28 million labelled examples that ResNet-50 was trained on.

# Objectives

- count the real and wrong pairs in a contrastive batch
- turn similarities into class probabilities, and say what they leave out
- write captions for a zero-shot classifier and predict where it fails

# Exercise

Write `classify(image, labels)`. `image` is a vector, and `labels` is a dict that maps each caption to its vector. There is at least one caption. Return the caption whose vector has the highest cosine similarity to `image`. The vectors do not all have length 1, so divide by their lengths. No vector is all zeros.

```python starter
import math

def classify(image, labels):
    # Compares dot products, so long vectors have an advantage
    return max(labels, key=lambda caption: math.sumprod(image, labels[caption]))
```

```python solution
import math

def cosine(a, b):
    return math.sumprod(a, b) / (math.hypot(*a) * math.hypot(*b))

def classify(image, labels):
    return max(labels, key=lambda caption: cosine(image, labels[caption]))
```

```python checks
classify([1, 0], {"cat": [1, 0], "dog": [0, 1]})  # => "cat"
classify([1, 0], {"cat": [1, 0], "dog": [5, 5]})  # => "cat"
classify([3, 4], {"car": [10, 0], "tree": [0.6, 0.8]})  # => "tree"
classify([-1, 0], {"sun": [1, 1], "moon": [2, 9]})  # => "moon"
```

# Hints

- The starter compares dot products, so a long vector can win although it points elsewhere. Look at the second check: `[5, 5]` beats `[1, 0]`.
- Write a `cosine` helper: the dot product of the two vectors, divided by the product of their lengths. `math.hypot(*a)` gives the length of a vector.
- `max` goes through the keys of a dict, which are the captions here. You only need to change its `key` function. If you write your own loop, do not start the best score at 0: in the last check, all similarities are negative.

# Learn more

- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=238s) | Welch Labs for 3Blue1Brown | From 3:58: how CLIP is trained, and arithmetic with its vectors.
- read | [CLIP: Connecting text and images](https://openai.com/index/clip/) | OpenAI | The idea, the results and the known limits.
- read | [Learning Transferable Visual Models From Natural Language Supervision](https://arxiv.org/abs/2103.00020) | Radford et al., 2021 | The CLIP paper.
