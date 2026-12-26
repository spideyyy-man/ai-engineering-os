export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export const ROUNDS = ["Coding", "Theory", "System design", "AI-specific", "Behavioral"] as const;
export const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;
export const PROJECT_TYPES = ["Mini project", "Production", "Research", "Open source"] as const;

export type Level = (typeof LEVELS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface QuizQuestion {
    question: string;
    options: string[];
    answer: number;
    /** Shown after answering. */
    why: string;
}

/** A JavaScript exercise, checked in the browser by lib/exercise.ts. */
export interface Exercise {
    task: string;
    /** Shown one at a time, from a nudge to nearly the answer. */
    hints: string[];
    starter: string;
    solution: string;
    /** Two Python expressions: one that calls the learner's code, and the value it must give. */
    checks: [call: string, expected: string][];
}

export interface Reference {
    kind: "video" | "read";
    title: string;
    by: string;
    url: string;
    note: string;
}

/** What lists and navigation need. Small enough to ship with every page. */
export interface LessonMeta {
    /** From the file name. Progress is saved under it, so do not rename a published lesson. */
    slug: string;
    title: string;
    minutes: number;
    /** Other words people use for this topic, for search and the tutor. */
    keywords?: string;
}

export interface Lesson extends LessonMeta {
    /** Each completes the sentence "After this lesson you can…". */
    objectives: string[];
    /** Markdown, rendered by components/shared/markdown.tsx */
    body: string;
    exercise: Exercise;
    references: Reference[];
}

interface CourseBase {
    slug: string;
    title: string;
    topic: string;
    level: Level;
    description: string;
    tags: string[];
}

export interface CourseMeta extends CourseBase {
    lessons: LessonMeta[];
    /** The slug of every question in the course (see lib/content/questions.ts), so that cards of removed questions can be left out. */
    questions: string[];
}

/** The names of a course's files in /content/courses, in order. */
export interface CourseFiles {
    course: string;
    folder: string;
    files: string[];
}

export interface Course extends CourseBase {
    lessons: Lesson[];
    quiz: QuizQuestion[];
}

export interface InterviewQuestion {
    id: string;
    round: (typeof ROUNDS)[number];
    difficulty: Difficulty;
    question: string;
    keywords?: string;
    /** Markdown */
    answer: string;
}

export interface Paper {
    /** arXiv identifier */
    id: string;
    title: string;
    authors: string;
    year: number;
    tags: string[];
    keywords?: string;
    summary: string;
    takeaway: string;
}

export interface GuideStep {
    title: string;
    detail: string;
    /** How the learner can tell that the step is finished. */
    done: string;
}

export interface Guide {
    id: string;
    title: string;
    type: (typeof PROJECT_TYPES)[number];
    description: string;
    hours: string;
    tags: string[];
    needs: string;
    steps: GuideStep[];
}
