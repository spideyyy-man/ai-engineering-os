---
title: An LLM behind an API
minutes: 13
keywords: FastAPI streaming SSE server-sent events timeout disconnect deploy endpoint uvicorn pydantic
---

Your script calls a model and prints the answer. It works on your laptop, for you. A website cannot call your script, and it should not call the model itself, because then every visitor could read your API key in the browser.

You need a **service** in between: a program that keeps running, accepts requests over HTTP and calls the model for the user. This lesson builds one with **FastAPI**, a Python web framework. The other four lessons make it safe, pack it, test it and run it.

## A stand-in for the model

Start with a fake model. You can then run everything here without a key and without a bill.

```python
# app/model.py
import asyncio
from collections.abc import AsyncIterator

async def stream_model(question: str) -> AsyncIterator[str]:
    """A stand-in. Replace the loop with your provider's streaming call."""
    try:
        for word in f"You asked: {question}".split():
            await asyncio.sleep(0.3)
            yield word + " "
    finally:
        print("model stream closed")
```

The code is `async` because a model call is mostly waiting. While one request waits, the same process can serve others. If your provider's library blocks instead, one slow answer stops everybody, so use its async client.

## One question, one answer

```python
# app/main.py
import asyncio

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.model import stream_model

app = FastAPI()

class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)

class AskResponse(BaseModel):
    answer: str

@app.post("/ask")
async def ask(body: AskRequest) -> AskResponse:
    try:
        async with asyncio.timeout(20):
            answer = "".join([piece async for piece in stream_model(body.question)])
    except TimeoutError:
        raise HTTPException(504, "The model took too long. Please try again.")
    return AskResponse(answer=answer)
```

Install `fastapi` and `uvicorn`, the server that runs the app. Put an empty `app/__init__.py` next to the two files, then start it and ask:

```bash
uvicorn app.main:app --port 8000
curl localhost:8000/ask -H "Content-Type: application/json" \
     -d '{"question": "why is the sky blue?"}'
# {"answer":"You asked: why is the sky blue? "}
```

Three things here protect you:

- **The request model** checks the input before your code runs. An empty question gets status 422 and never reaches the model. The maximum length also limits what one request can cost.
- **The response model** is a promise to the caller. Do not return the provider's raw reply: your users' code would then depend on it, and you could not change provider without breaking them.
- **The timeout** ends a call that hangs. The caller gets a 504 and a clear message.

## Send the answer as it is written

The lesson **Latency and cost** explains why streaming feels faster. Here is how it travels. With **server-sent events** (SSE), the response stays open and the server writes small text blocks into it. An empty line ends each block:

```text
event: token
data: "You "

event: token
data: "asked: "

event: done
data: {"finish_reason": "stop"}
```

FastAPI has had SSE built in since version 0.135. You `yield` events, and it writes the format:

```python
# app/main.py (continued)
from collections.abc import AsyncIterator
from contextlib import aclosing

from fastapi.sse import EventSourceResponse, ServerSentEvent

@app.post("/ask/stream", response_class=EventSourceResponse)
async def ask_stream(body: AskRequest) -> AsyncIterator[ServerSentEvent]:
    async with aclosing(stream_model(body.question)) as pieces:
        try:
            while True:
                piece = await asyncio.wait_for(anext(pieces), timeout=15)
                yield ServerSentEvent(event="token", data=piece)
        except StopAsyncIteration:
            yield ServerSentEvent(event="done", data={"finish_reason": "stop"})
        except TimeoutError:
            yield ServerSentEvent(event="error", data={"message": "The model stopped answering."})
```

Try it with `curl -N`, which shows the parts as they arrive.

The timeout now works differently. A long answer may need a minute, and that is fine as long as words keep coming. So the limit is on each **gap**: 15 seconds without a new piece means that something is wrong.

```check
The model breaks after 40 words of a streamed answer. Your code raises `HTTPException(504)` at that moment. What does the client get?
- [ ] Status 504, and the 40 words are thrown away
- [x] Status 200 and a stream that breaks off, because the status was sent first
- [ ] Status 504 as a second response after the first one
- [ ] Status 200 and an automatic retry of the model call
> The status line goes out before the first word, so it cannot change later. That is why the code sends an `error` event, and a `done` event when all is well. A client that sees neither knows that the answer is incomplete.
```

## When the client leaves

People close the tab when an answer goes in the wrong direction. The model does not know that. Unless you stop the call, it writes on and you pay for the rest.

Both endpoints were tested with a client that hung up after 0.8 seconds:

| Endpoint | What happened to the model call |
|---|---|
| `/ask/stream` | Cancelled at once. The fake model printed `model stream closed` |
| `/ask` | Ran to the end, and nobody received the answer |

In the stream, FastAPI notices the lost connection and cancels your generator. `aclosing` then makes sure that the model's stream is closed too, and not at some later moment. When you put in the real call, close its connection in the same way, usually with the client's own `async with`. What a provider charges for a cancelled answer differs, so check its documentation.

```check
You add a feature: when the answer is finished, save it to the user's history. The save happens after the loop in `ask_stream`. What is missing from the history?
- [ ] Nothing, because the generator always runs to its last line
- [ ] Answers longer than 15 seconds
- [x] Answers that the user stopped early
- [ ] The first word of each answer
> On a disconnect the generator is cancelled where it stands, so lines after the loop never run. Put work that must always happen in a `finally` block and keep it short, or give it to a queue.
```

## Between you and the user

- **Proxies** may collect a response before passing it on, and then the stream arrives in one piece. FastAPI sends headers that ask caches and nginx not to do so. If streaming works on your laptop and not in production, look here first.
- **Idle connections** get closed by proxies. FastAPI sends a comment line, starting with `:`, after 15 silent seconds. Clients must ignore it.
- **The browser's `EventSource`** reconnects by itself when a connection ends. That would ask the model again and cost you a second answer. It also cannot send a POST body. For chat, read the stream with `fetch` instead.

- **Chunks are not events.** The network delivers the stream in pieces of any size. Here a fake network cuts it at random places:

```python run
import json, random

random.seed(4)
words = ["You ", "asked: ", "why?"]
stream = "".join(f"event: token\ndata: {json.dumps(w)}\n\n" for w in words)
stream += 'event: done\ndata: {"finish_reason": "stop"}\n\n'

chunks, rest = [], stream
while rest:
    size = random.randint(5, 60)
    chunks.append(rest[:size])
    rest = rest[size:]

for chunk in chunks:
    whole = chunk.startswith("event:") and chunk.endswith("\n\n")
    print("one or more events" if whole else "broken piece      ", repr(chunk))
```

A client that treats each chunk as an event would fail here. On your laptop it may work for weeks, because short messages often arrive whole: change `(5, 60)` to `(500, 600)` to see it. The exercise is about reading such a stream correctly.

## When not to stream

If code reads the answer, for example JSON that you must validate, return it in one piece. Streaming also means that users see text before you could check it. And if a job takes minutes, use neither: put it in a queue, as the lesson **Where to run it** shows.

## Common mistakes

- One timeout for everything. A total limit cuts long, healthy answers. A gap limit alone allows an endless one, so also limit the output tokens.
- Sending the provider's error text to the user. It can contain internal details. Log it, and send your own message.

# Objectives

- put a model call behind an endpoint that checks its input and has a timeout
- stream an answer with server-sent events, including how it ends and how it fails
- predict what happens to a model call when the client disconnects
- parse an event stream whose chunks do not match its events

# Exercise

Write `parse_sse(chunks)`. `chunks` is a list of strings as they came from the network. Return a list of `(event, data)` tuples, one for each complete event.

- An event is a group of lines that ends with an empty line. Lines end with `\n`.
- `event: x` sets the name. Without it, the name is `"message"`.
- `data: x` adds a line of data. Several data lines are joined with `\n`. Remove one space after the colon, if there is one, and no more.
- Ignore lines that start with `:` and any other field.
- Leave out a group without data, and an event at the end that has no empty line after it.

```python starter
def parse_sse(chunks):
    events = []
    for chunk in chunks:
        # Is a chunk always a whole event?
        ...
    return events
```

```python solution
def parse_sse(chunks):
    events = []
    name, data = "message", []
    *lines, _unfinished = "".join(chunks).split("\n")
    for line in lines:
        if not line:
            if data:
                events.append((name, "\n".join(data)))
            name, data = "message", []
            continue
        field, _, value = line.partition(":")
        value = value.removeprefix(" ")
        if field == "event":
            name = value
        elif field == "data":
            data.append(value)
    return events
```

```python checks
parse_sse(["event: token\ndata: Hi\n\n", "event: done\ndata: {}\n\n"])  # => [("token", "Hi"), ("done", "{}")]
parse_sse(["event: tok", "en\nda", "ta: Hi\n", "\ndata: you\n\n"])  # => [("token", "Hi"), ("message", "you")]
parse_sse([": ping\n\n", "data: one\ndata:  two: 2\n\n"])  # => [("message", "one\n two: 2")]
parse_sse(["data: whole\n\ndata: cut off\n"])  # => [("message", "whole")]
parse_sse([])  # => []
```

# Hints

- An event can be split anywhere, even inside a word. Join the chunks before you look for lines.
- Go through the lines and collect a name and a list of data lines. An empty line means: store the event if it has data, then start again with `"message"` and an empty list.
- `line.partition(":")` splits at the first colon only, so a colon in the data survives. For a comment, the part before the colon is empty. `removeprefix(" ")` removes one space, while `strip()` removes too much.

# Learn more

- video | [Server-Sent Events Crash Course](https://www.youtube.com/watch?v=4HlNv1qpZFY) | Hussein Nasser | How SSE works, and how it compares with other ways to push data.
- read | [Server-Sent Events](https://fastapi.tiangolo.com/tutorial/server-sent-events/) | FastAPI documentation | The built-in support used here, with POST and with resuming.
- read | [Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html) | HTML Standard | The exact rules for reading a stream.
