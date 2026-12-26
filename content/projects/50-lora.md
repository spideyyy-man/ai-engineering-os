---
title: Fine-tune a small model with LoRA
type: Research
description: Teach a small open model one narrow task, and prove that it beats a good prompt.
hours: 12–18 hours
tags: LoRA, Evals
needs: Python and access to a GPU. Check that the licences of the model and the data allow your use.
---

## Pick a narrow task

Choose something you can grade in code, such as sorting messages into 5 labels.

> Done when: One function returns right or wrong for any output.

## Build the data

Collect 300 to 1,000 examples. Remove duplicates. Hold out 100 for the final test and about 50 more for validation during training.

> Done when: No test example, or close copy of one, is in the training or validation data.

## Set the baseline

Test the original model with your best prompt, with and without examples.

> Done when: You have a score to beat on the held-out set.

## Train an adapter

Start with rank 8. Watch the loss on the validation set and stop when it no longer improves.

> Done when: You have loss curves and a saved adapter.

## Compare

Run the test set once with the adapter. Read the examples where the two models disagree.

> Done when: A table shows accuracy for the baseline and the adapter.

## Check for damage

Ask both models 20 general questions that have nothing to do with the task.

> Done when: You can say whether the model got worse at anything else.

## Publish a model card

Describe the data, settings, results, limits and intended use.

> Done when: A reader can tell when not to use the model.
