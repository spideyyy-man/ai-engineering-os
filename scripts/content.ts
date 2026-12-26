/*
 * npm run content                                   check and compile everything in /content
 * npm run new:lesson -- <course> "<title>"          start a lesson at the end of a course
 * npm run new:course -- "<title>"                   start a course with one lesson
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compileContent } from "../src/lib/content/compile.ts";
import { ContentError, slugify, slugOf } from "../src/lib/content/parse.ts";
import { courseTemplate, lessonTemplate } from "../src/lib/content/templates.ts";

const ROOT = join("content", "courses");
const [command, ...args] = process.argv.slice(2);

function stop(message: string): never {
    console.error(message);
    process.exit(1);
}

/** Numbers go up in tens, which leaves room to put something in between. */
function next(dir: string, digits: number) {
    const numbers = readdirSync(dir).map((name) => Number(name.match(/^(\d+)-/)?.[1] ?? 0));
    return String(Math.floor(Math.max(0, ...numbers) / 10) * 10 + 10).padStart(digits, "0");
}

function create(path: string, text: string) {
    writeFileSync(path, text, { flag: "wx" });
    console.log(`Created ${path}`);
}

if (command === "new-lesson") {
    const [course, title] = args;
    const courses = readdirSync(ROOT).filter((dir) => existsSync(join(ROOT, dir, "course.md")));
    const folder = courses.find((dir) => slugOf(dir) === course);
    if (!folder || !title) stop(`Usage: npm run new:lesson -- <course> "<title>"\n\nCourses:\n${courses.map((dir) => `  ${slugOf(dir)}`).join("\n")}`);
    if (!slugify(title)) stop("The title needs at least one letter or digit.");
    const dir = join(ROOT, folder);
    if (readdirSync(dir).some((name) => slugOf(name) === slugify(title))) stop(`${course} already has a lesson called "${title}".`);
    create(join(dir, `${next(dir, 2)}-${slugify(title)}.md`), lessonTemplate(title));
    console.log(`\nWrite it, then see it with: npm run dev\nhttp://localhost:3000/courses/${course}/${slugify(title)}`);
} else if (command === "new-course") {
    const [title] = args;
    const slug = slugify(title ?? "");
    if (!slug) stop('Usage: npm run new:course -- "<title>"');
    if (readdirSync(ROOT).some((dir) => slugOf(dir) === slug)) stop(`There is already a course called "${title}".`);
    const dir = join(ROOT, `${next(ROOT, 3)}-${slug}`);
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
