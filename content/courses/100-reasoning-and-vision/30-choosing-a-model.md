---
title: Choosing a model
minutes: 11
keywords: model selection compare benchmark leaderboard cost routing
---

A team picks the model at the top of a leaderboard. Three months later the bill is ten times the plan, and a cheaper model would have done the job. Another team picks the cheapest one and spends its days repairing mistakes. Both chose without measuring their own task.

There is no best model, only the best one for a task, a budget and a time limit. Choose in this order:

1. **Rule out**: what must be true? See the table below.
2. **Test**: run the remaining models on 50 to 100 examples of **your** task.
3. **Compare**: put quality, delay and cost next to each other.
4. **Take the cheapest that is good enough**, and write down why.

| Requirement | Ask |
|---|---|
| Input | Does it need images, audio or very long documents? |
| Language | Is it good in the languages of your users? |
| Data | Where may the data be processed, and may the provider keep it? |
| Licence | For open models: is your use allowed? |
| Speed | How long may a user wait for the first word? |

Public benchmarks help with the first selection. They cannot tell you how a model does on your documents, and some test questions may have been in its training data.

## Worked example

A wrong answer costs you 0.50 dollars in manual work:

- **Small model**: 0.002 per call, 80% correct. Real cost: 0.002 + 0.20 x 0.50 = **0.102**.
- **Large model**: 0.020 per call, 95% correct. Real cost: 0.020 + 0.05 x 0.50 = **0.045**.

The large model costs ten times as much per call and is still less than half as expensive overall. If a mistake cost only 0.01, the small one would win: 0.004 against 0.0205.

```check
At which cost of an error are the two models equally good?
- [ ] 0.018 dollars
- [x] 0.12 dollars
- [ ] 0.25 dollars
- [ ] 0.45 dollars
> The large model costs 0.018 more per call and avoids 0.15 errors per call. 0.018 / 0.15 = 0.12. Below that, extra quality costs more than it saves. 0.018 is only the difference in price.
```

## How sure is your comparison?

Two models are equally good: both are right in 80% of all cases. You test each on 100 examples. How often does one look at least 3 points better?

```python run
import numpy as np

rng = np.random.default_rng(0)
quality, examples = 0.80, 100

# 10,000 teams run the same comparison
a, b = rng.binomial(examples, quality, size=(2, 10_000)) / examples

low, high = np.percentile(a, [2.5, 97.5])
print(f"19 of 20 teams measure A between {low:.0%} and {high:.0%}")
print(f"a gap of 3 points or more: {(abs(a - b) > 0.0299).mean():.0%} of teams")
```

About two in three teams see such a gap, although there is no difference to find. Set `examples` to 1000: the range shrinks to about 78% to 82%, and one team in ten is still misled.

To get more from few examples, run both models on the **same** ones and look at the cases where only one of them is right.

```check
On the same 100 examples, model A scores 84% and model B 81%. A costs five times as much. What is the best conclusion?
- [ ] A is better, so the higher price is justified
- [ ] B is better, because it has the higher score per dollar
- [ ] Both are equally good, because the gap is under 5 points
- [x] The gap may be luck, so add examples or start with B
> Three answers out of 100 separate them, which chance can easily produce. That does not prove that they are equal. Look at the cases where they differ, test more, and keep the cheaper one until the data says otherwise. A score per dollar ignores what an error costs you.
```

## Using two models

You can also **route**: the small model answers first, and only failures caught by a check go to the large one. Take the prices from the first example, and change how many mistakes the check catches:

```python run
small, large, error = 0.002, 0.020, 0.50   # dollars
wrong = 0.20                               # the small model's mistakes

for caught in (1.0, 0.8, 0.5, 0.0):
    retry = wrong * caught   # sent to the large model
    left = wrong * (1 - caught) + retry * 0.05
    cost = small + retry * large + left * error
    print(f"check catches {caught:4.0%}: {cost:.3f} dollars, {left:.0%} wrong")

print(f"large model alone:  {large + 0.05 * error:.3f} dollars, 5% wrong")
```

With a perfect check, routing costs **0.011**, a quarter of the large model alone. At 80% it is still cheaper, and at 50% it is worse. Then change the 0.05 inside the loop to 0.3, because the hard cases are hard for the large model too. Now even the check that catches 80% costs more than the large model alone. Without a reliable check, such as a test or a schema, routing does not work.

## Common mistakes

- Choosing by the top of a leaderboard. Its tasks are not yours.
- Tuning the prompt for one model and then comparing it with others. Give each a fair try.
- Comparing prices per token only. Models split text into tokens differently, and some think before they answer. Compare the cost of a finished task.
- Using a name that always points to the newest version. Fix the exact version, and test before you change it.

# Objectives

- compute the real cost of a model from its price, its accuracy and the cost of an error
- judge whether a gap between two scores can be trusted
- decide when it pays to send only hard cases to a larger model

# Exercise

Write `best_model(models, error_cost)`. `models` is a list with at least one entry. Each model is a dict with a `name`, a `price` per call and an `accuracy` from 0 to 1. Return the name of the model with the lowest real cost: the price plus the expected cost of errors. If two cost the same, return the first.

```python starter
def best_model(models, error_cost):
    # The price alone is not the real cost
    return min(models, key=lambda model: model["price"])["name"]
```

```python solution
def best_model(models, error_cost):
    def real_cost(model):
        return model["price"] + (1 - model["accuracy"]) * error_cost

    return min(models, key=real_cost)["name"]
```

```python checks
best_model([{"name": "small", "price": 0.002, "accuracy": 0.8}, {"name": "large", "price": 0.02, "accuracy": 0.95}], 0.5)  # => "large"
best_model([{"name": "small", "price": 0.002, "accuracy": 0.8}, {"name": "large", "price": 0.02, "accuracy": 0.95}], 0.01)  # => "small"
best_model([{"name": "large", "price": 0.02, "accuracy": 0.95}, {"name": "small", "price": 0.002, "accuracy": 0.8}], 0)  # => "small"
best_model([{"name": "only", "price": 9, "accuracy": 0}], 9)  # => "only"
best_model([{"name": "b", "price": 1, "accuracy": 1}, {"name": "a", "price": 1, "accuracy": 1}], 5)  # => "b"
```

# Hints

- Write a small function for the real cost of one model first, and test it with the numbers from the lesson.
- The share of wrong answers is `1 - accuracy`. Multiply it by the cost of an error and add the price.
- `min` with `key` returns the whole dict of the cheapest model, and the first one in a tie. Do not sort pairs of cost and name: a tie would then be settled by the alphabet.

# Learn more

- video | [How to Choose the Right LLM for Your Project](https://www.youtube.com/watch?v=n4NokjyAklg&t=919s) | Marina Wyss | From 15:19: a decision matrix. The models named change quickly.
- read | [Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/) | Hamel Husain | How to build the test set you need for a fair comparison.
