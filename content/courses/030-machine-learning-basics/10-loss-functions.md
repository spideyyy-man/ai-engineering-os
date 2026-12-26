---
title: Loss functions
minutes: 9
---

A **loss function** turns "how wrong is the model?" into one number that training can lower.

- **Mean squared error** suits predicting a quantity. Large errors are punished much more than small ones.
- **Cross-entropy** suits picking a class. It is `-log(p)`, where `p` is the probability the model gave to the right answer.

If the model gives the right class 0.9, the loss is about 0.11. If it gives 0.01, the loss is about 4.6. Being confidently wrong is expensive, which is the behaviour we want.

## Worked example

Two models predict the class of the same three items. These are the probabilities they give to the right answers:

- Model A: 0.6, 0.6, 0.6. The average loss is `-log(0.6)`, about 0.51.
- Model B: 0.9, 0.9, 0.05. The losses are about 0.11, 0.11 and 3.00, so the average is about 1.07.

Model B is surer on two items, but one confident mistake makes its loss twice as high.

## Common mistakes

- Reading loss as accuracy. Loss can rise while accuracy stays the same, because the wrong answers became more confident.
- Applying softmax twice. Many library losses, such as PyTorch's `CrossEntropyLoss`, expect raw scores and apply softmax themselves.

# Exercise

Write `mse(predicted, actual)`, the mean of the squared errors, and `crossEntropy(probs, target)`, which is `-log` of the probability given to the right class. Use the natural logarithm.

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
mse([1, 2, 3], [1, 2, 3]) // => 0
Number(crossEntropy([0.1, 0.9], 1).toFixed(2)) // => 0.11
Number(crossEntropy([0.01, 0.99], 0).toFixed(2)) // => 4.61
```

# Learn more

- video | [Neural Networks Part 6: Cross Entropy](https://www.youtube.com/watch?v=6ArSys5qHAU&t=341s) | StatQuest | From 5:41: why cross-entropy and not squared error.
- read | [CrossEntropyLoss](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html) | PyTorch documentation | What the loss expects as input, and its options.
