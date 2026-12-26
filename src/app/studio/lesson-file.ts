import { COURSE_FILES } from "@/lib/content/generated/files";
import { ContentError, nextNumber, parseLesson, problemLine, slugify, slugOf } from "@/lib/content/parse";
import { EXAMPLE_NOTE } from "@/lib/content/templates";
import type { Lesson } from "@/lib/content/types";

const REPOSITORY = "https://github.com/spideyyy-man/ai-engineering-os";
/* GitHub does not document its limit for addresses. Signing in also puts the address inside another one, so stay well below 8,000. */
const LONGEST_URL = 6000;

export interface Problem {
    message: string;
    line?: number;
}

export interface CheckedLesson {
    lesson?: Lesson;
    problem?: Problem;
}

/** The same check as `npm run content`. It stops at the first problem. */
export function checkLesson(source: string): CheckedLesson {
    try {
        return { lesson: parseLesson("draft", source) };
    } catch (error) {
        if (!(error instanceof ContentError)) throw error;
        return { problem: { message: error.message, line: problemLine(source, error) } };
    }
}

export const titleOf = (source: string) => source.match(/^title:[ \t]*(.+)$/m)?.[1].trim() ?? "";

/** The text of the lesson, also when something else in the file is not right yet. */
export const bodyOf = (source: string) =>
    source.replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---(?:\n|$)/, "").split(/^# (?:Objectives|Exercise|Hints|Learn more)\s*$/m)[0].trim();

/** Where the file goes, or why it cannot go there. */
export function lessonPath(course: string, after: string | null, title: string): { path?: string; reason?: string } {
    const { folder, files } = COURSE_FILES.find((c) => c.course === course)!;
    const slug = slugify(title);
    if (!slug) return { reason: "Give the lesson a title with at least one letter or digit." };
    if (slug === "quiz") return { reason: "A lesson cannot be called “Quiz”: that address is taken." };
    if (files.some((f) => slugOf(f) === slug)) return { reason: `This course already has a lesson with the address “${slug}”. Choose another title.` };
    const number = nextNumber(files, 2, after ?? undefined);
    if (!number) return { reason: "There is no free number at this position. Choose another position." };
    return { path: `content/courses/${folder}/${number}-${slug}.md` };
}

/** The page on GitHub that creates the file. A long lesson does not fit in the address, so it has to be pasted. */
export function proposal(path: string, source: string): { url: string; complete: boolean } {
    const url = `${REPOSITORY}/new/main?${new URLSearchParams({ filename: path })}`;
    const full = `${url}&${new URLSearchParams({ value: source })}`;
    return full.length <= LONGEST_URL ? { url: full, complete: true } : { url, complete: false };
}

export const hasExample = (source: string) => source.includes(EXAMPLE_NOTE);

/** Where a snippet goes for a cursor at `cursor`: on its own lines, in the text of the lesson, and never inside a code block. */
export function placeSnippet(source: string, cursor: number, snippet: string): { at: number; insert: string } {
    const lines = source.split("\n");
    const isFence = (line: string) => /^\s*```/.test(line);
    const first = lines[0] === "---" ? lines.indexOf("---", 1) + 1 : 0;
    const section = lines.findIndex((l, i) => i >= first && /^# (Objectives|Exercise|Hints|Learn more)\s*$/.test(l));
    let last = (section < 0 ? lines.length : section) - 1;
    while (last > first && !lines[last].trim()) last--;
    let line = source.slice(0, cursor).split("\n").length - 1;
    if (line < first || line > last) line = last;
    if (lines.slice(first, line).filter(isFence).length % 2) while (line < last && !isFence(lines[line])) line++;
    else if (isFence(lines[line])) do line++; while (line < last && !isFence(lines[line]));
    /* A paragraph, list or table is one block: go to its end. */
    while (line < last && lines[line].trim() && lines[line + 1].trim()) line++;
    const at = lines.slice(0, line + 1).join("\n").length;
    return { at, insert: `\n\n${snippet}${lines[line + 1]?.trim() ? "\n" : ""}` };
}
