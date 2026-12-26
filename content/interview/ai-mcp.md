---
question: What does the Model Context Protocol solve, and what does it not?
round: AI-specific
difficulty: Medium
keywords: MCP server tools standard
---

It solves **integration**. A tool is built once as a server and works in every application that supports the protocol, instead of once per application.

It does not solve:

- **Trust**: a server is someone else's code, and its descriptions and results are untrusted text.
- **Access rights**: you still decide which user may do what, and check it on the server.
- **Quality**: a badly described tool is still used badly, and too many tools confuse the model.

If one application needs two internal functions, plain tool calling is simpler. The protocol pays off when several applications share tools, or when others should be able to connect.
