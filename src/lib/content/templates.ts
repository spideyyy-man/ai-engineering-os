/* Starting points for authors. They are valid, so a new lesson shows up at once. Used by scripts/content.ts and the lesson studio. */

export const lessonTemplate = (title: string) => `---
title: ${title}
minutes: 10
---

Start with the problem this solves, in one or two sentences. Put **new terms** in bold the first time.

\`\`\`python
print("A short example that runs")
\`\`\`

## Worked example

Go through one case with real numbers.

\`\`\`check
A question that makes the reader stop and think?
- [x] The right answer
- [ ] A mistake people really make
> Why the right answer is right.
\`\`\`

## Common mistakes

- The mistake, what it looks like, and what to do instead.

# Objectives

- do one thing you can check

# Exercise

Write \`double(x)\`. It returns \`x\` times two.

\`\`\`js starter
function double(x) {
  // Your code
}
\`\`\`

\`\`\`js solution
function double(x) {
  return x * 2;
}
\`\`\`

\`\`\`js checks
double(2) // => 4
double(-1) // => -2
\`\`\`

# Hints

- A nudge in the right direction.

# Learn more

- video | [Title of the video](https://www.youtube.com/) | Author | What to watch it for.
- read | [Title of the page](https://example.com/) | Author | What to read it for.
`;

export const courseTemplate = (title: string) => `---
title: ${title}
topic: ${title}
level: Beginner
description: What the learner will be able to do, in one sentence.
tags: First tag, Second tag
---

# Quiz

## A question about the first lesson?

- [x] The right answer
- [ ] A mistake people really make
- [ ] Another plausible answer

> Why the right answer is right.
`;
