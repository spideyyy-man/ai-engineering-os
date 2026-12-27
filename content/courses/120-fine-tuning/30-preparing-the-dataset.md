---
title: Preparing the dataset
minutes: 12
keywords: training data JSONL evaluation split leakage deduplication
---

Two teams fine-tune the same model with the same settings. One gets a clear gain, and the other gets a model that is worse than before. The difference is nearly always the data. A fine-tuned model copies its examples, including the mistakes, the odd phrases and the gaps.

Quality beats quantity. A few hundred careful examples often do more than thousands of noisy ones.

- Use the exact format the model will see in production, including the system prompt.
- Remove duplicates and contradictory answers.
- Cover the hard cases, including when to refuse or to ask back.
- Hold out an evaluation set **before** you start, with no overlap.

## Worked example

A training example for a support model, as one line of a JSONL file, shown here over several lines:

```json
{
  "messages": [
    { "role": "user", "content": "Where is order 104512? <order>shipped 3 May</order>" },
    { "role": "assistant", "content": "It left our warehouse on 3 May. Most orders arrive within 5 days." }
  ]
}
```

The model learns everything in the answer, including tone and length. If half of your answers start with "Great question!", so will about half of the model's.

Note where the date comes from: it is in the input. If the answer contained a date that the input does not give, you would teach the model to invent dates.

```check
You have 300 examples of refund requests. In 290 of them the refund is granted. In real life, 40% should be refused. What will the tuned model most likely do?
- [ ] Refuse about 40%, because it knows the usual rules
- [ ] Refuse almost everything, because refusals stand out
- [x] Grant too many refunds, because it rarely saw a refusal
- [ ] Decide at random, because the examples contradict each other
> The model picks up how often each outcome appears as well as how it is written. Add real refusals, with the reasons for them, until the mix is close to what the model will meet.
```

## Splitting without leaks

The evaluation set must answer one question: how does the model do on something **new**? Removing exact copies is not enough. Look for what several examples share:

| Data | Split by |
|---|---|
| Several tickets from each customer | customer |
| Questions about the same document | document |
| The same question in other words | group of similar questions |
| Data collected over time | date: train on older, test on newer |

How much can a leak flatter you? In this simulation the labels are pure chance, but all 5 tickets of a customer share one label. The "model" looks up the most similar training ticket and copies its label:

```python run
import numpy as np

rng = np.random.default_rng(0)
customer = np.repeat(np.arange(200), 5)           # 5 tickets each
style = rng.normal(size=(200, 8))[customer]       # how a customer writes
tickets = style + 0.3 * rng.normal(size=(1000, 8))
label = rng.integers(0, 2, 200)[customer]         # pure chance

def score(test):
    train = ~test
    distance = ((tickets[test, None] - tickets[None, train]) ** 2).sum(axis=2)
    copied = label[train][distance.argmin(axis=1)]
    return (copied == label[test]).mean()

print("tickets shuffled: ", score(rng.random(1000) < 0.2))
print("whole customers:  ", score(customer < 40))
```

There is nothing to learn here, so an honest score is about 50%. The shuffled split reports about 95%, because the model recognises the customer. Change the 0.3 to 3, so that a customer's tickets look less alike, and the leak shrinks to a few points.

```check
You have 1,000 tickets, 5 from each of 200 customers. The bot will mostly serve new customers. How do you split?
- [ ] Shuffle all tickets and hold out 200 of them
- [ ] Hold out one ticket from each customer
- [ ] Use all 1,000 for both, since there are few
- [x] Hold out all tickets of 40 customers
> New customers are the real situation, so the test needs customers the model has never seen. If tickets are shuffled, or one is taken from each customer, the model has read other tickets by the same people, and the score looks better than it should.
```

## A review before training

First let a script find the obvious faults. This one makes four example lines first. In practice, loop over `open("train.jsonl")`:

```python run
import json

examples = [("Where is my order?", "Please send me the number."),
            ("Can I get a refund?", " "),
            ("where is my order? ", "Great question! It is on its way."),
            ("Thanks!", None)]
lines = []
for question, answer in examples:
    messages = [{"role": "user", "content": question}]
    if answer is not None:
        messages.append({"role": "assistant", "content": answer})
    lines.append(json.dumps({"messages": messages}))

seen = set()
for number, line in enumerate(lines, start=1):
    messages = json.loads(line)["messages"]
    question, last = messages[0]["content"], messages[-1]
    if last["role"] != "assistant" or not last["content"].strip():
        print(number, "no answer")
    if question.strip().lower() in seen:
        print(number, "question appears twice")
    seen.add(question.strip().lower())
```

Example 3 has a second fault that this script misses: it claims something the input does not say. Add a rule that finds answers starting with "Great question!".

Then read 50 random examples yourself. For each one, ask whether you would be happy if the model wrote exactly this. If you find 5 bad ones among the 50, about one in ten is bad, so clean the whole set before you train.

## Is it better than before?

Always compare against the base model with a good prompt, on the same evaluation set. If fine-tuning does not beat that, you have saved yourself a model to maintain. If it does, also test a few ordinary tasks, because a model can get better at yours and worse at the rest.

## Common mistakes

- Near-duplicates between training and evaluation. The score looks great and means little.
- Generating all the data with one model and never checking it. You train on its mistakes too.
- Leaving personal data in. A model can repeat what it was trained on.
- Training for too long. When the loss on held-out examples starts to rise, the model has begun to learn your examples by heart.

## What the research shows

Zhou et al. (2023) fine-tuned a 65-billion-parameter model on only **1,000 carefully chosen** examples. In a study with human judges, its answers were as good as or better than GPT-4's in 43% of cases. Careful selection can matter more than quantity.

# Objectives

- write a training example in the chat format that does not teach the model to invent facts
- split a dataset so that the evaluation measures new cases
- review a dataset with a script and a sample, and decide whether it is ready

# Exercise

Write `clean_split(train, evaluation)`. Both are lists of strings. Return `train` without duplicates and without any text that is also in `evaluation`. When you compare, ignore capital letters and spaces at both ends. Keep the first copy of a duplicate, exactly as it was, and keep the order.

```python starter
def clean_split(train, evaluation):
    return train
```

```python solution
def clean_split(train, evaluation):
    def key(text):
        return text.strip().lower()

    seen = {key(text) for text in evaluation}
    kept = []
    for text in train:
        if key(text) not in seen:
            seen.add(key(text))
            kept.append(text)
    return kept
```

```python checks
clean_split([" Hi", "hi ", "Bye"], [])  # => [" Hi", "Bye"]
clean_split(["Refund me", "Track order"], ["refund me "])  # => ["Track order"]
clean_split(["d", "b", "c", "a", "B"], ["C"])  # => ["d", "b", "a"]
clean_split([], ["x"])  # => []
```

# Hints

- Decide first when two texts count as the same, and write a small function that turns a text into its key for comparison.
- `set(train)` removes exact copies only, and it loses the order. Use a set to remember keys, and a list for the result.
- Start the set with the keys of `evaluation`, as if you had seen those texts already. Then go through `train`: skip a text if its key is in the set, otherwise add the key and keep the original text.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=3666s) | Andrej Karpathy | From 1:01:06: what conversation training data looks like.
- read | [LIMA: Less Is More for Alignment](https://arxiv.org/abs/2305.11206) | Zhou et al., 2023 | What 1,000 careful examples can do.
