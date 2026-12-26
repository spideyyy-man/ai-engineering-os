---
title: Tool calling
minutes: 9
---

With **tool calling**, the model does not run anything itself. It returns a tool name and arguments, your code runs the tool, and the result goes back to the model.

Tool design is prompt design. Use a clear name, say when to use the tool, keep the parameters few, and return errors the model can act on: "No order 812. Order IDs have 6 digits" beats "Error 400".

Check the arguments as you would check any user input.

## Worked example

A tool definition for looking up an order:

```json
{
  "name": "get_order",
  "description": "Look up one order by ID. Use it when the user asks about a specific order.",
  "parameters": {
    "type": "object",
    "properties": {
      "order_id": { "type": "string", "description": "6 digits, for example 104512" }
    },
    "required": ["order_id"]
  }
}
```

The user asks "Where is 104512?". The model returns `get_order` with `order_id` set to `"104512"`. Your code checks that **this user** may see that order, looks it up and sends the result back. Then the model writes the answer.

## Common mistakes

- Trusting the model with permissions. It can ask for any ID, so your code must check access.
- Offering many tools that overlap. The model then picks the wrong one more often.
- Returning a huge result. Send only the fields the model needs.

# Exercise

Write `callTool(tools, call)`. `tools` maps names to functions and `call` is `{ name, args }`. Return `{ ok: true, result }`, or `{ ok: false, error }` with a message the model can use. An unknown tool gives the error `Unknown tool: NAME`. A tool that throws gives its own message.

```js starter
function callTool(tools, call) {
  return { ok: true, result: tools[call.name](call.args) };
}
```

```js solution
function callTool(tools, call) {
  if (!Object.hasOwn(tools, call.name)) return { ok: false, error: "Unknown tool: " + call.name };
  try {
    return { ok: true, result: tools[call.name](call.args) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
```

```js checks
callTool({ add: ({ a, b }) => a + b }, { name: "add", args: { a: 1, b: 2 } }) // => {"ok":true,"result":3}
callTool({}, { name: "fly", args: {} }) // => {"ok":false,"error":"Unknown tool: fly"}
callTool({}, { name: "toString", args: {} }) // => {"ok":false,"error":"Unknown tool: toString"}
callTool({ find: () => { throw new Error("No order 812"); } }, { name: "find", args: {} }) // => {"ok":false,"error":"No order 812"}
```

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=4832s) | Andrej Karpathy | From 1:20:32: hallucinations, and how tools help.
- read | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | Anthropic | Appendix 2 covers how to describe tools to a model.
