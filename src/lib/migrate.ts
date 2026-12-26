/* Converts what older versions saved in the browser. Version 0 stored lessons by position and exercises by title. */
import { LEGACY_LESSONS } from "./content/legacy-lessons.ts";
import { slugify } from "./content/parse.ts";
import { withCompletion, type CourseProgress } from "./progress.ts";

type Saved = Record<string, unknown>;

/* A save can be incomplete or damaged. One bad field must not throw, because the whole save would then be lost. */
const record = (value: unknown): Saved => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Saved) : {});
const array = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const number = (value: unknown) => (typeof value === "number" ? value : 0);

/** Leaves out the named fields that are not arrays, so the store uses its defaults for them. */
const withArrays = (saved: Saved, names: string[]) => Object.fromEntries(Object.entries(saved).filter(([name, value]) => !names.includes(name) || Array.isArray(value)));

const LESSON_IDS = new Map(Object.entries(LEGACY_LESSONS).flatMap(([course, lessons]) => lessons.map((l) => [l, `${course}/${l}`])));

/** Keeps IDs that are already in the new form, in case a save is converted twice. */
const lessonId = (title: unknown) => (typeof title !== "string" ? undefined : title.includes("/") ? title : LESSON_IDS.get(slugify(title)));

export function migrateLearner(saved: unknown): Saved {
    const { courses, solved, ...rest } = record(saved);
    return {
        ...withArrays(rest, ["marked", "practiced", "activities"]),
        courses: Object.fromEntries(
            Object.entries(record(courses)).map(([slug, value]) => {
                const old = record(value);
                const legacy = LEGACY_LESSONS[slug] ?? [];
                const progress: CourseProgress = {
                    ...old,
                    lessons: array(old.lessons).flatMap((l) => (typeof l === "string" ? l : legacy[l as number] ?? [])),
                    scores: (array(old.scores) as CourseProgress["scores"]).filter((s) => typeof s?.score === "number"),
                    lastAt: number(old.lastAt),
                };
                return [slug, withCompletion({ lessons: legacy.map((l) => ({ slug: l })) }, progress)];
            })
        ),
        solved: array(solved).flatMap((title) => lessonId(title) ?? []),
    };
}

export function migrateWorkspace(saved: unknown): Saved {
    const { drafts, ...rest } = record(saved);
    return {
        ...withArrays(rest, ["projects", "files", "cells"]),
        drafts: Object.fromEntries(Object.entries(record(drafts)).flatMap(([title, code]) => (lessonId(title) && typeof code === "string" ? [[lessonId(title), code]] : []))),
    };
}
