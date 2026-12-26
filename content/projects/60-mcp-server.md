---
title: Your own MCP server
type: Mini project
description: Give any compatible AI application safe access to one of your own tools.
hours: 4–8 hours
tags: MCP, Tools
needs: Python or TypeScript, the official MCP SDK, and an application that supports MCP for the final test.
---

## Pick one real task

Choose something you do every week, such as searching your notes or checking the status of your builds. Write down 10 requests you would type.

> Done when: You can say in one sentence what the server does and what it must never do.

## Write the function first

Build and test the plain function, without any protocol. Check its input, limit the size of the result, and return clear errors.

> Done when: Your tests cover a normal case, an empty result and a bad input.

## Expose it as a tool

Wrap the function with the SDK. Write the description for a reader who knows nothing about your system, and say when not to use it.

> Done when: The MCP Inspector lists the tool and can call it.

## Keep it safe

Start with read-only access. Limit the server to one folder or account, and keep secrets in environment variables. A local server that talks over standard input and output must log to stderr, because printing breaks the messages.

> Done when: A request for something outside the allowed folder is refused by code, not by the prompt.

## Test it with a model

Connect the server to an application and type your 10 requests. Note which tool was called and with what input.

> Done when: At least 8 of the 10 work, and you improved the description after the first failures.

## Make it easy to install

Write a README with the setup, the permissions it needs and one example.

> Done when: Someone else can install it in ten minutes without asking you.
