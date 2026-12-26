import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InlineCode } from "@/components/shared/inline-code";
import { Button } from "@/components/ui/button";
import type { CourseMeta, QuizQuestion } from "@/lib/content/types";
import { finishedLessons, nextLesson, PASS_SCORE } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";
import { nextCourse } from "../next-course";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function QuizResult({ course, quiz, answers, heading, onRetry }: {
    course: Pick<CourseMeta, "slug" | "title" | "lessons">;
    quiz: QuizQuestion[];
    answers: number[];
    heading: React.Ref<HTMLHeadingElement>;
    onRetry: () => void;
}) {
    const courses = useLearnerStore((s) => s.courses);
    const marked = useLearnerStore((s) => s.marked);
    const missed = quiz.map((question, i) => ({ question, picked: answers[i] })).filter(({ question, picked }) => picked !== question.answer);
    const right = quiz.length - missed.length;
    const score = Math.round((100 * right) / quiz.length);
    const passed = score >= PASS_SCORE;
    const lesson = nextLesson(course, courses[course.slug]);
    const lessonsLeft = course.lessons.length - finishedLessons(course, courses[course.slug]);
    const following = nextCourse(course.slug, courses, marked);

    return (
        <div className="space-y-10">
            <header>
                <h1 ref={heading} tabIndex={-1} className="mt-2 text-[1.75rem] font-bold leading-tight tracking-tight text-foreground outline-none sm:text-[2rem]">
                    {passed ? `You passed with ${score}%` : `You scored ${score}%`}
                </h1>
                <p className="mt-2 text-foreground-muted">{right} of {plural(quiz.length, "question")} right. The pass mark is {PASS_SCORE}%.</p>
                <div aria-hidden className="relative mt-5 h-2 rounded-full bg-foreground/10">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${score}%` }} />
                    <div className="absolute -inset-y-1 w-0.5 bg-foreground" style={{ left: `${PASS_SCORE}%` }} />
                </div>

                <div className="mt-8 space-y-4">
                    <p className="text-[1.0625rem] leading-relaxed text-foreground">
                        {!passed ? "Read the explanations below, look at the lessons again, then have another go. Your best score counts."
                            : lesson ? `Finish the ${plural(lessonsLeft, "lesson")} you have left to complete the course.`
                                : following ? <>That completes {course.title}. Next on your path: <span className="font-medium">{following.title}</span>.</>
                                    : `That completes ${course.title}. There is no other course open on your path right now.`}
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                        {passed && (
                            <Button asChild className="h-11">
                                <Link href={lesson ? `/courses/${course.slug}/${lesson.slug}` : following ? `/courses/${following.slug}` : "/roadmap"}>
                                    {lesson ? "Go to the next lesson" : following ? "Open the next course" : "See the roadmap"} <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        )}
                        <Button variant={passed ? "outline" : "default"} className="h-11" onClick={onRetry}>Try the quiz again</Button>
                        {!passed && <Button asChild variant="outline" className="h-11"><Link href={`/courses/${course.slug}`}>Back to the lessons</Link></Button>}
                    </div>
                </div>
            </header>

            {missed.length > 0 && (
                <section aria-labelledby="missed">
                    <h2 id="missed" className="text-xl font-semibold tracking-tight text-foreground">What you missed</h2>
                    <ol className="mt-3 divide-y divide-border border-y border-border">
                        {missed.map(({ question: q, picked }) => (
                            <li key={q.question} className="space-y-2.5 py-5 leading-relaxed">
                                <p className="font-medium text-foreground"><InlineCode>{q.question}</InlineCode></p>
                                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
                                    <dt className="text-foreground-muted">You said</dt>
                                    <dd className="text-destructive"><InlineCode>{q.options[picked]}</InlineCode></dd>
                                    <dt className="text-foreground-muted">Answer</dt>
                                    <dd className="text-success"><InlineCode>{q.options[q.answer]}</InlineCode></dd>
                                </dl>
                                <p className="text-[0.9375rem] text-foreground/90"><InlineCode>{q.why}</InlineCode></p>
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            <section aria-labelledby="review">
                <h2 id="review" className="text-xl font-semibold tracking-tight text-foreground">So that it sticks</h2>
                <p className="mt-2 leading-relaxed text-foreground/90">
                    {missed.length > 0 ? "The questions you missed are waiting in Review today. The others come back later" : "These questions come back in Review"}, with a longer gap each time you get them right.{" "}
                    <Link href="/review" className="text-accent underline underline-offset-4">Open Review</Link>
                </p>
            </section>
        </div>
    );
}
