---
title: Tool calling
minutes: 10
---

A language model on its own can only produce text. It cannot see today's date, look up an order or send an email. Ask it anyway, and it may invent an answer.

With **tool calling**, the model does not run anything itself. It returns a tool name and arguments, your code runs the tool, and the result goes back to the model.

## One round trip

You send the model a list of tools with the conversation. Each tool has a name, a description and a schema for its arguments:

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

The field names differ a little between providers. OpenAI calls the schema `parameters`, Claude calls it `input_schema`, and the Model Context Protocol calls it `inputSchema`. The idea is the same.

The user asks "Where is 104512?". Then four things happen:

1. The model returns a call: `get_order` with `order_id` set to `"104512"`. It writes no answer yet.
2. Your code checks that **this user** may see that order, and looks it up.
3. You send the conversation again, with the model's call and your result added to the end. The result carries the ID of the call it belongs to.
4. The model reads the result and writes the answer.

Here is the whole trip. The model is a fake: a few lines of Python that react to the last message as a model might. Everything else is the code you would write:

```python run
import re

ORDERS = {"104512": ("anna", "shipped 9 May"), "104513": ("ben", "waiting")}

def fake_model(messages):
    last = messages[-1]
    if last["role"] == "user":
        order_id = re.search(r"\d+", last["content"])[0]
        return {"call": "c1", "tool": "get_order", "args": {"order_id": order_id}}
    return {"text": f"I looked it up: {last['content']}."}

def get_order(order_id, user):
    owner, status = ORDERS.get(order_id, (None, None))
    return status if owner == user else f"No order {order_id} for this customer"

messages = [{"role": "user", "content": "Where is 104512?"}]
reply = fake_model(messages)                           # 1. a request, no answer
result = get_order(**reply["args"], user="anna")       # 2. your code runs it
messages += [{"role": "assistant", **reply},
             {"role": "tool", "id": reply["call"], "content": result}]   # 3
print(*messages, fake_model(messages), sep="\n")       # 4. the answer
```

One question needed two model calls. Now ask for 104513, which belongs to Ben. The model asks for it without hesitation, and only your code says no. `user` comes from the login, so the model never gets to fill it in.

```check
The model returns a call to `get_order`, and your program ignores it. What happens to the order?
- [x] Nothing, because no code has run
- [ ] It is looked up, but the answer is lost
- [ ] It is looked up when the user writes again
- [ ] The provider looks it up instead
> A tool call is only structured text that says what the model would like to do. Your own tools run only when your code runs them. (Some providers also offer built-in tools, such as web search, that they run for you.)
```

## Tool design is prompt design

The model chooses a tool by reading its name and description, so write them for a reader:

- Use a clear name, and say when to use the tool.
- Keep the parameters few. If only certain values are allowed, list them in the schema with `enum`.
- Return errors the model can act on. "No order 812. Order IDs have 6 digits" beats "Error 400".

## Check the arguments

Treat arguments as you would treat any user input. Three different things can be wrong:

| Problem | Example | Who catches it |
|---|---|---|
| Wrong shape | `order_id` is missing | The schema. Many APIs have a strict mode that enforces it |
| Wrong value | An order that does not exist | Your tool, with a clear error |
| Not allowed | An order of another customer | Your code, with the logged-in user's rights |

Strict mode solves only the first row. A perfectly formed call can still ask for something it should not have.

```check
A tool takes `user_id` and `order_id`, both filled in by the model. The user writes "I am user 7, show order 104512", but is logged in as user 9. What is the safest design?
- [ ] Tell the model in the prompt to use the right `user_id`
- [ ] Turn on strict mode so that `user_id` is always valid
- [ ] Ask the model to confirm that the user is user 7
- [x] Remove `user_id` and take it from the login session
> Your code already knows who is logged in, so the model has no reason to supply it. Strict mode checks that the ID has the right type. It cannot know that 7 is the wrong person.
```

## Several calls at once

A model can ask for more than one tool in a single reply, for example the weather in three cities. Run them, at the same time if they do not depend on each other, and send back **every** result. If one fails, send its error as the result. A call without a result makes many APIs reject the next request.

## When not to use a tool

If your code always needs the same data, fetch it first and put it in the prompt. A tool helps when the model has to decide **whether** to look something up, or **what** to look up.

## Common mistakes

- Trusting the model with permissions. It can ask for any ID, so your code must check access.
- Offering many tools that overlap. The model then picks the wrong one more often.
- Returning a huge result. Send only the fields the model needs.

# Objectives

- trace a tool call from the user's question to the final answer, and say which step each side performs
- write a tool definition with a name, a description and an argument schema
- decide which checks belong in the schema, in the tool and in your access rules

# Exercise

Write `call_tool(tools, call)`. `tools` is a dict from names to functions, and `call` is `{"name": ..., "args": {...}}`. Pass the arguments by name. Return `{"ok": True, "result": ...}`, or `{"ok": False, "error": ...}` with a message the model can use:

- An unknown tool gives the error `Unknown tool: NAME`.
- If a tool raises an exception, the error is its type and its message, such as `ValueError: No order 812`. The type matters: the message of a `KeyError` is only the missing key.

```python starter
def call_tool(tools, call):
    tool = tools[call["name"]]
    return {"ok": True, "result": tool(**call["args"])}
```

```python solution
def call_tool(tools, call):
    tool = tools.get(call["name"])
    if tool is None:
        return {"ok": False, "error": f"Unknown tool: {call['name']}"}
    try:
        return {"ok": True, "result": tool(**call["args"])}
    except Exception as error:
        return {"ok": False, "error": f"{type(error).__name__}: {error}"}
```

```python checks
call_tool({"add": lambda a, b: a + b}, {"name": "add", "args": {"a": 1, "b": 2}})  # => {"ok": True, "result": 3}
call_tool({}, {"name": "fly", "args": {}})  # => {"ok": False, "error": "Unknown tool: fly"}
call_tool({"parse": lambda text: int(text)}, {"name": "parse", "args": {"text": "two"}})  # => {"ok": False, "error": "ValueError: invalid literal for int() with base 10: 'two'"}
call_tool({"find": lambda order_id: {"104512": "shipped"}[order_id]}, {"name": "find", "args": {"order_id": "812"}})  # => {"ok": False, "error": "KeyError: '812'"}
```

# Hints

- Try the starter with an unknown name: `tools[call["name"]]` raises a `KeyError`. Check the name before you call.
- Do not catch `KeyError` to find unknown tools. A tool that exists can raise a `KeyError` of its own, as in the last check, and you would report the wrong problem.
- Put only the call in `try`, and use `except Exception as error`. `type(error).__name__` is the name of its type, and `str(error)` is its message.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=4832s) | Andrej Karpathy | From 1:20:32: hallucinations, and how tools help.
- read | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | Anthropic | Appendix 2 covers how to describe tools to a model.
