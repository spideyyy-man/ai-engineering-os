import { create } from "zustand";
import { persist } from "zustand/middleware";
import { dayKey, type Activity, type CourseProgress } from "@/lib/progress";

interface LearnerState {
    name: string;
    courses: Record<string, CourseProgress>;
    /** Roadmap topics marked as known by hand. */
    marked: string[];
    /** Exercises solved, by lesson title. */
    solved: string[];
    /** Interview question IDs. */
    practiced: string[];
    activities: Activity[];
    setName: (name: string) => void;
    completeLesson: (slug: string, index: number, title: string, minutes: number) => void;
    recordQuiz: (slug: string, title: string, score: number) => void;
    solve: (title: string) => void;
    toggleMarked: (id: string) => void;
    togglePracticed: (id: string, question: string) => void;
    /** Logs a lab or project once a day. */
    log: (kind: "lab" | "project", label: string) => void;
}

const emptyCourse: CourseProgress = { lessons: [], scores: [], lastAt: 0 };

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
            activities: [],
            setName: (name) => set({ name }),
            completeLesson: (slug, index, title, minutes) =>
                set((s) => {
                    const course = s.courses[slug] ?? emptyCourse;
                    if (course.lessons.includes(index)) return s;
                    const at = Date.now();
                    return {
                        courses: { ...s.courses, [slug]: { ...course, lessons: [...course.lessons, index], lastAt: at } },
                        activities: [...s.activities, { at, kind: "lesson", label: title, minutes }],
                    };
                }),
            recordQuiz: (slug, title, score) =>
                set((s) => {
                    const course = s.courses[slug] ?? emptyCourse;
                    const at = Date.now();
                    return {
                        courses: { ...s.courses, [slug]: { ...course, scores: [...course.scores, { at, score }], lastAt: at } },
                        activities: [...s.activities, { at, kind: "quiz", label: `${title} quiz`, minutes: 5 }],
                    };
                }),
            solve: (title) =>
                set((s) =>
                    s.solved.includes(title)
                        ? s
                        : { solved: [...s.solved, title], activities: [...s.activities, { at: Date.now(), kind: "exercise", label: title, minutes: 10 }] }
                ),
            toggleMarked: (id) => set((s) => ({ marked: toggle(s.marked, id) })),
            togglePracticed: (id, question) =>
                set((s) => {
                    const isNew = !s.practiced.includes(id) && !s.activities.some((a) => a.kind === "interview" && a.label === question);
                    return {
                        practiced: toggle(s.practiced, id),
                        activities: isNew
                            ? [...s.activities, { at: Date.now(), kind: "interview", label: question, minutes: 3 }]
                            : s.activities,
                    };
                }),
            log: (kind, label) =>
                set((s) => {
                    const at = Date.now();
                    if (s.activities.some((a) => a.label === label && a.kind === kind && dayKey(a.at) === dayKey(at))) return s;
                    return { activities: [...s.activities, { at, kind, label, minutes: 5 }] };
                }),
        }),
        { name: "aios-learner" }
    )
);
