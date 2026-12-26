---
title: Model Context Protocol
minutes: 10
keywords: MCP server client host tools resources
---

The **Model Context Protocol** (MCP) is an open standard for connecting AI applications to tools and data. Without a standard, 5 applications and 8 tools need up to 40 separate integrations. With one, it is 13: each side is built once.

- The **host** is the AI application, such as a code editor.
- For each server, the host creates a **client** that talks to it.
- A **server** offers the tools and data. It can run on the same computer, or remotely over HTTP.

A server can offer three kinds of things: **tools** (functions the model can call), **resources** (data to read) and **prompts** (reusable templates).

## Worked example

Messages use JSON-RPC 2.0. The client asks what is available with `tools/list`, and then calls a tool. This is the core of a request, without its metadata:

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": { "name": "get_order", "arguments": { "order_id": "104512" } }
}
```

The server replies with the same `id` and a `result`, or with an `error`. In practice you write a function and an official SDK handles these messages.

The protocol keeps developing. The current version is **stateless**, for example: every request carries what the server needs to process it. Older tutorials describe a connection that starts with a handshake, so check the version you are using.

## Common mistakes

- Installing a server you do not trust. A local server is a program running on your computer with your rights.
- Passing a user's access token on to another service. The official security guide forbids this: a server must accept only tokens issued for it.
- Copying a large API one to one into 60 tools. A few tools built around real tasks work better.
- Trusting tool descriptions and results. They are text from someone else and can contain injected instructions.

# Exercise

Write the core of a tool server. `handle(request, tools)` gets a JSON-RPC request and an object of functions. For `tools/list`, the result is the list of tool names. For `tools/call`, it is what the function returns for `params.arguments`. For any other method, return the error code `-32601`. (Real MCP results carry more fields.)

```js starter
function handle({ id, method, params }, tools) {
  const reply = (body) => ({ jsonrpc: "2.0", id, ...body });
  // return reply({ result: ... }) or reply({ error: { code: ... } })
}
```

```js solution
function handle({ id, method, params }, tools) {
  const reply = (body) => ({ jsonrpc: "2.0", id, ...body });
  if (method === "tools/list") return reply({ result: Object.keys(tools) });
  if (method === "tools/call") return reply({ result: tools[params.name](params.arguments) });
  return reply({ error: { code: -32601 } });
}
```

```js checks
handle({ id: 1, method: "tools/list" }, { add: () => 0, now: () => 0 }) // => {"jsonrpc":"2.0","id":1,"result":["add","now"]}
handle({ id: 2, method: "tools/call", params: { name: "add", arguments: { a: 2, b: 3 } } }, { add: ({ a, b }) => a + b }) // => {"jsonrpc":"2.0","id":2,"result":5}
handle({ id: 3, method: "tools/delete" }, {}) // => {"jsonrpc":"2.0","id":3,"error":{"code":-32601}}
```

# Learn more

- video | [Building Agents with Model Context Protocol](https://www.youtube.com/watch?v=kQmXtrmQ5Zg) | AI Engineer | A full workshop. The ideas still hold, but the protocol has changed since.
- read | [Architecture overview](https://modelcontextprotocol.io/docs/learn/architecture) | Model Context Protocol | The current design, with example messages.
- read | [Security Best Practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices) | Model Context Protocol | Read this before you run or publish a server.
