---
title: Tracing an LLM application
minutes: 12
keywords: observability OpenTelemetry span trace gen_ai semantic conventions debugging latency PII
---

A user reports: "The assistant took 9 seconds and told me the wrong delivery date." Your log has one line for this request: 9.0 seconds, status OK. Behind that line are a search, two model calls and a tool. Which one was slow? Which one was wrong? The log cannot tell you.

## Traces and spans

A **span** is the record of one step: a name, a start, an end, a status and some details called **attributes**. A **trace** is all the spans of one request. Each span carries the ID of the trace and the ID of its parent span, so they form a tree. The span at the top, without a parent, is the **root span**.

Here is the trace of that request:

| Span | Start | Duration |
|---|---|---|
| `answer_question` | 0.0 s | 9.0 s |
| ├ `retrieval` | 0.0 s | 0.4 s |
| ├ `chat small-model` | 0.4 s | 1.2 s |
| ├ `execute_tool get_order` | 1.6 s | 5.8 s |
| │ └ `SELECT orders` | 1.7 s | 5.6 s |
| └ `chat small-model` | 7.4 s | 1.5 s |

## Find the slow step

The longest span is always the root, because it contains the others. Look at **self time** instead: the duration of a span minus the durations of its direct children, if they ran one after another.

- `answer_question`: 9.0 - (0.4 + 1.2 + 5.8 + 1.5) = 0.1 s
- `execute_tool get_order`: 5.8 - 5.6 = 0.2 s
- `SELECT orders`: no children, so 5.6 s

The database query is the problem. A faster model would have saved at most 2.7 of the 9 seconds.

```check
An agent span lasts 10 s. Its two children, both tool calls, start at the same moment and last 6 s and 7 s. You make the 6 s tool twice as fast. What happens to the 10 s?
- [ ] It drops to about 7 s
- [ ] It drops to about 8.5 s
- [x] It stays about 10 s
- [ ] It drops to about 5 s
> The tools ran in parallel, so the agent waits for the slower one, which still takes 7 s. Subtracting durations works only for steps that run one after another. For parallel steps, look at the start times too.
```

## Find the wrong step

Wrong answers rarely have a red status. Read the trace from top to bottom, and at each span ask: was the input right, and was the output right? The first span with good input and bad output is where to look.

| What you see | Where the problem is |
|---|---|
| The right document is missing from the results | Retrieval |
| The document is there, but the answer contradicts it | Model or prompt |
| The model called the tool with the wrong order number | Model, or the tool's description |
| The arguments were right, the result was old data | The tool |
| The output stops in the middle, finish reason is `length` | The limit on output tokens |

```check
The answer gives a wrong delivery date. In the trace, the tool got the right order number and returned "arrives 12 May". The second model call has that text in its input and wrote "15 May". What do you examine first?
- [ ] The tool, because the date came from it
- [ ] The first model call, because it chose the tool
- [ ] The retrieval, because every answer starts there
- [x] The second model call, because its input was right
> The date was still right when it reached the second call, and wrong when it left. Everything before that point did its job for this request.
```

## What to record

| Step | Record |
|---|---|
| Every request | Prompt version, app version, a conversation ID, user feedback |
| Model call | Model, settings, input, output and cached tokens, finish reason, error |
| Retrieval | How many results were asked for, the ID and score of each result |
| Tool call | Tool name, status, error type |

Durations come with the span. The IDs of the documents are often enough: you can look up the text later. The words of the prompt, the answer and the tool arguments help most with wrong answers, but they also carry the most risk. More on that below.

## Shared names: OpenTelemetry

**OpenTelemetry** is an open standard, with libraries for many languages, for creating traces and sending them to a tool of your choice. Its **GenAI semantic conventions** fix the names, so that a dashboard understands traces from different libraries:

| Step | Span name | Some attributes |
|---|---|---|
| Model call | `chat {model}` | `gen_ai.provider.name`, `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.response.finish_reasons` |
| Retrieval | `retrieval` | `gen_ai.retrieval.top_k`, `gen_ai.retrieval.documents` |
| Tool call | `execute_tool {tool}` | `gen_ai.tool.name`, `gen_ai.tool.call.id` |

All three also have `gen_ai.operation.name`, for example `chat`.

> [!NOTE]
> In December 2026 these conventions still have the status "Development", so names can change. They moved to their own repository in 2026. Check which version your library writes before you build dashboards on it.

Libraries exist that create these spans for common SDKs and frameworks. Creating one by hand shows that there is no magic. This runs after `pip install opentelemetry-sdk` and prints the spans:

```python
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor

provider = TracerProvider()
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("shop-assistant")

with tracer.start_as_current_span("answer_question"):
    with tracer.start_as_current_span("chat small-model", kind=trace.SpanKind.CLIENT) as span:
        span.set_attribute("gen_ai.operation.name", "chat")
        span.set_attribute("gen_ai.request.model", "small-model")
        # reply = call the model here
        span.set_attribute("gen_ai.usage.input_tokens", 1200)
        span.set_attribute("gen_ai.usage.output_tokens", 85)
```

The inner `with` makes the second span a child of the first. In production, replace the console exporter with one that sends spans in batches to your tracing tool.

## Personal data

People type names, addresses and health problems into a chat. If you record the text, your tracing tool holds all of it, often for many colleagues to read. The conventions therefore say that message text, tool arguments and search queries must not be recorded unless you switch that on.

1. Start without content. Tokens, timings, IDs and statuses already explain many problems.
2. If you need text, record it for a small share of requests or for test users, and make sure you are allowed to.
3. Remove personal data **before** the span leaves your application or your own collector. Patterns find emails and phone numbers, but they miss names and stories.
4. Limit who can read traces, and delete them after a fixed time.

A hash of a user ID is not anonymous. If the IDs are short numbers, anyone can hash all of them and compare.

## When not to use it

One model call with no tools needs only a good log line. Tracing pays off when a request has several steps. With a lot of traffic, keep only a sample of the normal traces, but try to keep all the slow and failed ones.

## Common mistakes

- Recording only the model calls. The slow step is often a tool or a search.
- Losing the parent when work moves to a queue or another service. The trace falls into pieces unless you pass the trace ID along.
- Putting a user's text into a span name. Names are for grouping, so keep them few.
- Collecting traces that nobody reads.

# Objectives

- read a trace and compute the self time of each span
- find the first step where a wrong answer went wrong
- choose what to record for model calls, retrieval and tools
- decide whether text belongs in a trace, and protect it if it does

# Exercise

Write `inspect(spans)`, which answers two questions about a trace. Each span is `{ id, parent, name, ms, error }`. `parent` is the ID of the parent span, or `null` for the root. `error` is `true` or `false`. Children of a span ran one after another.

Return `{ slowest, failed }`:

- `slowest` is the name of the span with the largest self time: its `ms` minus the `ms` of its direct children. If two are equal, take the earlier one in the array.
- `failed` is the name of the first span in the array that has an error while none of its direct children has one. That is where the error began. If there is none, `failed` is `null`.

```js starter
function inspect(spans) {
  const childrenOf = (span) => spans.filter((s) => s.parent === span.id);
  // return { slowest: ..., failed: ... }
}
```

```js solution
function inspect(spans) {
  const childrenOf = (span) => spans.filter((s) => s.parent === span.id);
  const selfTime = (span) => span.ms - childrenOf(span).reduce((sum, child) => sum + child.ms, 0);
  let slowest = spans[0];
  for (const span of spans) if (selfTime(span) > selfTime(slowest)) slowest = span;
  const failed = spans.find((span) => span.error && !childrenOf(span).some((child) => child.error));
  return { slowest: slowest.name, failed: failed ? failed.name : null };
}
```

```js checks
inspect([{ id: 1, parent: null, name: "answer", ms: 9000, error: false }, { id: 2, parent: 1, name: "chat", ms: 2700, error: false }, { id: 3, parent: 1, name: "get_order", ms: 5800, error: false }, { id: 4, parent: 3, name: "SELECT", ms: 5600, error: false }]) // => {"slowest":"SELECT","failed":null}
inspect([{ id: 1, parent: null, name: "answer", ms: 3000, error: true }, { id: 2, parent: 1, name: "chat", ms: 1900, error: false }, { id: 3, parent: 1, name: "get_order", ms: 1000, error: true }, { id: 4, parent: 3, name: "SELECT", ms: 900, error: true }]) // => {"slowest":"chat","failed":"SELECT"}
inspect([{ id: 1, parent: null, name: "answer", ms: 500, error: true }]) // => {"slowest":"answer","failed":"answer"}
inspect([{ id: 1, parent: null, name: "answer", ms: 2000, error: false }, { id: 2, parent: 1, name: "search", ms: 900, error: false }, { id: 3, parent: 1, name: "chat", ms: 900, error: false }]) // => {"slowest":"search","failed":null}
```

# Hints

- Write a small helper for the self time first. `childrenOf(span)` gives you the direct children, and `reduce` adds up their `ms`.
- For `slowest`, keep the best span so far and replace it only when another is strictly larger. That keeps the earlier one if two are equal.
- For `failed`, use `find` with two conditions: the span has an error, and `some` finds no child with one. `find` gives `undefined` if nothing matches, so turn that into `null`.

# Learn more

- video | [OpenTelemetry Concepts for AI: Span, Trace, Session](https://www.youtube.com/watch?v=7XgNHzHXeaM) | Mikyo King, Arize AI | A short whiteboard session on the three terms.
- read | [Traces](https://opentelemetry.io/docs/concepts/signals/traces/) | OpenTelemetry | Spans, parents and context, with examples.
- read | [GenAI semantic conventions](https://github.com/open-telemetry/semantic-conventions-genai) | OpenTelemetry | The current names of spans and attributes.
- read | [Handling sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/) | OpenTelemetry | How to collect less, and how to remove what you must not keep.
