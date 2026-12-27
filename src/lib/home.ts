/* What the home page works out from the learner's progress. */
import { courseStatus, dayKey, type Activity, type CourseProgress } from "./progress.ts";

/** Minutes studied on each of the last `days` days, ending today. */
export function minutesByDay(activities: Activity[], now: number, days: number) {
    const today = new Date(now);
    const minutes = new Map<string, number>();
    for (const a of activities) minutes.set(dayKey(a.at), (minutes.get(dayKey(a.at)) ?? 0) + a.minutes);
    return Array.from({ length: days }, (_, i) => {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - i));
        return { date, minutes: minutes.get(dayKey(date)) ?? 0 };
    });
}

type WithLessons = { slug: string; lessons: { slug: string }[] };

/** Courses under way, last studied first. */
export const activeCourses = <C extends WithLessons>(catalog: C[], progress: Record<string, CourseProgress>) =>
    catalog
        .filter((c) => courseStatus(c, progress[c.slug]) === "started")
        .sort((a, b) => progress[b.slug].lastAt - progress[a.slug].lastAt);

/** The first new course after the one studied last, or the first new one of all. */
export function suggestCourse<C extends WithLessons>(catalog: C[], progress: Record<string, CourseProgress>) {
    const lastAt = (c: C) => progress[c.slug]?.lastAt ?? 0;
    const latest = catalog.reduce((best, c, i) => (lastAt(c) > lastAt(catalog[best]) ? i : best), 0);
    const isNew = (c: C) => !progress[c.slug];
    return catalog.slice(latest).find(isNew) ?? catalog.find(isNew);
}
