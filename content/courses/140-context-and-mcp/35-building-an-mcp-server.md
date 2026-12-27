---
title: Building an MCP server
minutes: 14
keywords: MCP Python SDK MCPServer FastMCP input schema ToolError Inspector OAuth authorization
---

A function that works in your tests can still fail as a tool. The model sends `"order 104512"` where you expected `"104512"`, gets a Python traceback back, and gives up. The person who calls your function cannot read your code. All it sees is a name, a description, a schema and your error messages.

This lesson builds a server with one tool, so that each of those four parts is good enough to work with. It uses version 2 of the official Python SDK.

## One tool, one file

Install the SDK with `pip install "mcp[cli]>=2,<3"`. Then save this as `server.py`:

```python
from typing import Annotated

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from pydantic import Field

mcp = MCPServer("Orders")
ORDERS = {"104512": "shipped on 9 May", "104513": "waiting for payment"}

@mcp.tool()
def get_order_status(
    order_id: Annotated[str, Field(description="Six digits, for example 104512", pattern=r"^\d{6}$")],
) -> str:
    """Look up the status of one order. Use it when the user gives an order number."""
    if order_id not in ORDERS:
        raise ToolError(f"No order {order_id}. Ask the user to check the number.")
    return f"Order {order_id}: {ORDERS[order_id]}"

if __name__ == "__main__":
    mcp.run()
```

`mcp.run()` uses **stdio** by default: the host starts your file as a program, writes requests to its standard input and reads replies from its standard output. If you start it yourself, it prints nothing and waits.

> [!WARNING]
> With stdio, standard output belongs to the protocol. A stray `print()` can end up between the messages and break the connection. Use the `logging` module, which writes to standard error.

Many tutorials import `FastMCP` from `mcp.server.fastmcp`. That was version 1. In version 2 the class is called `MCPServer`, and the old import fails.

## The input schema

You did not write a schema, but the client receives one. The SDK builds it from your function: its name, its docstring, and the type and `Field` of each parameter. A parameter without a default value is `required`.

There is no magic in it. This is a small version, with a plain dict in place of `Field`:

```python run
import inspect, json
from typing import Annotated, get_type_hints

def get_order_status(
    order_id: Annotated[str, {"description": "Six digits", "pattern": r"^\d{6}$"}],
    verbose: bool = False,
) -> str:
    """Look up one order. Use it when the user gives an order number."""

def describe(function):
    names = {str: "string", bool: "boolean", int: "integer", float: "number"}
    hints = get_type_hints(function)
    properties, required = {}, []
    for name, p in inspect.signature(function).parameters.items():
        extras = getattr(p.annotation, "__metadata__", ({},))[0]
        properties[name] = {"type": names[hints[name]], **extras}
        if p.default is p.empty:
            required.append(name)
    return {"name": function.__name__, "description": inspect.getdoc(function),
            "inputSchema": {"type": "object", "properties": properties,
                            "required": required}}

print(json.dumps(describe(get_order_status), indent=2))
```

Everything in this output is what the model gets to read, and nothing else. Rename `order_id` to `x` and shorten the docstring to "Orders.". Could you still call this tool correctly? Then give `order_id` a default value and see what changes at the end.

For the tool in `server.py`, the SDK sends this input schema:

```json
{
  "type": "object",
  "properties": {
    "order_id": {
      "description": "Six digits, for example 104512",
      "pattern": "^\\d{6}$",
      "type": "string"
    }
  },
  "required": ["order_id"]
}
```

The schema does two jobs. It tells the model what to send, and the SDK checks every call against it before your function runs. So put a rule in the schema when it can be written there, such as a pattern, a range or a list of allowed values. Rules that need your data, such as "this order exists", stay in the function.

```check
You remove the pattern from the schema and check for six digits inside the function instead. The function still rejects "order 104512". What is lost?
- [ ] The SDK no longer checks that the value is a string
- [ ] The function can no longer return an error the model sees
- [x] The model no longer sees the rule before its first call
- [ ] The parameter becomes optional, because it has no rule
> Both versions stop the bad value. With the pattern in the schema, the model can get it right the first time and save a call. The type and the required list come from the parameter itself, so they stay.
```

## Errors the model can use

You know the difference between a tool error and a protocol error from the last lesson. In the SDK, what you raise decides what the model reads:

| What happens | What the model reads |
|---|---|
| Arguments do not match the schema | The rule that was broken. Your function never runs |
| You raise `ToolError("…")` | Your message |
| Any other exception, such as `KeyError` | Only `Error executing tool get_order_status` |

The last row protects you: details of a crash go to your log, and not to a stranger's chat. It also means that a useful message needs a `ToolError`. Write it as an instruction: what is wrong, and what to do next.

Do not `return "Error: no such order"`. The client then receives a success, with `isError` set to `false`.

```check
Your tool calls a database, and the connection fails with an exception that contains the database address. You did not catch it. What reaches the model?
- [ ] The full exception text, including the address
- [x] A general message that the tool failed
- [ ] Nothing, because the server stops
- [ ] A success with an empty text
> The SDK hides unexpected exceptions and logs them for you. If the model should know that waiting could help, catch the exception and raise a `ToolError` such as "The order database is not available. Try again later."
```

## Test it without a model

A model makes a slow and unpredictable test. The SDK's `Client` can connect to your server object in memory, with no second process and no network. The calls still pass through the schema check:

```python
import pytest
from mcp import Client

from server import mcp

@pytest.fixture
def anyio_backend():
    return "asyncio"

@pytest.mark.anyio
@pytest.mark.parametrize("order_id, failed, words", [
    ("104512", False, "shipped"),
    ("999999", True, "No order 999999"),
    ("12", True, "order_id"),
])
async def test_get_order_status(order_id, failed, words):
    async with Client(mcp) as client:
        result = await client.call_tool("get_order_status", {"order_id": order_id})
        assert result.is_error == failed
        assert words in result.content[0].text
```

Save it as `test_server.py` and run `pytest`. The three cases are the three paths: it works, the data is missing, the arguments are wrong.

To click through the tool by hand, run `mcp dev server.py`. It opens your server in the **MCP Inspector**, a web page that lists and calls tools. The Inspector needs Node.js. Last, connect a real host and ask questions in your own words. Only this shows whether the model picks the tool when it should.

## Remote servers need authorisation

A stdio server runs with the rights of the person who started it, and takes any keys it needs from its environment. A remote server runs over **Streamable HTTP**, with `mcp.run(transport="streamable-http")`. If anyone can reach the address, anyone can call the tool.

Authorisation is optional in the MCP specification. For HTTP, it describes one based on OAuth 2.1:

1. The client calls your server without a token. The server replies `401` and says where its metadata is.
2. The metadata names the **authorization server**, the service where the user signs in.
3. The user signs in and agrees. The client gets an access token.
4. The client sends the token with every request, and your server checks it every time.

You normally use an existing sign-in service for steps 2 and 3. Your part is step 4. In the SDK you pass `MCPServer` a `token_verifier`, which is your code that checks a token, and `AuthSettings` with your server's address and the required **scopes**. A scope is a named permission, such as `orders:read`.

Check four things: the token is genuine, it has not expired, it was issued for your server, and it has the scopes. The first three failures get `401`, a missing scope gets `403`. For the third check, either set `validate_token_resource=True` in `AuthSettings` or check it in your verifier. In version 2 it is off unless you ask for it.

A valid token says who is calling. Your tool must still check that this user may see order 104512.

## Common mistakes

- A description that says what the code does ("Queries table orders") and not when to use the tool.
- Returning a whole database row. Return what the task needs, because every field takes space in the context.
- Testing only the call that works.
- Putting a remote server online "just for a test" without authorisation.

# Objectives

- build an MCP server with one tool in Python
- decide which rules belong in the input schema and which in the function
- write errors that tell the model what to do next
- test a tool in memory, for good and bad calls
- name the checks a remote server makes on an access token

# Exercise

Write the check that runs before a tool. `check_arguments(schema, args)` returns a list of messages, which is empty if the call is fine. `args` is a dict.

`schema` is a dict with `properties` and `required`, as in the lesson. Each property has a `type` (`"string"` or `"number"`) and may have a `pattern`, which is used only with strings. A number is an `int` or a `float`. `True` and `False` are not numbers.

Go through `properties` in order. For each one, add at most one message:

- It is not in `args`: `"NAME is required"` if it is in `required`, otherwise nothing.
- The type is wrong: `"NAME must be a TYPE"`.
- The pattern is not found anywhere in the text: `"NAME must match PATTERN"`. A pattern that must cover the whole text says so itself, with `^` and `$`.

After that, add `"NAME is not a parameter"` for each name in `args` that the schema does not have, in the order of `args`. (The last rule is stricter than what the SDK does by default.)

```python starter
import re

TYPES = {"string": str, "number": (int, float)}


def check_arguments(schema, args):
    messages = []
    for name, rule in schema["properties"].items():
        # add at most one message for this parameter
        ...
    # then look for names that are not in the schema
    return messages
```

```python solution
import re

TYPES = {"string": str, "number": (int, float)}


def has_type(value, kind):
    # bool is a subclass of int, so isinstance alone would accept True as a number
    return isinstance(value, TYPES[kind]) and not isinstance(value, bool)


def check_arguments(schema, args):
    messages = []
    for name, rule in schema["properties"].items():
        if name not in args:
            if name in schema["required"]:
                messages.append(f"{name} is required")
        elif not has_type(args[name], rule["type"]):
            messages.append(f"{name} must be a {rule['type']}")
        elif "pattern" in rule and not re.search(rule["pattern"], args[name]):
            messages.append(f"{name} must match {rule['pattern']}")
    messages += [f"{name} is not a parameter" for name in args if name not in schema["properties"]]
    return messages
```

```python checks
check_arguments({"properties": {"order_id": {"type": "string", "pattern": "^[0-9]{6}$"}}, "required": ["order_id"]}, {"order_id": "104512"})  # => []
check_arguments({"properties": {"order_id": {"type": "string", "pattern": "^[0-9]{6}$"}}, "required": ["order_id"]}, {"order_id": "order 104512"})  # => ["order_id must match ^[0-9]{6}$"]
check_arguments({"properties": {"order_id": {"type": "string", "pattern": "^[0-9]{6}$"}}, "required": ["order_id"]}, {"order_id": 104512})  # => ["order_id must be a string"]
check_arguments({"properties": {"room": {"type": "string", "pattern": "[0-9]$"}}, "required": []}, {"room": "Room 5"})  # => []
check_arguments({"properties": {"query": {"type": "string"}, "limit": {"type": "number"}}, "required": ["query"]}, {"max": 5})  # => ["query is required", "max is not a parameter"]
check_arguments({"properties": {"query": {"type": "string"}, "limit": {"type": "number"}}, "required": ["query"]}, {"query": "", "limit": 0})  # => []
check_arguments({"properties": {"query": {"type": "string"}, "limit": {"type": "number"}}, "required": ["query"]}, {"query": "tea", "limit": True})  # => ["limit must be a number"]
```

# Hints

- An empty string and 0 are real values. Ask whether the name is there with `name in args`, not whether `args.get(name)` is truthy.
- "At most one message" is a chain: `if` missing, `elif` wrong type, `elif` wrong pattern. `isinstance(value, TYPES[...])` checks the type, but `isinstance(True, int)` is `True` in Python, so rule out `bool` as well.
- `re.search` looks anywhere in the text, while `re.match` looks only at its start. For the extra names, loop over `args` and look each one up in `schema["properties"]`.

# Learn more

- video | [Python + MCP: Authentication for MCP servers](https://www.youtube.com/watch?v=_Redi3ChzFA) | Microsoft Reactor | Keys and OAuth for remote servers. From December 2025 and built with FastMCP, so take the ideas and not the imports.
- read | [MCP Python SDK](https://py.sdk.modelcontextprotocol.io/v2/) | Model Context Protocol | The documentation of version 2, with a first server to follow.
- read | [Testing](https://py.sdk.modelcontextprotocol.io/get-started/testing/) | MCP Python SDK | More on the in-memory client.
- read | [Authorization](https://py.sdk.modelcontextprotocol.io/v2/run/authorization/) | MCP Python SDK | The complete code for checking tokens on a remote server.
- read | [Understanding Authorization in MCP](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/authorization) | Model Context Protocol | The sign-in flow step by step.
