/* Reads /content, checks it, and writes typed modules to src/lib/content/generated. Runs in Node.js only. */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, watch, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ContentError, problemLine, parseCourse, parseGuide, parseInterviewQuestion, parseLesson, parsePaper, slugOf } from "./parse.ts";
import { courseQuestions } from "./questions.ts";
import { DIFFICULTIES, ROUNDS, type CourseFiles, type CourseMeta } from "./types.ts";

export const CONTENT = "content";
const OUT = "src/lib/content/generated";

/** By number first, so 5-x comes before 10-x. */
const names = (dir: string) => readdirSync(dir).filter((n) => !n.startsWith(".")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
const files = (dir: string) => names(dir).filter((n) => n.endsWith(".md") && n !== "README.md");

export function readContent() {
    const errors: string[] = [];
    const read = <T>(path: string, parse: (source: string) => T): T[] => {
        const source = readFileSync(path, "utf8");
        try {
            return [parse(source)];
        } catch (error) {
            if (!(error instanceof ContentError)) throw error;
            const line = problemLine(source, error);
            errors.push(`${path}${line ? `:${line}` : ""}: ${error.message}`);
            return [];
        }
    };
    const unique = (where: string, slugs: string[]) =>
        slugs.filter((s, i) => slugs.indexOf(s) !== i).forEach((s) => errors.push(`${where}: "${s}" is used twice.`));

    const root = join(CONTENT, "courses");
    const courses = names(root).filter((dir) => statSync(join(root, dir)).isDirectory()).flatMap((dir) => {
        const path = join(root, dir);
        const lessonFiles = files(path).filter((n) => n !== "course.md");
        unique(path, lessonFiles.map(slugOf));
        const lessons = lessonFiles.flatMap((n) => read(join(path, n), (s) => parseLesson(slugOf(n), s)));
        if (!existsSync(join(path, "course.md"))) {
            errors.push(`${path}: course.md is missing.`);
            return [];
        }
        /* A course whose lessons are all broken has already been reported. */
        return lessons.length || !lessonFiles.length ? read(join(path, "course.md"), (s) => parseCourse(slugOf(dir), s, lessons)) : [];
    });
    unique(root, courses.map((c) => c.slug));

    const all = <T>(dir: string, parse: (id: string, source: string) => T) => {
        const path = join(CONTENT, dir);
        unique(path, files(path).map(slugOf));
        return files(path).flatMap((n) => read(join(path, n), (s) => parse(slugOf(n), s)));
    };
    const rank = <T>(order: readonly T[], value: T) => order.indexOf(value);
    const questions = all("interview", parseInterviewQuestion).sort(
        (a, b) => rank(ROUNDS, a.round) - rank(ROUNDS, b.round) || rank(DIFFICULTIES, a.difficulty) - rank(DIFFICULTIES, b.difficulty)
    );
    const papers = all("papers", parsePaper).sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
    const guides = all("projects", parseGuide);

    if (errors.length) throw new ContentError(`${errors.length} problem${errors.length > 1 ? "s" : ""} in /content:\n\n- ${errors.join("\n- ")}\n`);
    return { courses, questions, papers, guides };
}

export function compileContent() {
    const { courses, questions, papers, guides } = readContent();
    const catalog: CourseMeta[] = courses.map((c) => ({
        slug: c.slug, title: c.title, topic: c.topic, level: c.level, description: c.description, tags: c.tags,
        lessons: c.lessons.map(({ slug, title, minutes, keywords }) => ({ slug, title, minutes, keywords })),
        questions: courseQuestions(c).map((q) => q.id.slice(c.slug.length + 1)),
    }));
    /* The studio needs the numbers in the file names to put a new lesson in the right place. */
    const folders: CourseFiles[] = names(join(CONTENT, "courses"))
        .filter((dir) => dir !== "README.md")
        .map((dir) => ({ course: slugOf(dir), folder: dir, files: files(join(CONTENT, "courses", dir)).filter((n) => n !== "course.md") }));
    mkdirSync(OUT, { recursive: true });
    const write = (name: string, constant: string, type: string, data: unknown) => {
        const path = join(OUT, `${name}.ts`);
        const text = `/* Generated from /content by "npm run content". Do not edit. */\nimport type { ${type} } from "../types.ts";\n\nexport const ${constant}: ${type}[] = ${JSON.stringify(data, null, 1)};\n`;
        /* Writing an unchanged file would reload the page in development. */
        if (!existsSync(path) || readFileSync(path, "utf8") !== text) writeFileSync(path, text);
    };
    write("catalog", "CATALOG", "CourseMeta", catalog);
    write("files", "COURSE_FILES", "CourseFiles", folders);
    write("courses", "COURSES", "Course", courses);
    write("interview", "QUESTIONS", "InterviewQuestion", questions);
    write("papers", "PAPERS", "Paper", papers);
    write("guides", "GUIDES", "Guide", guides);
    return { courses: courses.length, lessons: courses.reduce((n, c) => n + c.lessons.length, 0), questions: questions.length, papers: papers.length, projects: guides.length };
}

/** Recompiles after each save, so the page in `npm run dev` shows the new text. Keeps the last good version on errors. */
export function watchContent() {
    let timer: NodeJS.Timeout;
    const start = () => {
        const watcher = watch(CONTENT, { recursive: true }, () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                /* On Linux, a file that an editor replaces is no longer watched, so start again after each save. */
                watcher.close();
                start();
                try {
                    compileContent();
                } catch (error) {
                    console.error(`\n${(error as Error).message}`);
                }
            }, 100);
        });
        watcher.on("error", (error) => console.error(`\nStopped watching /content: ${error.message}`)).unref();
    };
    start();
}
