import { COURSES } from "./generated/courses.ts";
import { QUESTIONS } from "./generated/interview.ts";
import { PAPERS } from "./generated/papers.ts";

const CODE = ["", "text", "js", "javascript", "ts", "typescript", "jsx", "tsx", "py", "python", "json", "bash", "sh", "sql", "html", "css", "yaml", "xml", "diff", "http"];

/** Markdown without what only works inside a lesson: callouts, and blocks that are not code, such as questions and widgets. */
export const prose = (markdown: string) =>
    markdown
        .replace(/^(`{3,})(\S*)[^\n]*\n[\s\S]*?^\1$\n?/gm, (block, _, language: string) => (CODE.includes(language) ? block : ""))
        .replace(/^> ?\[!\w+\].*(\n>.*)*\n?/gm, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

/** Plain prose that trains the tokenizer and the small language models in the playgrounds. Lessons stop before their first heading, and coding answers are left out: they are code. */
export const CORPUS = [
    ...COURSES.flatMap((c) => c.lessons.map((l) => prose(l.body).split("\n\n## ")[0])),
    ...QUESTIONS.filter((q) => q.round !== "Coding").map((q) => prose(q.answer)),
    ...PAPERS.map((p) => `${p.summary}\n\n${p.takeaway}`),
]
    .map((text) =>
        text
            .replace(/```[\s\S]*?```/g, "")
            .replace(/^\|.*$/gm, "")
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/[*`#]|^(-|\d+\.) /gm, "")
            .replace(/\s+/g, " ")
            .trim()
    )
    .join(" ");
