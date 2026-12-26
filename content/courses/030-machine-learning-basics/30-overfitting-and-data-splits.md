---
title: Overfitting and data splits
minutes: 9
---

A model that memorises its training data looks perfect and then fails on new data. That is **overfitting**.

Split the data in three:

- **Train**: used to fit the weights.
- **Validation**: used to choose settings and decide when to stop.
- **Test**: used once, at the end, for an honest score.

If training loss keeps falling while validation loss rises, the model is overfitting. More data, regularisation or stopping earlier can help. Watch for **leakage** too: the same user or document in two splits makes scores look better than they are.

## Worked example

You have 10,000 support tickets from 2,000 customers and want to predict which are urgent.

- A random split puts tickets from the same customer in both train and test. The model can recognise the customer instead of the problem.
- Splitting by customer keeps each person in one split only, so the test score shows how the model does on new customers.
- If the model will be used on future tickets, put the newest ones in the test set.

## Common mistakes

- Choosing between many models with the test set. The winner is partly lucky, so the score is too high. That is what the validation set is for.
- Computing means or vocabularies on all the data before splitting. That leaks the test set into training.

# Exercise

Write `bestEpoch(valLosses, patience)` for early stopping. Go through the validation losses in order and stop once `patience` epochs in a row have not improved on the best. Return the index of the best epoch seen by then.

```js starter
function bestEpoch(valLosses, patience) {
  let best = 0;
  return best;
}
```

```js solution
function bestEpoch(valLosses, patience) {
  let best = 0;
  for (let i = 1; i < valLosses.length; i++) {
    if (valLosses[i] < valLosses[best]) best = i;
    else if (i - best >= patience) break;
  }
  return best;
}
```

```js checks
bestEpoch([0.9, 0.7, 0.6, 0.65, 0.7], 2) // => 2
bestEpoch([0.9, 0.8, 0.85, 0.86, 0.1], 2) // => 1
bestEpoch([0.9, 0.8, 0.85, 0.86, 0.1], 3) // => 4
bestEpoch([0.5, 0.6], 5) // => 0
```

# Learn more

- video | [Bias and Variance](https://www.youtube.com/watch?v=EuBBz3bI-aA) | StatQuest | A 6-minute picture of overfitting. The description corrects what the video says about variance at 4:06.
- read | [Overfitting](https://developers.google.com/machine-learning/crash-course/overfitting/overfitting) | Google Machine Learning Crash Course | How to spot it, and what causes it.
