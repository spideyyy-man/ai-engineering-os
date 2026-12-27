---
title: Generators for large data
minutes: 10
keywords: yield iterator streaming jsonl lazy memory batches dataset
---

Your training data is a 200 GB file and your computer has 16 GB of memory. `rows = f.readlines()` will crash. You do not need all rows at once, though. You need one batch, then the next.

## Yield one item at a time

A **generator** is a function that hands out values one by one with `yield`:

```python run
import json

def read_jsonl(path):
    with open(path) as f:
        for line in f:
            yield json.loads(line)

with open("data.jsonl", "w") as f:   # a tiny file to read
    for text in ["Hi", "The tide rises", "Low tide at noon"]:
        f.write(json.dumps({"text": text}) + "\n")

for row in read_jsonl("data.jsonl"):
    print(row)
```

JSONL is a common format for datasets: one JSON object on each line.

`yield` works like a `return` that pauses. The function gives out one row and stops. When the loop asks for the next row, it continues where it stopped, with its variables intact. So memory use stays flat however long the file is.

Calling the function does not run it yet. Watch when each line is printed:

```python run
def numbers():
    print("  start")
    yield 1
    print("  go on")
    yield 2

g = numbers()
print("nothing has run so far")
print(next(g))
print(next(g))
```

**Try it:** add a third `print(next(g))` at the end. The generator has nothing left, so Python raises `StopIteration`. A `for` loop catches this for you and ends. Then press **Undo my changes**.

```check
rows = read_jsonl("missing.jsonl") names a file that does not exist. When do you get the error?
- [ ] At once, when read_jsonl is called
- [x] When the first row is asked for
- [ ] When the last row has been read
- [ ] Never, because a generator skips missing data
> Calling a generator function runs none of its code. The open() line runs at the first next() or at the start of the loop, which can be far from the line with the mistake.
```

## Worked example: a chain

Generators can feed each other. Each item goes through the whole chain before the next one is read:

```python run
def read(texts):
    for text in texts:
        print("read ", text)
        yield text

def long_enough(texts, minimum):
    for text in texts:
        if len(text) >= minimum:
            yield text

texts = ["Hi", "The tide rises", "Ok", "Low tide at noon"]
for text in long_enough(read(texts), 10):
    print("  use", text)
```

The two kinds of lines are mixed: read one, use it, read the next. Only one row is in memory at a time.

**Try it:** wrap the inner call in a list, `list(read(texts))`. Now everything is read before anything is used. With 200 GB, that is the crash from the start of this lesson.

For short steps there is a shorter form: round brackets make a generator, and square brackets build a full list. Compare their sizes:

```python run
import sys

full = [n * n for n in range(100_000)]
lazy = (n * n for n in range(100_000))

print("list     ", sys.getsizeof(full), "bytes")
print("generator", sys.getsizeof(lazy), "bytes")
print("same sum:", sum(full) == sum(lazy))
print("second time:", sum(full), "and", sum(lazy))
```

The generator stays the same size for any `range`. The last line shows its price: after one pass it is empty.

## List or generator?

| You need to… | List | Generator |
|---|---|---|
| read data larger than memory | no | yes |
| go through it many times | yes | only by making a new one |
| know its length, or jump to item 500 | yes | no |
| shuffle it | yes | only part by part |

If the data fits in memory, a list is simpler. Use a generator when size forces you to, or when the source has no end, such as a stream of messages.

```check
You write: rows = read_jsonl("data.jsonl"), then n = sum(1 for _ in rows), then you train with "for row in rows". What happens?
- [ ] Training runs normally on n rows
- [ ] Python raises an error at the second loop
- [ ] Training starts, but skips the first row
- [x] Training finishes at once, without seeing a row
> Counting used the generator up. The second loop finds nothing left and ends without an error. Call read_jsonl again to get a fresh one.
```

## Common mistakes

- **Reusing a generator for the second epoch.** An epoch is one pass over the data. Make a new generator for each one.
- **Forgetting to shuffle.** If the file is sorted by topic, each batch holds one topic only. Shuffle the file first, or fill a buffer of, say, 10,000 rows and draw from it at random.
- **Losing the last batch.** The number of rows is rarely a multiple of the batch size. Decide whether to keep the short batch or drop it.

# Objectives

- write a generator that reads a large file in constant memory
- predict when the code inside a generator runs
- choose between a list and a generator for a given task

# Exercise

Write a generator `batches(items, size)` that yields lists of up to `size` items, in order. If items are left at the end, yield them as a shorter batch. Never yield an empty batch. `items` can be any iterable, including another generator, so do not use `len` or slices. Read only the items a batch needs, so that it also works on an endless source.

Python 3.12 and later have this built in, as `itertools.batched`, which yields tuples. Write your own here to see how it works.

```python starter
def batches(items, size):
    batch = []
    # Fill the batch, and yield it each time it is full
    yield batch
```

```python solution
def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch
```

```python checks
list(batches([1, 2, 3, 4, 5], 2))  # => [[1, 2], [3, 4], [5]]
list(batches([1, 2, 3, 4], 2))  # => [[1, 2], [3, 4]]
list(batches([], 3))  # => []
list(batches((n * n for n in range(4)), 3))  # => [[0, 1, 4], [9]]
(lambda source: (next(batches(source, 2)), next(source)))(iter([1, 2, 3, 4]))  # => ([1, 2], 3)
```

# Hints

- Keep one list for the batch you are filling, and go through `items` with `for item in items`.
- After you add an item, check whether the batch is full. If it is, yield it and start a new list. Do not use `batch.clear()`: it would also empty the batch you have just handed out.
- When the loop ends, a batch may be half full. Yield it only if it has items in it. The last check takes one batch, then looks at which item comes next in the source.

# Learn more

- video | [Python Tutorial: Generators](https://www.youtube.com/watch?v=bD05uGo_sVI) | Corey Schafer | What a generator is, and why it saves memory.
- read | [Functional programming guide](https://docs.python.org/3/howto/functional.html) | Python documentation | Iterators, generators and the itertools module.
