---
title: Loss functions
minutes: 11
keywords: mean squared error MSE cross-entropy softmax logits regression classification
---

"The model is quite good" is not something a computer can improve. Training needs one number that says how wrong the model is, so that it can try to make that number smaller. A **loss function** gives that number. Choose the wrong one, and the model gets very good at something you did not want.

## Predicting a quantity: mean squared error

For prices, temperatures or ages, take the error of each prediction, square it, and average. This is the **mean squared error (MSE)**.

```python run
import numpy as np

predicted = np.array([12, 20])
actual = np.array([10, 14])
errors = predicted - actual

print("mean squared error ", (errors ** 2).mean())
print("mean absolute error", np.abs(errors).mean())
errors, errors ** 2
```

The second error is 3 times larger than the first but counts 9 times as much. That helps when large errors are really worse. It hurts when your data has a few wild values, because they dominate the loss. The **mean absolute error**, which skips the square, is calmer in that case.

**Try it:** change the second prediction from 20 to 40. The squared loss jumps from 20 to 340, and the absolute one only from 4 to 14.

## Picking a class: cross-entropy

For "is this message spam, a bill or personal?", the model gives a probability to each class. **Cross-entropy** is `-log(p)`, where `p` is the probability of the *right* class:

| `p` for the right class | 0.9 | 0.5 | 0.1 | 0.01 |
|---|---|---|---|---|
| Loss | 0.11 | 0.69 | 2.30 | 4.61 |

Being confidently wrong is expensive, which is the behaviour we want.

## Where the probabilities come from: softmax

A model first produces raw scores, called **logits**. They can be any numbers. **Softmax** turns them into probabilities: apply `exp` to each score, then divide by the total.

```python run
def softmax(scores):
    e = np.exp(scores - np.max(scores))   # keeps exp from overflowing
    return e / e.sum()

scores = np.array([2.0, 1.0, 0.0])
p = softmax(scores)

print("loss if class 0 is right:", -np.log(p[0]).round(2))
print("loss if class 2 is right:", -np.log(p[2]).round(2))
scores, p
```

**Try it:** add 10 to all three scores. The probabilities stay the same, because only the differences between scores count. Then double them, to `[4.0, 2.0, 0.0]`. The model becomes surer: the first loss falls and the second one doubles to more than 4.

```check
A classifier with 10 classes has just been created and knows nothing. Its average cross-entropy is 9.2. What does that tell you?
- [ ] That is normal, because an untrained model has a loss close to 10
- [ ] It is better than guessing, because random guesses would score higher
- [x] It is confidently wrong; equal probabilities would give about 2.3
- [ ] Nothing, because the loss has no meaning before training
> A model that gives each class 0.1 has a loss of -log(0.1), about 2.3. A loss of 9.2 means that the right classes get around 0.0001. Checking the first loss against this value is a quick way to find bugs.
```

## Why not train on accuracy?

Accuracy is easier to understand than cross-entropy. Watch both while the score of the right class rises a little at a time:

```python run
for right in [0.6, 0.8, 1.0, 1.2, 1.4]:
    p = softmax(np.array([right, 1.1, 0.0]))
    loss = -np.log(p[0])
    print(f"score {right}  loss {loss:.3f}  correct: {p.argmax() == 0}")
```

The loss falls at every step. The answer flips once, and before and after that accuracy does not move at all. So accuracy gives training no direction. Train on the loss and report the accuracy as well.

## Worked example

Two models predict the class of the same three items. These are the probabilities they give to the right answers:

```python run
a = np.array([0.6, 0.6, 0.6])
b = np.array([0.9, 0.9, 0.05])

print("model A:", -np.log(a).mean().round(2))
print("model B:", -np.log(b).mean().round(2))
-np.log(a), -np.log(b)
```

Model B is surer on two items, but one confident mistake makes its loss twice as high.

**Try it:** replace 0.05 with 0.001 and see what one very confident mistake costs.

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

Write two functions, and do not round:

- `mse(predicted, actual)` takes two lists of the same length and returns the mean of the squared errors.
- `cross_entropy(scores, target)` takes the raw scores of all classes and the position of the right class. Apply softmax, then return `-log` of the probability of the right class, with the natural logarithm. It must also work for scores as large as 1000.

```python starter
import math


def mse(predicted, actual):
    ...


def cross_entropy(scores, target):
    # Softmax first, then -log of one probability
    ...
```

```python solution
import math


def mse(predicted, actual):
    return sum((p - a) ** 2 for p, a in zip(predicted, actual, strict=True)) / len(predicted)


def cross_entropy(scores, target):
    highest = max(scores)
    exps = [math.exp(s - highest) for s in scores]
    return -math.log(exps[target] / sum(exps))
```

```python checks
mse([12, 20], [10, 14])  # => 20
mse([1, 2, 3], [1, 2, 3])  # => 0
round(cross_entropy([2.0, 1.0, 0.0], 0), 3)  # => 0.408
round(cross_entropy([2.0, 1.0, 0.0], 2), 3)  # => 2.408
round(cross_entropy([0] * 10, 3), 3)  # => 2.303
round(cross_entropy([1000, 1000], 0), 3)  # => 0.693
```

# Hints

- For `mse`, `zip(predicted, actual)` gives you each prediction with its true value. Add up the squared differences first, then divide once by the number of predictions.
- For `cross_entropy`, take `math.exp` of each score and divide the one at position `target` by the total. Then apply `-math.log`. The other classes matter only through the total.
- `math.exp(1000)` raises an `OverflowError`. Subtract the highest score from every score first, as in the NumPy code of the lesson. The probabilities stay the same.

# Learn more

- video | [Neural Networks Part 6: Cross Entropy](https://www.youtube.com/watch?v=6ArSys5qHAU&t=341s) | StatQuest | From 5:41: why cross-entropy and not squared error.
- read | [CrossEntropyLoss](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html) | PyTorch documentation | What the loss expects as input, and its options.
