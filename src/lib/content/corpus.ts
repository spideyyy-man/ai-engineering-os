import { COURSES } from "./generated/courses";
import { QUESTIONS } from "./generated/interview";
import { PAPERS } from "./generated/papers";

/** Every explanation in the app, as documents the tutor can search. Lessons stop before their worked example, to keep replies short. Coding answers are left out: they are code, not explanations. */
export const KNOWLEDGE = [
    ...COURSES.flatMap((c) =>
        c.lessons.map((l) => ({ title: l.title, keywords: l.keywords, body: l.body.split("\n\n## ")[0], source: c.title, href: `/courses/${c.slug}/${l.slug}` }))
    ),
    ...QUESTIONS.filter((q) => q.round !== "Coding").map((q) => ({ title: q.question, keywords: q.keywords, body: q.answer, source: "Interview Center", href: "/interview" })),
    ...PAPERS.map((p) => ({ title: p.title, keywords: p.keywords, body: `${p.summary}\n\n${p.takeaway}`, source: "Research Library", href: "/research" })),
];

/** Plain prose that trains the tokenizer and the small language models in the playgrounds. */
export const CORPUS = KNOWLEDGE.map(({ body }) =>
    body
        .replace(/```[\s\S]*?```/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*`#]|^- /gm, "")
        .replace(/\s+/g, " ")
        .trim()
).join(" ");
