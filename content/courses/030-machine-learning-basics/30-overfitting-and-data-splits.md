---
title: Overfitting and data splits
minutes: 11
keywords: train validation test split leakage regularisation early stopping generalisation cross-validation
---

A student who memorises last year's exam answers gets full marks on last year's exam and fails this year's. Models do the same. One that memorises its training data looks perfect in your notebook and fails with your first real user. This is **overfitting**.

You can only see it by testing on data the model has not learned from. That is what data splits are for.

## See it happen

Ten noisy points follow a wave. We fit three curves to them, from a straight line (degree 1) to a very flexible one (degree 9), and then test each on 200 new points:

```python run
import numpy as np

rng = np.random.default_rng(1)

def points(size):
    x = rng.uniform(0, 1, size)
    return x, np.sin(6 * x) + rng.normal(0, 0.2, size)

x, y = points(size=10)
new_x, new_y = points(size=200)

for degree in [1, 3, 9]:
    curve = np.polynomial.Polynomial.fit(x, y, degree)
    train = ((curve(x) - y) ** 2).mean()
    new = ((curve(new_x) - new_y) ** 2).mean()
    print(f"degree {degree}:  training loss {train:.3f}  new points {new:.3f}")
```

The most flexible curve passes through all ten training points, and it is by far the worst on new ones. The training loss alone would have picked it.

**Try it:** give it more data. Change `size=10` to `size=200`. The same degree 9 now does as well as degree 3, because 200 points are too many to memorise.

Watch the curve itself as you give it more freedom:

```widget
overfitting
```

## Three splits, three jobs

| Split | Used for | How often |
|---|---|---|
| **Train** | fitting the weights | all the time |
| **Validation** | choosing settings, deciding when to stop | after each change |
| **Test** | one honest final score | once, at the end |

A common start is 80% / 10% / 10%. With millions of examples, a much smaller share is enough for validation and test. With a few hundred, use **cross-validation**: split the data into, say, five parts, train five times, and use a different part for validation each time.

Why not use the test set to choose? Here 50 "models" only toss a coin, so each is right half of the time. We keep the one with the best test score:

```python run
answers = rng.integers(0, 2, size=100)
guesses = rng.integers(0, 2, size=(50, 100))   # 50 models, 100 answers each

scores = (guesses == answers).mean(axis=1)
print("best test score:", scores.max())
scores.reshape(5, 10)
```

The winner looks clearly better than 50%, and it is pure luck. On new data it would be back at about 50%. When you choose between real models, part of the best score is luck in the same way, so it is too high.

**Try it:** use 10,000 answers instead of 100, in both places. A larger test set leaves less room for luck.

## Reading the curves

Watch the loss on both the training and the validation set:

| Training loss | Validation loss | Meaning | What to try |
|---|---|---|---|
| high | high | **underfitting** | a larger model, longer training, better inputs |
| falls | falls | still learning | keep going |
| low | rises | **overfitting** | more data, regularisation, stop earlier |

**Regularisation** is any method that makes memorising harder. Weight decay keeps the weights small. Dropout switches off random units during training, so the network cannot rely on any single one. **Early stopping** means keeping the weights from the moment when the validation loss was lowest.

This is dropout with a rate of 0.5 on 3 examples with 8 units each:

```python run
rate = 0.5
units = rng.uniform(1, 2, (3, 8)).round(1)
keep = rng.random(units.shape) >= rate

units, units * keep / (1 - rate)
```

Every run switches off different units. The rest are doubled, so that the average stays about the same. When training is over, dropout is switched off and all units work.

```check
Training accuracy is 71% and validation accuracy is 70%. People do this task with 95% accuracy. What should you try first?
- [ ] More dropout, to close the gap between the two
- [ ] Early stopping, before the gap grows
- [x] A larger model or better inputs
- [ ] A new split, because the scores are too close
> The two scores are close, so the model is not memorising. It is too weak even for the data it has seen, which is underfitting. Dropout would make that worse.
```

## Leakage

**Leakage** means that information from validation or test data gets into training. The scores look great until the model meets the real world.

You have 10,000 support tickets from 2,000 customers and want to predict which are urgent:

- A random split puts tickets from the same customer in both train and test. The model can recognise the customer instead of the problem.
- Splitting by customer keeps each customer in one split only, so the test score shows how the model does on new customers.
- If the model will be used on future tickets, put the newest ones in the test set.

The rule: **make the test set as different from the training set as real use will be.**

```check
You fill in missing ages with the average age of the whole dataset. Then you split into train and test. What is wrong?
- [ ] Nothing, because an average does not reveal any single person
- [ ] The average should come from the test set, because that is what you report
- [ ] Missing ages must always be deleted before a split
- [x] The training data now holds information about the test rows
> The average was partly computed from test rows, so the test is no longer fully unseen. Here the effect may be small, but with other steps, such as choosing features, it can be large. Split first, then compute the average on the training rows only.
```

## Common mistakes

- **Duplicates.** The same document in train and test, perhaps with small changes, rewards memorising. Remove duplicates before you split.
- **Preparing before splitting.** Averages, vocabularies and chosen features must come from the training rows only.
- **Trusting a score that is too good.** If a hard task suddenly gives 99%, look for leakage before you celebrate.

# Objectives

- tell overfitting from underfitting by comparing two loss curves
- choose a split that matches how the model will be used
- find a source of leakage in a data pipeline

# Exercise

Write `best_epoch(val_losses, patience)` for early stopping. Go through the validation losses in order and remember the epoch with the lowest loss so far. Only a strictly lower loss counts as an improvement. Stop once `patience` epochs in a row have brought no improvement. Return the index of the best epoch seen by then, counting from 0. The list has at least one entry, and `patience` is at least 1.

```python starter
def best_epoch(val_losses, patience):
    best = 0
    return best
```

```python solution
def best_epoch(val_losses, patience):
    best = 0
    for epoch, loss in enumerate(val_losses):
        if loss < val_losses[best]:
            best = epoch
        elif epoch - best >= patience:
            break
    return best
```

```python checks
best_epoch([0.9, 0.7, 0.6, 0.65, 0.7], 2)  # => 2
best_epoch([0.9, 0.8, 0.85, 0.86, 0.1], 2)  # => 1
best_epoch([0.9, 0.8, 0.85, 0.86, 0.1], 3)  # => 4
best_epoch([0.9, 1.0, 0.8, 0.85, 0.7], 2)  # => 4
best_epoch([0.5, 0.5, 0.5, 0.1], 2)  # => 0
```

# Hints

- In the second check, the last loss of 0.1 is never reached. Training had already stopped. So `val_losses.index(min(val_losses))` is not enough.
- Go through `enumerate(val_losses)`. For each epoch there are two cases: a new best, or one more epoch without improvement.
- The number of epochs without improvement is the distance between the current index and the best one. It starts again from 0 at each new best. Leave the loop when it reaches `patience`.

# Learn more

- video | [Bias and Variance](https://www.youtube.com/watch?v=EuBBz3bI-aA) | StatQuest | A 6-minute picture of overfitting. The description corrects what the video says about variance at 4:06.
- read | [Overfitting](https://developers.google.com/machine-learning/crash-course/overfitting/overfitting) | Google Machine Learning Crash Course | How to spot it, and what causes it.
