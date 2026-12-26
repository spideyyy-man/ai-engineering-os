---
title: Generators for large data
minutes: 7
---

Datasets are often bigger than memory. A **generator** yields one item at a time instead of building a full list:

```python
import json

def read_jsonl(path):
    with open(path) as f:
        for line in f:
            yield json.loads(line)
```

Memory use stays flat however long the file is. The trade-off is that you can only go through it once, and you cannot ask for its length.

## Worked example

Generators can be chained, and each item flows through the whole chain before the next one is read:

```python
def long_enough(rows, minimum):
    for row in rows:
        if len(row["text"]) >= minimum:
            yield row

for row in long_enough(read_jsonl("data.jsonl"), 20):
    print(row["text"])
```

Only one row is in memory at a time, even though the code reads like it works on a full list.

## Common mistakes

- Looping over the same generator twice. The second loop sees nothing and raises no error. Call the function again to get a new one.
- Shuffling. A generator cannot be shuffled as a whole. Shuffle a buffer of items, or shuffle the file first.

# Exercise

Write a generator `batches(items, size)` that yields arrays of up to `size` items. It must read only as much as it needs, so it also works on an endless source.

```js starter
function* batches(items, size) {
  // Loop over items and yield a batch each time it is full
}
```

```js solution
function* batches(items, size) {
  let batch = [];
  for (const item of items) {
    batch.push(item);
    if (batch.length === size) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length) yield batch;
}
```

```js checks
[...batches([1, 2, 3, 4, 5], 2)] // => [[1,2],[3,4],[5]]
[...batches([1, 2, 3, 4], 2)] // => [[1,2],[3,4]]
[...batches([], 3)] // => []
batches((function* () { let n = 0; while (true) yield n++; })(), 3).next().value // => [0,1,2]
```

# Learn more

- video | [Python Tutorial: Generators](https://www.youtube.com/watch?v=bD05uGo_sVI) | Corey Schafer | What a generator is, and why it saves memory.
- read | [Functional programming guide](https://docs.python.org/3/howto/functional.html) | Python documentation | Iterators, generators and the itertools module.
