---
title: Image Generation with Diffusion
topic: Image generation
level: Advanced
description: How a model turns random noise into the picture you asked for, and what its settings really do.
tags: Diffusion, CLIP, Guidance
---

# Quiz

## What does CLIP learn from the wrong pairs in a batch?

- [ ] Nothing, they are skipped
- [ ] To write captions
- [x] To push images and captions that do not match apart
- [ ] To add noise

> Contrastive learning raises the similarity of real pairs and lowers it for all others.

## A batch has 50 images with captions. How many pairs are wrong?

- [ ] 50
- [ ] 100
- [ ] 2,500
- [x] 2,450

> 50 x 50 is 2,500 pairs, and 50 of them are real.

## What does the network in a diffusion model usually predict?

- [x] The noise in the image
- [ ] The next word
- [ ] The file size
- [ ] The class of the image

> Once you know the noise, you can remove some of it and get closer to a clean image.

## Why is a single large step from pure noise blurry?

- [ ] The seed is wrong
- [x] The guess is close to an average of many images
- [ ] The autoencoder is off
- [ ] The prompt is too long

> Many images fit pure noise, and their average looks like a blur. Small steps settle on one of them.

## Without the prompt the model predicts 1, with it 3. What does a guidance scale of 2 give?

- [ ] 3
- [ ] 4
- [x] 5
- [ ] 6

> 1 + 2 x (3 - 1) = 5.

## What is the price of classifier-free guidance?

- [ ] A second model for the colours
- [ ] Smaller images
- [ ] It works only in English
- [x] Two predictions in every step

> Each step needs one prediction with the prompt and one without it.
