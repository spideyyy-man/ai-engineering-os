/* Everything shown on Roadmap, Analytics and Profile is derived here from what the learner did. */

export type ActivityKind = "lesson" | "quiz" | "interview" | "lab" | "project";

export interface Activity {
    at: number;
    kind: ActivityKind;
    label: string;
    minutes: number;
}

export interface CourseProgress {
    lessons: number[];
    scores: { at: number; score: number }[];
    lastAt: number;
}

export type CourseStatus = "new" | "started" | "completed";
export type NodeState = "locked" | "available" | "in-progress" | "done";

export const PASS_SCORE = 60;

const XP: Record<ActivityKind, number> = { lesson: 20, quiz: 30, interview: 5, lab: 10, project: 50 };

export const bestScore = (progress?: CourseProgress) => Math.max(0, ...(progress?.scores ?? []).map((s) => s.score));

export function courseStatus(lessonCount: number, progress?: CourseProgress): CourseStatus {
    if (!progress) return "new";
    return progress.lessons.length >= lessonCount && bestScore(progress) >= PASS_SCORE ? "completed" : "started";
}

export const lessonPercent = (lessonCount: number, progress?: CourseProgress) =>
    Math.round((100 * (progress?.lessons.length ?? 0)) / lessonCount);

/** Half from lessons finished, half from the best quiz score. */
export const mastery = (lessonCount: number, progress?: CourseProgress) =>
    Math.round((lessonPercent(lessonCount, progress) + bestScore(progress)) / 2);

export function nodeState(
    node: { id: string; requires: string[]; course?: string },
    marked: string[],
    status: (course: string) => CourseStatus,
    nodes: { id: string; course?: string }[]
): NodeState {
    const isDone = (n: { id: string; course?: string }) =>
        marked.includes(n.id) || (!!n.course && status(n.course) === "completed");
    if (isDone(node)) return "done";
    if (node.course && status(node.course) === "started") return "in-progress";
    return node.requires.every((id) => nodes.some((n) => n.id === id && isDone(n))) ? "available" : "locked";
}

export function dayKey(time: number | Date) {
    const d = new Date(time);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Midnight `days` before `now`, by calendar day so clock changes do not shift it. */
function daysBefore(now: number, days: number) {
    const d = new Date(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - days);
}

/** Days in a row with activity, ending today, or yesterday if today has none yet. */
export function streak(activities: Activity[], now: number) {
    const active = new Set(activities.map((a) => dayKey(a.at)));
    const start = active.has(dayKey(now)) ? 0 : 1;
    let length = 0;
    while (active.has(dayKey(daysBefore(now, start + length)))) length++;
    return length;
}

/** One entry per day, oldest first, starting on a Sunday and ending today. */
export function dailyCounts(activities: Activity[], now: number, weeks: number) {
    const counts = new Map<string, number>();
    for (const a of activities) counts.set(dayKey(a.at), (counts.get(dayKey(a.at)) ?? 0) + 1);
    const total = (weeks - 1) * 7 + new Date(now).getDay() + 1;
    return Array.from({ length: total }, (_, i) => {
        const day = dayKey(daysBefore(now, total - 1 - i));
        return { day, count: counts.get(day) ?? 0 };
    });
}

export function weeklyMinutes(activities: Activity[], now: number, weeks: number) {
    const weekday = new Date(now).getDay();
    return Array.from({ length: weeks }, (_, i) => {
        const back = weekday + 7 * (weeks - 1 - i);
        const from = daysBefore(now, back);
        const to = daysBefore(now, back - 7);
        const minutes = activities
            .filter((a) => a.at >= from.getTime() && a.at < to.getTime())
            .reduce((sum, a) => sum + a.minutes, 0);
        return { week: `${from.getMonth() + 1}/${from.getDate()}`, minutes };
    });
}

/** Repeating the same thing earns XP once. */
export function totalXp(activities: Activity[]) {
    const unique = new Map(activities.map((a) => [`${a.kind}:${a.label}`, a.kind]));
    return [...unique.values()].reduce((sum, kind) => sum + XP[kind], 0);
}

/** Level n starts at 50 * (n - 1)^2 XP. */
export function levelFor(xp: number) {
    const level = Math.floor(Math.sqrt(xp / 50)) + 1;
    const from = 50 * (level - 1) ** 2;
    const to = 50 * level ** 2;
    return { level, next: to, percent: Math.round((100 * (xp - from)) / (to - from)) };
}
