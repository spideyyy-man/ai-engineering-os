---
title: Model Context Protocol
minutes: 10
keywords: MCP server client host tools resources
---

You have built a tool that reads your company's calendar. It works in your chat app. Now people want it in their code editor and in a second assistant, and each of them expects tools in a different form. You write the same thing three times.

The **Model Context Protocol** (MCP) is an open standard for connecting AI applications to tools and data. Without a standard, 5 applications and 8 tools need up to 5 x 8 = 40 separate integrations. With one, it is 5 + 8 = 13: each side is built once.

## Who talks to whom

- The **host** is the AI application, such as a code editor.
- For each server, the host creates a **client** that talks to it.
- A **server** offers the tools and data. It can run on the same computer, or remotely over HTTP.

The model never speaks to a server. The host shows the model the list of tools, the model asks for one, and the host's client passes the call on. This is ordinary tool calling, with a standard behind it.

A server can offer three kinds of things. They differ in who decides to use them:

| | What it is | Who decides |
|---|---|---|
| **Tools** | Functions, such as `create_event` | The model |
| **Resources** | Data to read, such as a file or a table | The application |
| **Prompts** | Reusable templates, such as "review this code" | The user |

```check
Your team uses 3 AI applications and 6 tools, all connected through MCP. You add one more application that supports MCP. How much new integration work is there?
- [ ] 6 integrations, one for each tool
- [ ] 7, because each side must be built again
- [x] 1, and all 6 servers stay as they are
- [ ] None, because the servers find the application themselves
> The new application needs its MCP support and a setting for each server, but nobody writes code for a pair of application and tool. Without the standard it would have been 6 new integrations.
```

## The messages

Messages use JSON-RPC 2.0, a simple format for "call this method and give me the result". The client asks what is available with `tools/list`, and then calls a tool. This is the core of a request:

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": { "name": "get_order", "arguments": { "order_id": "104512" } }
}
```

The server replies with the same `id` and a `result`:

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "resultType": "complete",
    "content": [{ "type": "text", "text": "Order 104512 was shipped on 9 May." }],
    "isError": false
  }
}
```

In practice you write a function and an official SDK handles these messages.

## Two kinds of errors

- **The request itself is wrong**, such as an unknown method or an unknown tool. The reply has an `error` with a code: `-32601` for an unknown method, `-32602` for an unknown tool or bad parameters.
- **The tool ran and failed**, for example "No order 104512". The reply is a normal `result` with `isError: true` and a message in the text.

Take the side of the client. It sent three requests, and the replies come back in another order. The `id` says which is which:

```python run
import json

sent = {1: "get_order 104512", 2: "get_order 999999", 3: "get_ordr 104512"}

wire = """
{"id": 3, "error": {"code": -32602, "message": "Unknown tool: get_ordr"}}
{"id": 1, "result": {"content": [{"text": "Shipped"}], "isError": false}}
{"id": 2, "result": {"content": [{"text": "No order 999999"}], "isError": true}}
"""

for line in wire.strip().splitlines():
    reply = json.loads(line)
    if "error" in reply:
        verdict = "protocol error, for the log: " + reply["error"]["message"]
    else:
        text = reply["result"]["content"][0]["text"]
        failed = reply["result"]["isError"]
        verdict = ("tool failed" if failed else "ok") + ", for the model: " + text
    print(f"{sent[reply['id']]:<18} {verdict}")
```

The messages are shortened, but the fields are real. Swap the numbers 1 and 2 in the replies. Now the program says that the good order failed, because nothing but the `id` tells the answers apart.

```check
A tool finds that a date is in the past. Why should the server send this as a result with `isError: true` and not as a protocol error?
- [ ] Protocol errors cannot contain any readable text
- [x] The model should see it and try another date
- [ ] The host would close the connection
- [ ] Results are cheaper to send than errors
> The specification asks clients to give tool errors to the model, because it can often correct them. Protocol errors are about the request format, which the model usually cannot repair, so a host may not show them to it.
```

## The protocol changes

Versions are named by date. The version of 28 July 2026 made MCP **stateless**: every request carries what the server needs to process it, including the protocol version, in a field called `_meta`. This makes remote servers easier to run on many machines. Older tutorials, and servers that have not moved yet, start a connection with an `initialize` handshake. So check which version your SDK and your server use.

## When not to use it

If one application uses one tool that you wrote, a plain function is simpler. MCP pays off when several applications share a tool, or when you want to use servers that others wrote.

## Common mistakes

- Installing a server you do not trust. A local server is a program running on your computer with your rights.
- Passing a user's access token on to another service. The official security guide forbids this: a server must accept only tokens issued for it.
- Copying a large API one to one into 60 tools. A few tools built around real tasks work better.
- Trusting tool descriptions and results. They are text from someone else and can contain injected instructions.

# Objectives

- explain the roles of host, client and server, and what a standard saves
- read an MCP request and its reply, and match them by `id`
- choose between a protocol error and a tool error
- check which protocol version a tutorial or server uses

# Exercise

Write the core of a tool server. `handle(request, tools)` gets a JSON-RPC request as a dict, and a dict from tool names to functions. JSON's `true` and `false` are `True` and `False` here. Return a dict with `jsonrpc`, the same `id` and one of these:

- For `tools/list`: `result` is `{"tools": [{"name": ...}, ...]}`, in the order of the dict. This request has no `params`.
- For `tools/call`: call the function with `params["arguments"]`, passed by name. `result` is `{"content": [{"type": "text", "text": ...}], "isError": False}`, where the text is the returned value as a string. If the function raises an exception, the text is its message and `isError` is `True`.
- For a tool that does not exist: `error` is `{"code": -32602, "message": "Unknown tool: NAME"}`.
- For any other method: `error` is `{"code": -32601, "message": "Method not found"}`.

(Real messages carry more fields, such as `resultType` and the input schema of each tool.)

```python starter
def handle(request, tools):
    def reply(**body):
        return {"jsonrpc": "2.0", "id": request["id"], **body}

    def text(value, is_error):
        return reply(result={"content": [{"type": "text", "text": str(value)}], "isError": is_error})

    # return reply(result=...), text(...) or reply(error={"code": ..., "message": ...})
```

```python solution
def handle(request, tools):
    def reply(**body):
        return {"jsonrpc": "2.0", "id": request["id"], **body}

    def text(value, is_error):
        return reply(result={"content": [{"type": "text", "text": str(value)}], "isError": is_error})

    if request["method"] == "tools/list":
        return reply(result={"tools": [{"name": name} for name in tools]})
    if request["method"] != "tools/call":
        return reply(error={"code": -32601, "message": "Method not found"})

    params = request["params"]
    if params["name"] not in tools:
        return reply(error={"code": -32602, "message": f"Unknown tool: {params['name']}"})
    try:
        return text(tools[params["name"]](**params["arguments"]), False)
    except Exception as error:
        return text(error, True)
```

```python checks
handle({"id": 1, "method": "tools/list"}, {"now": lambda: 0, "add": lambda: 0})  # => {"jsonrpc": "2.0", "id": 1, "result": {"tools": [{"name": "now"}, {"name": "add"}]}}
handle({"id": 2, "method": "tools/call", "params": {"name": "add", "arguments": {"a": 2, "b": 3}}}, {"add": lambda a, b: a + b})  # => {"jsonrpc": "2.0", "id": 2, "result": {"content": [{"type": "text", "text": "5"}], "isError": False}}
handle({"id": 3, "method": "tools/call", "params": {"name": "share", "arguments": {"total": 90, "people": 0}}}, {"share": lambda total, people: total // people})  # => {"jsonrpc": "2.0", "id": 3, "result": {"content": [{"type": "text", "text": "division by zero"}], "isError": True}}
handle({"id": 4, "method": "tools/call", "params": {"name": "fly", "arguments": {}}}, {})  # => {"jsonrpc": "2.0", "id": 4, "error": {"code": -32602, "message": "Unknown tool: fly"}}
handle({"id": 5, "method": "tools/delete"}, {})  # => {"jsonrpc": "2.0", "id": 5, "error": {"code": -32601, "message": "Method not found"}}
```

# Hints

- Handle the methods one after another, and return as soon as one matches. Read `request["params"]` only for `tools/call`, because the other requests may not have it.
- For `tools/list`, turn the names into dicts: `[{"name": name} for name in tools]`. A dict keeps the order in which its keys were added.
- For `tools/call`, check first that the name is in `tools`. Then call the function with `**params["arguments"]` inside `try`. `except Exception as error` returns a `result`, not an `error`.

# Learn more

- video | [Building Agents with Model Context Protocol](https://www.youtube.com/watch?v=kQmXtrmQ5Zg) | AI Engineer | A full workshop. The ideas still hold, but the protocol has changed since.
- read | [Architecture overview](https://modelcontextprotocol.io/docs/learn/architecture) | Model Context Protocol | The current design, with example messages.
- read | [Security Best Practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices) | Model Context Protocol | Read this before you run or publish a server.
- read | [Key changes in 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) | Model Context Protocol | What changed when the protocol became stateless, and what is deprecated.
