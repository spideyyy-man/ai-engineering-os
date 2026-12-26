---
title: Structured output
minutes: 8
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

In Python, one class can describe the data and check it:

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

Write `parseOrder(reply)`. `reply` is a string that should hold a JSON object with `id` (a whole number above 0) and `status` (`"shipped"`, `"pending"` or `"unknown"`). Return `{ id, status }` if both are valid, and leave out any other fields. Return `null` for everything else, including text that is not JSON. Do not convert types: an `id` of `"7"` is not valid.

```js starter
function parseOrder(reply) {
  return JSON.parse(reply);
}
```

```js solution
function parseOrder(reply) {
  let data;
  try {
    data = JSON.parse(reply);
  } catch {
    return null;
  }
  const { id, status } = data ?? {};
  if (!Number.isInteger(id) || id <= 0) return null;
  if (!["shipped", "pending", "unknown"].includes(status)) return null;
  return { id, status };
}
```

```js checks
parseOrder('{"id": 7, "status": "shipped"}') // => {"id":7,"status":"shipped"}
parseOrder("Sure! Here is the order.") // => null
parseOrder('{"id": "7", "status": "shipped"}') // => null
parseOrder('{"id": 7, "status": "lost"}') // => null
parseOrder("null") // => null
parseOrder('{"id": 7, "status": "pending", "note": "hi"}') // => {"id":7,"status":"pending"}
parseOrder('{"id": 0, "status": "shipped"}') // => null
parseOrder('{"id": 7, "status": "pending", "note": "hi"}') // => {"id":7,"status":"pending"}
parseOrder('{"id": 0, "status": "shipped"}') // => null
```

# Hints

- `JSON.parse` throws on text that is not JSON. Catch that and return `null`.
- `"null"` is valid JSON, and reading a field of `null` crashes. `data ?? {}` gives you a safe object to read from.
- `Number.isInteger` rejects both `"7"` and `7.5`, and an array with `includes` checks the status. Build a new object for the result.

# Learn more

- video | [Pydantic is STILL all you need](https://www.youtube.com/watch?v=pZ4DIH2BVqg) | Jason Liu, AI Engineer | A talk on typed, validated model output.
- read | [Creating your first schema](https://json-schema.org/learn/getting-started-step-by-step) | JSON Schema | Types, required fields and nested objects.
- read | [Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) | OpenAI documentation | How one provider enforces a schema, and what you still have to handle.
- read | [Let Me Speak Freely?](https://arxiv.org/abs/2408.02442) | Tam et al., 2024 | What strict formats do to reasoning.
- read | [Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) | OpenAI documentation | How one provider enforces a schema, and what you still have to handle.
- read | [Let Me Speak Freely?](https://arxiv.org/abs/2408.02442) | Tam et al., 2024 | What strict formats do to reasoning.
