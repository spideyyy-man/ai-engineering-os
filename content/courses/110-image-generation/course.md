---
title: Image Generation with Diffusion
topic: Image generation
level: Advanced
description: How a model turns random noise into the picture you asked for, and what its settings really do.
tags: Diffusion, CLIP, Guidance
---

# Quiz

## A batch has 50 images with captions. How many pairs are wrong?

- [ ] 50
- [ ] 100
- [ ] 2,500
- [x] 2,450

> 50 x 50 is 2,500 pairs, and 50 of them are real.

## What does CLIP learn from the wrong pairs in a batch?

- [ ] Nothing, because they are skipped
- [ ] To write a better caption for each image
- [ ] To recognise images of poor quality
- [x] To move images and captions that do not match apart

> Contrastive learning raises the similarity of real pairs and lowers it for all others. Without the wrong pairs, it could give every input the same vector.

## Which task suits CLIP least?

- [ ] Finding holiday photos that show a beach
- [x] Counting the bottles on a shelf
- [ ] Sorting pictures into "indoors" and "outdoors"
- [ ] Finding the caption that fits a picture best

> Captions rarely give exact numbers, so CLIP learned little about counting.

## What does the network in the classic diffusion model predict?

- [x] The noise in the image
- [ ] The next row of pixels
- [ ] The image with slightly more noise
- [ ] How realistic the image looks

> Once you know the noise, you can remove some of it and get closer to a clean image.

## Why is a single large step from pure noise blurry?

- [ ] The seed does not fit the prompt
- [x] The best guess is an average of many images
- [ ] The network runs out of memory
- [ ] The noise is removed twice

> Many images fit pure noise, and their average looks like a blur. Small steps settle on one of them.

## You want to know whether adding "at sunset" improves your prompt. What do you keep the same?

- [ ] Only the prompt
- [ ] The seed, but with more steps for the new prompt
- [ ] Nothing, because a fair test uses random settings
- [x] The seed, the steps, the size and the guidance scale

> If anything else changes, you cannot tell what the new words did. Then repeat the test with a few other seeds, because one image is a small sample.

## Without the prompt the model predicts 1, with it 3. What does a guidance scale of 2 give?

- [ ] 3
- [ ] 4
- [x] 5
- [ ] 6

> 1 + 2 x (3 - 1) = 5.

## All your images have harsh colours and look almost the same. Which setting do you change first?

- [ ] More steps
- [x] A lower guidance scale
- [ ] A larger size
- [ ] A longer negative prompt

> A very high scale pushes predictions far past the normal range and removes variety. Go back to the model's default.
