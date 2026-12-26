/*
 * Starting points for authors. Used by scripts/content.ts and the lesson studio.
 * The lesson is a complete, valid example, because a good example teaches the format better than "write your text here".
 */

/** The first line of the example. A published lesson must not contain it. */
export const EXAMPLE_NOTE = "This is an example to show the format. Replace every part with your own lesson.";

export const lessonTemplate = (title: string) => `---
title: ${title}
minutes: 5
---

> [!NOTE]
> ${EXAMPLE_NOTE}

Your chatbot answers in half a second on average, and users still say it is slow. Both can be true: an average hides the few people who wait much longer.

The **95th percentile**, or p95, shows them. Sort the waiting times from short to long. 95% of the requests are at or below the p95, and the slowest 5% take longer.

## Worked example

Ten requests took these times, in milliseconds:

\`\`\`text
200 210 220 230 240 250 260 270 280 3000
\`\`\`

- The average is 5,160 / 10 = **516 ms**. No user waited that long: nine were much faster and one was much slower.
- The median is the middle of the list, about **245 ms**. That is what a typical user sees.
- The p95 is the 10th value (95% of 10 is 9.5, rounded up), so **3,000 ms**. That is what the unlucky user sees.

\`\`\`check
The slowest request now takes 6,000 ms instead of 3,000. What happens to the median?
- [ ] It doubles
- [x] It stays the same
- [ ] It rises by 300 ms
> The median depends only on the middle of the sorted list. The average is what rises by 300 ms.
\`\`\`

## Common mistakes

- Reporting the average only. It can look fine while one user in twenty waits several seconds.
- Taking the p95 of ten requests seriously. It is just the slowest one. Collect a few hundred first.

# Objectives

- compute the p95 of a list of times by hand
- explain why an average can hide slow requests

# Exercise

Write \`p95(times)\`. Sort the times from short to long and return the one at position \`ceil(0.95 * n)\`, counting from 1. The list is never empty.

\`\`\`js starter
function p95(times) {
  // Sort a copy, then pick one value
}
\`\`\`

\`\`\`js solution
function p95(times) {
  const sorted = [...times].sort((a, b) => a - b);
  return sorted[Math.ceil(0.95 * sorted.length) - 1];
}
\`\`\`

\`\`\`js checks
p95([30, 10, 20]) // => 30
p95([200, 210, 220, 230, 240, 250, 260, 270, 280, 3000]) // => 3000
p95([20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]) // => 19
\`\`\`

# Hints

- \`sort()\` without a function puts 1000 before 200, because it compares text.
- Positions count from 1, but arrays count from 0.

# Learn more

- video | [How NOT to measure latency](https://www.infoq.com/presentations/latency-response-time) | Gil Tene | Common mistakes in measuring response times.
- read | [Building good SLOs](https://cloud.google.com/blog/products/gcp/building-good-slos-cre-life-lessons/) | Google Cloud | Why a target for the average hides slow requests.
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
