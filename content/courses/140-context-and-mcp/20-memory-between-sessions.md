---
title: Memory between sessions
minutes: 9
keywords: long-term memory remember personalisation
---

A model remembers nothing between calls. Anything it seems to remember was sent to it again.

- **Short-term memory** is the current context: the conversation so far.
- **Long-term memory** is storage you control, such as a file or a database. You decide what is saved, and what is loaded into the next session.

Save little. Good candidates are stable preferences, decisions with their reason, and facts that are hard to find again. Store when and where each one came from, so that you can check or replace it.

When a session starts, load only the notes that fit the task. Search works here just as it does in RAG.

## Worked example

In March a user says "I live in Paris". In June they say "I moved to Berlin".

- **Adding** both notes leaves the model with two answers, and it may pick the wrong one.
- **Replacing** by topic keeps one note: `home city: Berlin (June)`.
- If an old message is processed late, its date shows that it must not overwrite the newer note.

## Common mistakes

- Saving everything. Search then returns old and irrelevant notes, and mistakes stay for ever.
- Saving text from web pages or emails as if the user had said it. An attacker can plant an instruction that comes back in every later session.
- Giving the user no way to see and delete what is stored. Memory is often personal data, so privacy law may apply.

# Exercise

Write `remember(notes, note)`. A note has a `topic`, a `value` and a `day`. Keep one note per topic, the one with the latest day. Return a new list and leave `notes` unchanged.

```js starter
function remember(notes, note) {
  // An old message can arrive late
}
```

```js solution
function remember(notes, note) {
  const old = notes.find((n) => n.topic === note.topic);
  if (old && old.day > note.day) return [...notes];
  return [...notes.filter((n) => n !== old), note];
}
```

```js checks
remember([], { topic: "city", value: "Paris", day: 1 }).length // => 1
remember([{ topic: "city", value: "Paris", day: 1 }], { topic: "city", value: "Berlin", day: 9 }) // => [{"topic":"city","value":"Berlin","day":9}]
remember([{ topic: "city", value: "Berlin", day: 9 }], { topic: "city", value: "Paris", day: 1 }) // => [{"topic":"city","value":"Berlin","day":9}]
remember([{ topic: "city", value: "Berlin", day: 9 }], { topic: "diet", value: "vegan", day: 2 }).length // => 2
(() => { const notes = [{ topic: "city", value: "Paris", day: 1 }]; remember(notes, { topic: "city", value: "Berlin", day: 9 }); return notes[0].value; })() // => "Paris"
```

# Learn more

- video | [Build Hour: Agent Memory Patterns](https://www.youtube.com/watch?v=WsGVXiWzTpI) | OpenAI | Short-term and long-term memory, with demos and questions.
- read | [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | Anthropic | The part on structured notes fits this lesson.
