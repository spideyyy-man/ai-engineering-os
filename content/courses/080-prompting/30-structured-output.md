---
title: Structured output
minutes: 9
keywords: JSON schema structured outputs Pydantic validation parsing
---

Your code calls a model and expects JSON. In testing it works. In production, one reply starts with "Sure! Here is the order:", one stops in the middle, and one is perfect JSON with a date that does not exist. The first two crash your program. The third is worse, because nothing crashes.

When code reads the answer, ask for JSON that follows a **schema**: a description of the fields, their types and their allowed values. Then **validate** the reply like any outside input.

## Three ways to ask for JSON

| Method | What you can rely on |
|---|---|
| Ask for JSON in the prompt | Nothing. It usually works, and sometimes there is text around it |
| JSON mode | A complete reply can be parsed, but fields may be missing |
| Structured outputs with a schema | A complete reply has the right fields and types |

Use the last one if your provider or your model server offers it. It works by blocking every token that would break the schema while the model writes.

Suppose the reply so far is `{"status": "` and the model gives five possible next pieces these probabilities. The schema allows only three of them:

```python run
import numpy as np

pieces = ["shipped", "sent", "pending", "on its way", "unknown"]
probs = np.array([0.25, 0.40, 0.15, 0.15, 0.05])
allowed = np.array([1, 0, 1, 0, 1])

blocked = probs * allowed
blocked = blocked / blocked.sum()

print("without the schema:", pieces[probs.argmax()])
print("with the schema:   ", pieces[blocked.argmax()])
probs, allowed, blocked
```

The format is now safe. The meaning is not checked at all: if the order was cancelled, the model still has to pick one of the three.

Note the word "complete". If the model reaches its output limit, the JSON is cut off. If it refuses the request, you get a refusal instead of your fields. And no schema can promise that the values are true.

```check
You use structured outputs with a schema. One reply ends with `{"id": 812, "status": "ship`. What is the most likely cause?
- [x] The reply reached the output token limit
- [ ] The temperature is too high for JSON
- [ ] The schema does not allow the word "shipped"
- [ ] The model does not know the status of the order
> The format is only guaranteed for a reply that is finished. Check why the reply stopped before you parse it, and raise the limit or ask for less. If the model did not know the status, it would still have written a complete value.
```

## Describe, then validate

With the library Pydantic, one class can describe the data and check it. It is not available on this page, so run this on your own computer:

```python
from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class Order(BaseModel):
    id: int = Field(gt=0)
    status: Literal["shipped", "pending", "unknown"]
    delivery: date | None  # None if the text does not say

try:
    order = Order.model_validate_json(reply)
except ValidationError as error:
    ...  # retry once with the error message, then fail clearly
```

Two details do a lot of work here. `"unknown"` and `None` give the model an honest way out. Without them, it has to invent something for every missing field. And `date` is stricter than `str`, so more mistakes are caught for free.

## Worked example

You extract orders, and the model replies:

```json
{ "id": 812, "status": "shipped", "delivery": "31/02/2027" }
```

It is valid JSON. A schema that only says `delivery` is a string accepts it too. The value is still impossible: February has no 31st day. Three layers catch different problems:

| Layer | Catches | Here |
|---|---|---|
| Parsing | broken JSON | passes |
| Schema | missing fields, wrong types, values off the list | passes with `str`, fails with `date` |
| Your own rules | impossible or unknown things | order 812 may not exist |

Here are the three layers for the date, one after the other:

```python run
import json
from datetime import date

KNOWN_ORDERS = {810, 812}
reply = '{"id": 812, "status": "shipped", "delivery": "31/02/2027"}'

try:
    order = json.loads(reply)                         # parsing
    day = date.fromisoformat(order["delivery"])       # type
    if order["id"] not in KNOWN_ORDERS:               # your own rule
        raise ValueError("no such order")
    print("accepted:", order["id"], day)
except (ValueError, KeyError) as error:
    print("rejected:", error)
```

**Try it:** write the date as `2027-02-31`, then as `2027-02-28`. Next, change the id to 811. Last, delete the closing `}`. Each time, read which layer complains.

Only your database knows whether order 812 exists. That check always stays with you.

```check
Validation fails because `status` is "sent". What is the best single retry?
- [ ] The same request again, at a higher temperature
- [x] The same request, plus the bad reply and the error message
- [ ] Only the error message, to save tokens
- [ ] No retry; replace "sent" with "shipped" in code for every reply
> The error tells the model what was wrong, and it still needs the original text to correct it. A silent replacement may be right for this word, but it hides that the prompt is unclear. If the same error keeps coming back, name the allowed values in the prompt.
```

## Common mistakes

- Retrying for ever. Try once more with the error message, then fail in a way the user can understand.
- Asking for a deeply nested structure. Flat fields with clear names are easier for the model and for you.
- Letting a library convert types without noticing. Pydantic turns the text `"812"` into the number 812 unless you switch on strict mode. Decide whether you want that.
- Using JSON when a person reads the answer. Plain text is better there.

## What the research shows

Tam et al. (2024) compared free text with strict formats. Strict formats **lowered** results on reasoning tasks and often helped on classification. Others have questioned how large the effect is, so measure it on your task. If quality drops, put a `reasoning` field first, or let the model answer freely and turn that answer into JSON in a second call.

# Objectives

- say which of parsing, schema and your own rules catches a given bad reply
- write a schema that lets the model admit a missing value
- handle a cut-off, refused or invalid reply without a crash or an endless loop

# Exercise

Write `parse_order(reply)`. `reply` is a string that should hold a JSON object with `id` (an integer above 0) and `status` (`"shipped"`, `"pending"` or `"unknown"`). Return a dict with only `id` and `status` if both are valid, and leave out any other fields. Return `None` for everything else, including text that is not JSON and JSON that is not an object. Do not convert types: an `id` of `"7"`, `7.5` or `true` is not valid.

```python starter
import json

def parse_order(reply):
    # Trusts the reply completely
    return json.loads(reply)
```

```python solution
import json

STATUSES = ("shipped", "pending", "unknown")

def parse_order(reply):
    try:
        data = json.loads(reply)
    except ValueError:
        return None
    if not isinstance(data, dict):
        return None
    order_id, status = data.get("id"), data.get("status")
    # bool is a kind of int in Python, so isinstance would accept true
    if type(order_id) is not int or order_id <= 0:
        return None
    if status not in STATUSES:
        return None
    return {"id": order_id, "status": status}
```

```python checks
parse_order('{"id": 7, "status": "shipped"}')  # => {"id": 7, "status": "shipped"}
parse_order('{"id": 7, "status": "pending", "note": "hi"}')  # => {"id": 7, "status": "pending"}
parse_order("Sure! Here is the order.")  # => None
parse_order('{"id": 812, "status": "ship')  # => None
parse_order('{"id": "7", "status": "shipped"}')  # => None
parse_order('{"id": true, "status": "shipped"}')  # => None
parse_order('{"id": 0, "status": "shipped"}')  # => None
parse_order('{"id": 7, "status": "lost"}')  # => None
parse_order('{"id": 7}')  # => None
parse_order("null")  # => None
```

# Hints

- `json.loads` raises a `json.JSONDecodeError` for text that is not JSON, and that is a kind of `ValueError`. Catch it and return `None`.
- `"null"` is valid JSON and becomes `None`, which has no fields. Check `isinstance(data, dict)` first, then read the fields with `data.get(...)`, which gives `None` for a missing one.
- `isinstance(True, int)` is true in Python, so compare the type itself: `type(order_id) is int`. Check the status with `in`, and build a new dict for the result.

# Learn more

- video | [Pydantic is STILL all you need](https://www.youtube.com/watch?v=pZ4DIH2BVqg) | Jason Liu, AI Engineer | A talk on typed, validated model output.
- read | [Creating your first schema](https://json-schema.org/learn/getting-started-step-by-step) | JSON Schema | Types, required fields and nested objects.
- read | [Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) | OpenAI documentation | How one provider enforces a schema, and what you still have to handle.
- read | [Let Me Speak Freely?](https://arxiv.org/abs/2408.02442) | Tam et al., 2024 | What strict formats do to reasoning.
