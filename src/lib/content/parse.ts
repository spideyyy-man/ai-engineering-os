/*
 * Turns the Markdown files in /content into typed data, and explains what is wrong when it cannot.
 * It has no Node.js imports, so the lesson studio runs the same checks in the browser.
 * The format is described in content/README.md.
 */
import { DIFFICULTIES, LEVELS, PROJECT_TYPES, ROUNDS, type Course, type Exercise, type Guide, type InterviewQuestion, type Lesson, type Paper, type QuizQuestion, type Reference } from "./types.ts";
import { isWidget, WIDGET_NAMES } from "../widgets/names.ts";

export class ContentError extends Error {
    /** The text of the line with the problem, if there is one. */
    readonly quote?: string;

    constructor(message: string, quote?: string) {
        super(message);
        this.quote = quote;
    }
}

const fail = (message: string, quote?: string): never => {
    throw new ContentError(message, quote);
};

/** The number of the line with the problem, or undefined when it is not clear which line it is. */
export function problemLine(source: string, { quote }: ContentError): number | undefined {
    if (!quote) return undefined;
    const lines = source.split(/\r?\n/).map((l) => l.trim());
    const only = (matches: (line: string) => boolean) => {
        const at = lines.findIndex(matches);
        return at >= 0 && at === lines.findLastIndex(matches) ? at + 1 : undefined;
    };
    return only((l) => l === quote.trim()) ?? only((l) => l.includes(quote.trim()));
}

/** `10-arrays-and-shapes.md` → `arrays-and-shapes`. The number only sets the order. */
export const slugOf = (fileName: string) => fileName.replace(/\.md$/, "").replace(/^\d+-/, "");

export const slugify = (title: string) =>
    title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * A number for a new file, between its neighbours in the folder. Numbers go up in tens, which leaves room to put
 * something in between. `after` is the file it follows: "" for the start, or leave it out for the end.
 * Returns null when there is no free number left at that place.
 */
export function nextNumber(names: string[], digits: number, after?: string): string | null {
    const numbers = names.map((name) => Number(name.match(/^(\d+)-/)?.[1] ?? 0)).filter(Boolean).sort((a, b) => a - b);
    const low = after === undefined ? numbers.at(-1) ?? 0 : Number(after.match(/^(\d+)-/)?.[1] ?? 0);
    const high = numbers.find((n) => n > low);
    const number = high === undefined ? Math.floor(low / 10) * 10 + 10 : Math.floor((low + high) / 2);
    return number === low ? null : String(number).padStart(digits, "0");
}

const list = (value: string) => value.split(",").map((v) => v.trim()).filter(Boolean);

/** Splits at headings of one level, ignoring `#` lines inside code fences. */
export function split(text: string, marker: "#" | "##") {
    const parts: { heading: string; text: string }[] = [{ heading: "", text: "" }];
    let fence: string | null = null;
    let opening = "";
    for (const line of text.split("\n")) {
        const ticks = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
        if (ticks && !fence) [fence, opening] = [ticks, line];
        else if (ticks && fence && ticks.startsWith(fence) && line.trim() === ticks) fence = null;
        else if (!fence && line.startsWith(`${marker} `)) {
            parts.push({ heading: line.slice(marker.length + 1).trim(), text: "" });
            continue;
        }
        parts[parts.length - 1].text += `${line}\n`;
    }
    if (fence) fail("A code block is opened but never closed. End it with a line that has only ```.", opening);
    return parts.map((p) => ({ ...p, text: p.text.trim() }));
}

/** `key: value` lines between two `---` lines, then Markdown sections that start with `# `. */
function parseFile(source: string, required: string[], optional: string[], sections: string[]) {
    const match = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) return fail("The file must start with its details between two lines of ---.", source.split("\n")[0]);
    const meta: Record<string, string> = {};
    for (const line of match[1].split("\n").filter((l) => l.trim())) {
        const [, key, value] = line.match(/^(\w+):\s*(.*)$/) ?? fail(`Cannot read this line at the top: "${line}". Write it as "name: value".`, line);
        if (![...required, ...optional].includes(key)) fail(`Unknown detail "${key}". Use: ${[...required, ...optional].join(", ")}.`, line);
        meta[key] = value.trim();
    }
    for (const key of required) if (!meta[key]) fail(`"${key}" is missing at the top of the file.`);

    const [intro, ...rest] = split(match[2], "#");
    const found: Record<string, string> = {};
    for (const { heading, text } of rest) {
        if (!sections.includes(heading)) fail(`Unknown section "# ${heading}". Use: ${sections.map((s) => `# ${s}`).join(", ") || "none"}. Inside the text, headings start with ##.`, `# ${heading}`);
        if (heading in found) fail(`The section "# ${heading}" appears twice.`);
        found[heading] = text;
    }
    return { meta, body: intro.text, sections: found };
}

const oneOf = <T extends string>(value: string, options: readonly T[], name: string): T =>
    options.find((o) => o === value) ?? fail(`"${name}" is "${value}". Use one of: ${options.join(", ")}.`, `${name}: ${value}`);

const bullets = (text: string, section: string) =>
    text.split("\n").filter((l) => l.trim()).map((line) => line.match(/^- (.+)$/)?.[1].trim() ?? fail(`Every line in "# ${section}" must start with "- ". This one does not: "${line}".`, line));

/** `- [x]` marks the right option, and `>` starts the explanation. Also used for ```check blocks. */
export function parseQuestion(question: string, text: string): QuizQuestion {
    const options: string[] = [];
    const why: string[] = [];
    let answer = -1;
    for (const line of text.split("\n").filter((l) => l.trim())) {
        const option = line.match(/^- \[([ xX])\] (.+)$/);
        if (option) {
            if (option[1] !== " ") {
                if (answer >= 0) fail(`"${question}" has more than one right answer.`, question);
                answer = options.length;
            }
            options.push(option[2].trim());
        } else if (line.startsWith(">")) why.push(line.slice(1).trim());
        else fail(`Cannot read this line under "${question}": "${line}". Options look like "- [ ] text" and the explanation like "> text".`, line);
    }
    if (!question) fail("A question has no text.");
    if (options.length < 2) fail(`"${question}" needs at least two options.`, question);
    if (new Set(options).size < options.length) fail(`"${question}" lists the same option twice.`, question);
    if (answer < 0) fail(`"${question}" has no right answer. Mark it with [x].`, question);
    if (!why.length) fail(`"${question}" has no explanation. Add a line that starts with ">".`, question);
    return { question, options, answer, why: why.join(" ") };
}

/** The question in a ```check block: its first line, then the options and the explanation. */
export function parseCheck(block: string) {
    const [question, ...rest] = block.trim().split("\n");
    return parseQuestion(question.trim(), rest.join("\n"));
}

function parseExercise(text: string, hints: string[]): Exercise {
    const code: Record<string, string> = {};
    const task = text.replace(/^```js (\w+)\n([\s\S]*?)\n?^```$/gm, (_, name: string, body: string) => {
        code[name] = body;
        return "";
    }).trim();
    for (const name of ["starter", "solution", "checks"]) if (!code[name]) fail(`"# Exercise" needs a code block that starts with \`\`\`js ${name}.`);
    if (!task) fail('"# Exercise" must say what to do before its first code block.');
    const checks = code.checks.split("\n").filter((l) => l.trim()).map((line): [string, unknown] => {
        const at = line.lastIndexOf(" // => ");
        if (at < 0) return fail(`Write each check as "call // => expected". This one is not: "${line}".`, line);
        try {
            return [line.slice(0, at).trim(), JSON.parse(line.slice(at + 7))];
        } catch {
            return fail(`The expected value must be JSON (use double quotes). This one is not: "${line.slice(at + 7)}".`, line);
        }
    });
    return { task, hints, starter: code.starter, solution: code.solution, checks };
}

function parseReference(line: string): Reference {
    const [kind, link, by, ...note] = line.split(" | ");
    const [, title, url] = link?.match(/^\[(.+)\]\((https:\/\/\S+)\)$/) ?? [];
    if ((kind !== "video" && kind !== "read") || !title || !by || !note.length) {
        return fail(`Write each source as "- video | [Title](https://…) | Author | Why it helps" (or "read"). This one is not: "${line}".`, line);
    }
    return { kind, title, url, by, note: note.join(" | ") };
}

export function parseLesson(slug: string, source: string): Lesson {
    const { meta, body, sections } = parseFile(source, ["title", "minutes"], ["keywords"], ["Objectives", "Exercise", "Hints", "Learn more"]);
    if (slug === "quiz") fail('A lesson cannot be called "quiz": that address is taken by the course quiz.');
    if (!/^[1-9]\d*$/.test(meta.minutes)) fail(`"minutes" must be a whole number, not "${meta.minutes}".`, `minutes: ${meta.minutes}`);
    if (!body) fail("The lesson has no text.");
    for (const [, block] of body.matchAll(/^```check\n([\s\S]*?)\n```$/gm)) parseCheck(block);
    for (const [, block] of body.matchAll(/^```widget\n([\s\S]*?)```$/gm)) {
        const name = block.trim();
        if (!isWidget(name)) fail(`There is no widget called "${name}". Use one of: ${WIDGET_NAMES.join(", ")}.`, name || "```widget");
    }
    if (!sections.Exercise) fail('The section "# Exercise" is missing.');
    const references = bullets(sections["Learn more"] ?? "", "Learn more").map(parseReference);
    for (const kind of ["video", "read"]) if (!references.some((r) => r.kind === kind)) fail(`"# Learn more" needs at least one "${kind}" source.`);
    return {
        slug,
        title: meta.title,
        minutes: Number(meta.minutes),
        ...(meta.keywords && { keywords: meta.keywords }),
        objectives: bullets(sections.Objectives ?? "", "Objectives"),
        body,
        exercise: parseExercise(sections.Exercise, bullets(sections.Hints ?? "", "Hints")),
        references,
    };
}

export function parseCourse(slug: string, source: string, lessons: Lesson[]): Course {
    const { meta, body, sections } = parseFile(source, ["title", "topic", "level", "description", "tags"], [], ["Quiz"]);
    if (body) fail("Text before the # Quiz section is never shown. Put it in the description or in a lesson.");
    if (!lessons.length) fail("The course has no lessons.");
    const quiz = split(sections.Quiz ?? "", "##").slice(1).map((q) => parseQuestion(q.heading, q.text));
    if (!quiz.length) fail('The section "# Quiz" is missing or has no questions. Each question starts with "## ".');
    return {
        slug,
        title: meta.title,
        topic: meta.topic,
        level: oneOf(meta.level, LEVELS, "level"),
        description: meta.description,
        tags: list(meta.tags),
        lessons,
        quiz,
    };
}

export function parseInterviewQuestion(id: string, source: string): InterviewQuestion {
    const { meta, body } = parseFile(source, ["question", "round", "difficulty"], ["keywords"], []);
    if (!body) fail("The answer is missing.");
    return {
        id,
        round: oneOf(meta.round, ROUNDS, "round"),
        difficulty: oneOf(meta.difficulty, DIFFICULTIES, "difficulty"),
        question: meta.question,
        ...(meta.keywords && { keywords: meta.keywords }),
        answer: body,
    };
}

export function parsePaper(id: string, source: string): Paper {
    const { meta, body, sections } = parseFile(source, ["title", "authors", "year", "tags"], ["keywords"], ["Remember"]);
    if (!/^\d{4}$/.test(meta.year)) fail(`"year" must have four digits, not "${meta.year}".`, `year: ${meta.year}`);
    if (!body || !sections.Remember) fail('Write the summary first, then a "# Remember" section.');
    return {
        id,
        title: meta.title,
        authors: meta.authors,
        year: Number(meta.year),
        tags: list(meta.tags),
        ...(meta.keywords && { keywords: meta.keywords }),
        summary: body,
        takeaway: sections.Remember,
    };
}

export function parseGuide(id: string, source: string): Guide {
    const { meta, body } = parseFile(source, ["title", "type", "description", "hours", "tags", "needs"], [], []);
    const steps = split(body, "##").slice(1).map(({ heading, text }) => {
        const [detail, done] = text.split(/^> Done when: /m);
        if (!detail?.trim() || !done) fail(`The step "${heading}" needs a text, then a line that starts with "> Done when: ".`, `## ${heading}`);
        return { title: heading, detail: detail.trim(), done: done.trim() };
    });
    if (!steps.length) fail('The project has no steps. Each step starts with "## ".');
    return {
        id,
        title: meta.title,
        type: oneOf(meta.type, PROJECT_TYPES, "type"),
        description: meta.description,
        hours: meta.hours,
        tags: list(meta.tags),
        needs: meta.needs,
        steps,
    };
}
