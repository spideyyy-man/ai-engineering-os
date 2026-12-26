---
title: Structured output
minutes: 9
---

When code reads the answer, ask for JSON that follows a schema, and use the provider's structured-output feature if there is one.

Valid JSON can still hold wrong values, so **validate** it like any outside input:

```python
try:
    order = Order.model_validate_json(reply)
except ValidationError as error:
    ...  # retry once with the error message, then fail clearly
```

Allow "unknown" in the schema. Without it, the model has to invent something for every missing field.

## Worked example

You extract orders, and the model replies:

```json
{ "id": 812, "status": "shipped", "date": "31/02/2027" }
```

It is valid JSON and it matches a schema that only says `date` is a string. The value is still impossible: February has no 31st day. Three layers catch different problems:

- **Parsing** catches broken JSON.
- **The schema** catches missing fields and wrong types.
- **Your own rules** catch impossible values, such as a bad date or an order that does not exist.

## Common mistakes

- Retrying for ever. Try once more with the error message, then fail in a way the user can understand.
- Asking for a deeply nested structure. Flat fields with clear names are easier for the model and for you.

# Exercise

Write `parseOrder(reply)`. The model should return JSON with `id` (a whole number above 0) and `status` (`"shipped"`, `"pending"` or `"unknown"`). Return `{ id, status }` if the reply is valid, or `null` for anything else.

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
```

# Learn more

- video | [Pydantic is STILL all you need](https://www.youtube.com/watch?v=pZ4DIH2BVqg) | Jason Liu, AI Engineer | A talk on typed, validated model output.
- read | [Creating your first schema](https://json-schema.org/learn/getting-started-step-by-step) | JSON Schema | Types, required fields and nested objects.
