import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InlineCode } from "@/components/shared/inline-code";
import { Button } from "@/components/ui/button";
import type { CourseMeta, QuizQuestion } from "@/lib/content/types";
import { finishedLessons, nextLesson, PASS_SCORE } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";
import { CourseComplete } from "../course-complete";
import { AnswerCells } from "./answer-cells";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function QuizResult({ course, quiz, answers, heading, onRetry }: {
    course: Pick<CourseMeta, "slug" | "title" | "lessons">;
    quiz: QuizQuestion[];
    answers: number[];
    heading: React.Ref<HTMLHeadingElement>;
    onRetry: () => void;
}) {
    const courses = useLearnerStore((s) => s.courses);
    const missed = quiz.map((question, i) => ({ question, picked: answers[i] })).filter(({ question, picked }) => picked !== question.answer);
    const right = quiz.length - missed.length;
    const score = Math.round((100 * right) / quiz.length);
    const passed = score >= PASS_SCORE;
    const lesson = nextLesson(course, courses[course.slug]);
    const lessonsLeft = course.lessons.length - finishedLessons(course, courses[course.slug]);

    const result = (
        <>
            <AnswerCells quiz={quiz} answers={answers} className="mt-5 [&>*]:h-8 [&>*]:w-8" />
            <p className="mt-3 text-foreground/90">{right} of {plural(quiz.length, "question")} right{passed && !lesson && `, ${score}%`}. The pass mark is {PASS_SCORE}%.</p>
        </>
    );

    return (
        <div className="space-y-12">
            {passed && !lesson ? (
                <CourseComplete course={course} level="h1" heading={heading}>
                    {result}
                    <Button variant="link" className="mt-3 h-11 px-0" onClick={onRetry}>Try the quiz again</Button>
                </CourseComplete>
            ) : (
                <header>
                    <h1 ref={heading} tabIndex={-1} className="mt-2 text-4xl font-bold leading-tight tracking-tight text-foreground outline-none sm:text-5xl">
                        {passed ? `You passed with ${score}%` : `You scored ${score}%`}
                    </h1>
                    {result}
                    <p className="mt-6 text-lg leading-relaxed text-foreground">
                        {passed ? `Finish the ${plural(lessonsLeft, "lesson")} you have left to complete the course.` : "Read the explanations below, look at the lessons again, then have another go. Your best score counts."}
                    </p>
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                        {passed && lesson && <Button asChild className="h-11"><Link href={`/courses/${course.slug}/${lesson.slug}`}>Go to the next lesson <ArrowRight className="h-4 w-4" /></Link></Button>}
                        <Button variant={passed ? "outline" : "default"} className="h-11" onClick={onRetry}>Try the quiz again</Button>
                        {!passed && <Button asChild variant="outline" className="h-11"><Link href={`/courses/${course.slug}`}>Back to the lessons</Link></Button>}
                    </div>
                </header>
            )}

            {missed.length > 0 && (
                <section aria-labelledby="missed">
                    <h2 id="missed" className="text-2xl font-bold tracking-tight text-foreground">What you missed</h2>
                    <ol className="mt-3 divide-y divide-border border-y border-border">
                        {missed.map(({ question: q, picked }) => (
                            <li key={q.question} className="space-y-2.5 py-5 leading-relaxed">
                                <p className="text-lg font-semibold leading-snug text-foreground"><InlineCode>{q.question}</InlineCode></p>
                                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
                                    <dt className="text-foreground-muted">You said</dt>
                                    <dd className="text-destructive"><InlineCode>{q.options[picked]}</InlineCode></dd>
                                    <dt className="text-foreground-muted">Answer</dt>
                                    <dd className="text-success"><InlineCode>{q.options[q.answer]}</InlineCode></dd>
                                </dl>
                                <p className="text-base text-foreground/90"><InlineCode>{q.why}</InlineCode></p>
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            <section aria-labelledby="review">
                <h2 id="review" className="text-2xl font-bold tracking-tight text-foreground">So that it sticks</h2>
                <p className="mt-2 leading-relaxed text-foreground/90">
                    {missed.length > 0 ? "The questions you missed are waiting in Review today. The others come back later" : "These questions come back in Review"}, with a longer gap each time you get them right.{" "}
                    <Link href="/review" className="text-accent underline underline-offset-4">Open Review</Link>
                </p>
            </section>
        </div>
    );
}
