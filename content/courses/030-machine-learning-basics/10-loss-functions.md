---
title: Loss functions
minutes: 11
keywords: mean squared error MSE cross-entropy softmax logits regression classification
---

"The model is quite good" is not something a computer can improve. Training needs one number that says how wrong the model is, so that it can try to make that number smaller. A **loss function** gives that number. Choose the wrong one, and the model gets very good at something you did not want.

## Predicting a quantity: mean squared error

For prices, temperatures or ages, take the error of each prediction, square it, and average. This is the **mean squared error (MSE)**.

Predictions of 12 and 20, with true values of 10 and 14, have errors of 2 and 6. The squares are 4 and 36, so the MSE is 20.

The second error is 3 times larger but counts 9 times as much. That helps when large errors are really worse. It hurts when your data has a few wild values, because they dominate the loss. The **mean absolute error**, which skips the square, is calmer in that case.

## Picking a class: cross-entropy

For "is this message spam, a bill or personal?", the model gives a probability to each class. **Cross-entropy** is `-log(p)`, where `p` is the probability of the *right* class:

| `p` for the right class | 0.9 | 0.5 | 0.1 | 0.01 |
|---|---|---|---|---|
| Loss | 0.11 | 0.69 | 2.30 | 4.61 |

Being confidently wrong is expensive, which is the behaviour we want.

Accuracy would be easier to understand, so why not train on it? Because it moves in jumps. A tiny change to a weight almost never flips an answer from wrong to right, so accuracy gives training no direction. Cross-entropy reacts to every small change. Train on the loss and report the accuracy as well.

## Where the probabilities come from: softmax

A model first produces raw scores, called **logits**. They can be any numbers. **Softmax** turns them into probabilities: apply `exp` to each score, then divide by the total.

```python
import numpy as np

def softmax(scores):
    e = np.exp(scores - np.max(scores))   # the subtraction keeps exp from overflowing
    return e / e.sum()

p = softmax(np.array([2.0, 1.0, 0.0]))
print(p.round(2))        # [0.67 0.24 0.09]
print(-np.log(p[0]))     # about 0.41, the loss if class 0 is right
```

```check
A classifier with 10 classes has just been created and knows nothing. Its average cross-entropy is 9.2. What does that tell you?
- [ ] That is normal, because an untrained model has a loss close to 10
- [ ] It is better than guessing, because random guesses would score higher
- [x] It is confidently wrong; equal probabilities would give about 2.3
- [ ] Nothing, because the loss has no meaning before training
> A model that gives each class 0.1 has a loss of -log(0.1), about 2.3. A loss of 9.2 means that the right classes get around 0.0001. Checking the first loss against this value is a quick way to find bugs.
```

## Worked example

Two models predict the class of the same three items. These are the probabilities they give to the right answers:

- Model A: 0.6, 0.6, 0.6. The average loss is `-log(0.6)`, about 0.51.
- Model B: 0.9, 0.9, 0.05. The losses are about 0.11, 0.11 and 3.00, so the average is about 1.07.

Model B is surer on two items, but one confident mistake makes its loss twice as high.

```check
Validation accuracy stays at 80%, but the validation loss goes up. What is the most likely reason?
- [x] The wrong answers have become more confident
- [ ] The model now gets fewer answers right
- [ ] The loss was computed on the training set
- [ ] The right answers have become more confident
> Accuracy only counts which class comes first. The loss also sees how sure the model is, and confidence in wrong answers costs a lot. More confident right answers would lower the loss.
```

## Common mistakes

- **Applying softmax twice.** Many library losses, such as PyTorch's `CrossEntropyLoss`, expect raw scores and apply softmax themselves. If you apply it first, training still runs, but badly.
- **Comparing losses of different kinds.** An MSE of 0.5 and a cross-entropy of 0.5 have nothing to do with each other.
- **Forgetting the unit.** The MSE of prices in euros is in "euros squared". Take the square root to get back to euros.

# Objectives

- choose between squared error and cross-entropy for a task
- compute both losses by hand for a few predictions
- tell from the first loss value whether a new classifier is set up correctly

# Exercise

Write two functions:

- `mse(predicted, actual)` takes two lists of the same length and returns the mean of the squared errors.
- `crossEntropy(probs, target)` takes the probabilities of all classes and the position of the right class. It returns `-log` of the probability of that class, with the natural logarithm. Do not round.

```js starter
function mse(predicted, actual) {
}

function crossEntropy(probs, target) {
}
```

```js solution
function mse(predicted, actual) {
  return predicted.reduce((sum, p, i) => sum + (p - actual[i]) ** 2, 0) / predicted.length;
}

function crossEntropy(probs, target) {
  return -Math.log(probs[target]);
}
```

```js checks
mse([3, 5], [1, 5]) // => 2
mse([12, 20], [10, 14]) // => 20
mse([1, 2, 3], [1, 2, 3]) // => 0
Number(crossEntropy([0.1, 0.9], 1).toFixed(2)) // => 0.11
Number(crossEntropy([0.01, 0.99], 0).toFixed(2)) // => 4.61
```

# Hints

- For `mse`, go through both lists together. The position `i` gives you the prediction and the true value that belong together.
- Add up the squared differences first, then divide once by the number of predictions.
- `crossEntropy` ignores all the other classes. Pick the entry of `probs` at position `target` and use `Math.log`.

# Learn more

- video | [Neural Networks Part 6: Cross Entropy](https://www.youtube.com/watch?v=6ArSys5qHAU&t=341s) | StatQuest | From 5:41: why cross-entropy and not squared error.
- read | [CrossEntropyLoss](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html) | PyTorch documentation | What the loss expects as input, and its options.
