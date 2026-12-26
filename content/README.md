# Writing content

Everything learners read is a Markdown file in this folder. No code changes are needed to add to it.

| To add | Do this |
|---|---|
| A lesson | `npm run new:lesson -- agents "Planning ahead"` |
| A course | `npm run new:course -- "Graph Neural Networks"`, then add it to `src/lib/content/roadmap.ts` |
| An interview question | Copy a file in `interview/` |
| A paper | Copy a file in `papers/`. The file name is its arXiv ID |
| A guided project | Copy a file in `projects/` |

Run `npm run dev` and open the page. It updates each time you save. If something is wrong, the terminal says which file and what to fix. Prefer the browser? The app's **Lesson studio** (`/studio`) checks and previews a lesson as you type.

## File names

`courses/130-agents/20-the-agent-loop.md`

- The **number** sets the order. Numbers go up in tens, so `25-…` fits between `20-…` and `30-…`.
- The **rest** is the address of the page, and the learner's progress is saved under it. Changing the number or the title is fine. Do not rename the rest once a lesson is published.

## A lesson

````markdown
---
title: Arrays and shapes
minutes: 8
keywords: other words, people search for
---

The lesson. Start with the problem it solves. Headings inside the text start with ##.

```check
What is the shape of `x.mean(axis=1)` if x has shape (8, 10, 64)?
- [x] (8, 64)
- [ ] (8, 10)
> Averaging over an axis removes it.
```

> [!WARNING]
> A callout. NOTE and TIP also work.

# Objectives

- predict the shape of an array after a reduction

# Exercise

What to write, in one or two sentences.

```js starter
function shape(x) {
}
```

```js solution
function shape(x) {
  return Array.isArray(x) ? [x.length, ...shape(x[0])] : [];
}
```

```js checks
shape(5) // => []
shape([1, 2, 3]) // => [3]
```

# Hints

- A nudge first.
- Then something close to the answer.

# Learn more

- video | [Title](https://…) | Author | What to watch it for
- read | [Title](https://…) | Author | What to read it for
````

`keywords`, `# Objectives` and `# Hints` can be left out. The rest is required. Objectives complete the sentence "After this lesson you can…". In the checks, the expected value is JSON. The text also supports tables, lists, links, bold and highlighted code blocks.

## What makes a good lesson

1. **One idea.** 8 to 15 minutes. If it needs two, write two lessons.
2. **Problem first.** Say what goes wrong without the idea before you explain it.
3. **Real numbers.** The worked example can be checked by hand, and you have checked it.
4. **Ask before telling.** Put one or two `check` questions right after the idea they test. Wrong options are mistakes people really make.
5. **Simple words.** Short sentences. Explain a term the first time.
6. **Honest claims.** Give a source for research findings. Leave out numbers you cannot source, and say when something may change.

`npm test` checks that every solution passes, every starter fails and every course is on the roadmap.
