import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CATALOG } from "@/lib/content/generated/catalog";
import { reviewCard, type Card } from "@/lib/review";
import { migrateLearner } from "@/lib/migrate";
import { dayKey, withCompletion, type Activity, type CourseProgress } from "@/lib/progress";

/** How well the learner answered an interview question, in their own judgement. */
export type Rating = "missed" | "partly" | "solid";

interface LearnerState {
    name: string;
    courses: Record<string, CourseProgress>;
    /** Roadmap topics marked as known by hand. */
    marked: string[];
    /** Exercises solved, as "course/lesson". */
    solved: string[];
    /** Interview question IDs. */
    practiced: string[];
    /** The latest rating of each practised question, by question ID. */
    ratings: Record<string, Rating>;
    activities: Activity[];
    /** Questions seen so far and when each is due again, by question ID (see lib/review.ts). */
    cards: Record<string, Card>;
    /** The learner's own notes, by "course/lesson". */
    notes: Record<string, string>;
    /** Saved lessons, as "course/lesson". */
    bookmarks: string[];
    /** Minutes to study each day. */
    goal: number;
    setName: (name: string) => void;
    completeLesson: (course: string, lesson: { slug: string; title: string; minutes: number }) => void;
    /** Also schedules every question for review. */
    recordQuiz: (slug: string, title: string, results: { id: string; correct: boolean }[]) => void;
    solve: (lessonId: string, title: string) => void;
    answer: (questionId: string, correct: boolean) => void;
    setNote: (lessonId: string, text: string) => void;
    toggleBookmark: (lessonId: string) => void;
    setGoal: (minutes: number) => void;
    toggleMarked: (id: string) => void;
    /** Marks an interview question as practised. */
    rate: (id: string, question: string, rating: Rating) => void;
    /** Logs a lab or project once a day. */
    log: (kind: "lab" | "project" | "review", label: string) => void;
}

const emptyCourse: CourseProgress = { lessons: [], scores: [], lastAt: 0 };

const save = (slug: string, progress: CourseProgress) => {
    const course = CATALOG.find((c) => c.slug === slug);
    return course ? withCompletion(course, progress) : progress;
};

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** What the learner has done, saved in this browser. */
export const useLearnerStore = create<LearnerState>()(
    persist(
        (set) => ({
            name: "",
            courses: {},
            marked: [],
            solved: [],
            practiced: [],
            ratings: {},
            activities: [],
            cards: {},
            notes: {},
            bookmarks: [],
            goal: 15,
            setName: (name) => set({ name }),
            completeLesson: (slug, { slug: lesson, title, minutes }) =>
                set((s) => {
                    const course = s.courses[slug] ?? emptyCourse;
                    if (course.lessons.includes(lesson)) return s;
                    const at = Date.now();
                    return {
                        courses: { ...s.courses, [slug]: save(slug, { ...course, lessons: [...course.lessons, lesson], lastAt: at }) },
                        activities: [...s.activities, { at, kind: "lesson", label: title, minutes }],
                    };
                }),
            recordQuiz: (slug, title, results) =>
                set((s) => {
                    const score = Math.round((100 * results.filter((r) => r.correct).length) / results.length);
                    const course = s.courses[slug] ?? emptyCourse;
                    const at = Date.now();
                    return {
                        courses: { ...s.courses, [slug]: save(slug, { ...course, scores: [...course.scores, { at, score }], lastAt: at }) },
                        cards: { ...s.cards, ...Object.fromEntries(results.map((r) => [r.id, reviewCard(s.cards[r.id], r.correct, at)])) },
                        activities: [...s.activities, { at, kind: "quiz", label: `${title} quiz`, minutes: 5 }],
                    };
                }),
            solve: (lessonId, title) =>
                set((s) =>
                    s.solved.includes(lessonId)
                        ? s
                        : { solved: [...s.solved, lessonId], activities: [...s.activities, { at: Date.now(), kind: "exercise", label: title, minutes: 10 }] }
                ),
            answer: (id, correct) => set((s) => ({ cards: { ...s.cards, [id]: reviewCard(s.cards[id], correct, Date.now()) } })),
            setNote: (id, text) =>
                set((s) => {
                    const notes = { ...s.notes, [id]: text };
                    if (!text.trim()) delete notes[id];
                    return { notes };
                }),
            toggleBookmark: (id) => set((s) => ({ bookmarks: toggle(s.bookmarks, id) })),
            setGoal: (goal) => set({ goal }),
            toggleMarked: (id) => set((s) => ({ marked: toggle(s.marked, id) })),
            rate: (id, question, rating) =>
                set((s) => {
                    const ratings = { ...s.ratings, [id]: rating };
                    if (s.practiced.includes(id)) return { ratings };
                    return {
                        ratings,
                        practiced: [...s.practiced, id],
                        activities: [...s.activities, { at: Date.now(), kind: "interview", label: question, minutes: 3 }],
                    };
                }),
            log: (kind, label) =>
                set((s) => {
                    const at = Date.now();
                    if (s.activities.some((a) => a.label === label && a.kind === kind && dayKey(a.at) === dayKey(at))) return s;
                    return { activities: [...s.activities, { at, kind, label, minutes: 5 }] };
                }),
        }),
        { name: "aios-learner", version: 1, migrate: (saved) => migrateLearner(saved) as unknown as LearnerState }
    )
);
