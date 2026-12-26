---
title: Tiny language model
type: Research
description: Train a small character-level transformer and watch it learn to write.
hours: 10–15 hours
tags: PyTorch, Transformers
needs: Python and PyTorch. A laptop is enough for a very small model.
---

## Prepare the text

Pick about 1 MB of text you are allowed to use. Map each character to a number, and keep the last 10% for validation.

> Done when: Decoding the encoded text gives back exactly the original.

## Build a baseline

Count which character follows which, and predict from the counts. Measure its cross-entropy on the validation text.

> Done when: You have a validation loss that the transformer has to beat.

## Write causal self-attention

Build one attention head with a causal mask, then several heads side by side.

> Done when: Changing a later character does not change the output at earlier positions. Write this as a test.

## Stack the blocks

Add the feed-forward network, normalisation, residual connections and position information. Start with 2 blocks.

> Done when: Before training, the loss is close to the natural logarithm of the number of different characters. For 65 characters, that is about 4.17.

## Overfit one batch

Train on a single small batch over and over. This finds bugs faster than a full run.

> Done when: The loss on that batch falls close to zero.

## Train and compare

Train on all the training text. Plot training and validation loss, and save the model with the best validation loss.

> Done when: The validation loss is clearly below the baseline.

## Write it up

Show samples at three temperatures. Change one thing, such as the number of heads, and report what happened.

> Done when: Someone else can repeat your best run from the README.
