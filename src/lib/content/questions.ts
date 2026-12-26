import { questionId } from "../review.ts";
import { parseCheck } from "./parse.ts";
import type { Course, QuizQuestion } from "./types.ts";

export interface ReviewQuestion extends QuizQuestion {
    id: string;
    /** Course slug. */
    course: string;
    /** Lesson slug, for questions asked inside a lesson. */
    lesson?: string;
}

/** Every question a learner can meet in a course: the checks inside its lessons, then its quiz. */
export function courseQuestions(course: Course): ReviewQuestion[] {
    const checks = course.lessons.flatMap((lesson) =>
        [...lesson.body.matchAll(/^```check\n([\s\S]*?)\n```$/gm)].map(([, block]) => ({ ...parseCheck(block), lesson: lesson.slug }))
    );
    const questions: ReviewQuestion[] = [...checks, ...course.quiz].map((q) => ({ ...q, id: questionId(course.slug, q.question), course: course.slug }));
    /* A question asked both in a lesson and in the quiz is one card. */
    return questions.filter((q, i) => questions.findIndex((other) => other.id === q.id) === i);
}
