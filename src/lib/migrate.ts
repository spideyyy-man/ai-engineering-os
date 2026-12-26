/* Converts what older versions saved in the browser. Version 0 stored lessons by position and exercises by title. */
import { LEGACY_LESSONS } from "./content/legacy-lessons.ts";
import { slugify } from "./content/parse.ts";
import { withCompletion, type CourseProgress } from "./progress.ts";

type Saved = Record<string, unknown>;

const LESSON_IDS = new Map(Object.entries(LEGACY_LESSONS).flatMap(([course, lessons]) => lessons.map((l) => [l, `${course}/${l}`])));

const lessonId = (title: string) => LESSON_IDS.get(slugify(title));

export function migrateLearner(saved: unknown): Saved {
    const { courses = {}, solved = [], ...rest } = saved as { courses?: Record<string, Omit<CourseProgress, "lessons"> & { lessons: number[] }>; solved?: string[] };
    return {
        ...rest,
        courses: Object.fromEntries(
            Object.entries(courses).map(([slug, c]) => {
                const lessons = LEGACY_LESSONS[slug] ?? [];
                return [slug, withCompletion({ lessons: lessons.map((l) => ({ slug: l })) }, { ...c, lessons: c.lessons.flatMap((i) => lessons[i] ?? []) })];
            })
        ),
        solved: solved.flatMap((title) => lessonId(title) ?? []),
    };
}

export function migrateWorkspace(saved: unknown): Saved {
    const { drafts = {}, ...rest } = saved as { drafts?: Record<string, string> };
    return { ...rest, drafts: Object.fromEntries(Object.entries(drafts).flatMap(([title, code]) => (lessonId(title) ? [[lessonId(title), code]] : []))) };
}
