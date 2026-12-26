/*
 * npm run content                                   check and compile everything in /content
 * npm run new:lesson -- <course> "<title>"          start a lesson at the end of a course
 *                       … --after <lesson>          or after another lesson
 * npm run new:course -- "<title>"                   start a course with one lesson
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { compileContent } from "../src/lib/content/compile.ts";
import { ContentError, nextNumber, slugify, slugOf } from "../src/lib/content/parse.ts";
import { courseTemplate, lessonTemplate } from "../src/lib/content/templates.ts";

const ROOT = join("content", "courses");

function stop(message: string): never {
    console.error(message);
    process.exit(1);
}

function readArguments() {
    try {
        return parseArgs({ allowPositionals: true, options: { after: { type: "string" } } });
    } catch (error) {
        return stop((error as Error).message);
    }
}

const { values: { after }, positionals: [command, ...args] } = readArguments();

function create(path: string, text: string) {
    writeFileSync(path, text, { flag: "wx" });
    console.log(`Created ${path}`);
}

if (command === "new-lesson") {
    const [course, title] = args;
    const courses = readdirSync(ROOT).filter((dir) => existsSync(join(ROOT, dir, "course.md")));
    const folder = courses.find((dir) => slugOf(dir) === course);
    if (!folder || !title) stop(`Usage: npm run new:lesson -- <course> "<title>" [--after <lesson>]\n\nCourses:\n${courses.map((dir) => `  ${slugOf(dir)}`).join("\n")}`);
    if (!slugify(title)) stop("The title needs at least one letter or digit.");
    const dir = join(ROOT, folder);
    if (readdirSync(dir).some((name) => slugOf(name) === slugify(title))) stop(`${course} already has a lesson called "${title}".`);
    const previous = after === undefined ? undefined : readdirSync(dir).find((name) => name !== "course.md" && slugOf(name) === after);
    if (after !== undefined && !previous) stop(`${course} has no lesson "${after}". Use one of: ${readdirSync(dir).filter((name) => name.endsWith(".md") && name !== "course.md").map(slugOf).join(", ")}.`);
    const number = nextNumber(readdirSync(dir), 2, previous);
    if (!number) stop(`There is no free number between ${previous} and the file after it. Give the files after it higher numbers first, for example in tens. Their addresses and the learners' progress stay the same.`);
    create(join(dir, `${number}-${slugify(title)}.md`), lessonTemplate(title));
    console.log(`\nWrite it, then see it with: npm run dev\nhttp://localhost:3000/courses/${course}/${slugify(title)}\n\nThen add a question about it to the quiz in ${join(dir, "course.md")}`);
} else if (command === "new-course") {
    const [title] = args;
    const slug = slugify(title ?? "");
    if (!slug) stop('Usage: npm run new:course -- "<title>"');
    if (readdirSync(ROOT).some((dir) => slugOf(dir) === slug)) stop(`There is already a course called "${title}".`);
    const dir = join(ROOT, `${nextNumber(readdirSync(ROOT), 3)}-${slug}`);
    mkdirSync(dir);
    create(join(dir, "course.md"), courseTemplate(title));
    create(join(dir, "10-first-lesson.md"), lessonTemplate("First lesson"));
    console.log(`\nAdd it to the roadmap in src/lib/content/roadmap.ts, then see it with: npm run dev\nhttp://localhost:3000/courses/${slug}`);
}

try {
    const counts = compileContent();
    console.log(`Content is fine: ${Object.entries(counts).map(([name, n]) => `${n} ${name}`).join(", ")}.`);
} catch (error) {
    if (!(error instanceof ContentError)) throw error;
    stop(error.message);
}
