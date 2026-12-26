"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { InlineCode } from "@/components/shared/inline-code";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { ROADMAP } from "@/lib/content/roadmap";
import type { CourseMeta } from "@/lib/content/types";
import { bestScore, courseStatus, finishedLessons, lessonPercent, nextLesson, PASS_SCORE } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";
import { nextCourse } from "./next-course";

const QUIZ_MINUTES = 5;
const rowLink = "group flex min-h-14 items-center gap-4 py-3 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function CourseOverview({ course, outcomes, questions }: {
    course: CourseMeta;
    outcomes: string[];
    /** How many the quiz has. */
    questions: number;
}) {
    const mounted = useMounted();
    const savedCourses = useLearnerStore((s) => s.courses);
    const savedMarked = useLearnerStore((s) => s.marked);
    const savedSolved = useLearnerStore((s) => s.solved);
    const courses = mounted ? savedCourses : {};
    const marked = mounted ? savedMarked : [];
    const solved = mounted ? savedSolved : [];

    const progress = courses[course.slug];
    const status = courseStatus(course, progress);
    const lesson = nextLesson(course, progress);
    const best = bestScore(progress);
    const minutes = course.lessons.reduce((sum, l) => sum + l.minutes, QUIZ_MINUTES);
    const href = `/courses/${course.slug}`;
    const following = status === "completed" ? nextCourse(course.slug, courses, marked) : undefined;

    const here = ROADMAP.find((n) => n.course === course.slug);
    const prerequisites = ROADMAP.filter((n) => here?.requires.includes(n.id)).map((n) => {
        const required = CATALOG.find((c) => c.slug === n.course);
        return {
            id: n.id,
            title: required?.title ?? n.title,
            href: required ? `/courses/${required.slug}` : (n.link?.href ?? "/roadmap"),
            done: marked.includes(n.id) || (!!required && courseStatus(required, courses[required.slug]) === "completed"),
        };
    });

    return (
        <div className="mx-auto max-w-3xl space-y-12 pb-8">
            <header>
                <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-foreground sm:text-[2rem]">{course.title}</h1>
                <p className="mt-3 max-w-[38rem] text-[1.0625rem] leading-relaxed text-foreground/90">{course.description}</p>
                <p className="mt-3 text-sm text-foreground-muted">{course.level} · {course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"} and a quiz · about {minutes} min</p>

                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {status === "completed" ? (
                        <>
                            <Button asChild className="h-11"><Link href={following ? `/courses/${following.slug}` : "/roadmap"}>{following ? `Next course: ${following.title}` : "See the roadmap"} <ArrowRight className="h-4 w-4" /></Link></Button>
                            <Button asChild variant="outline" className="h-11"><Link href={`${href}/${course.lessons[0].slug}`}>Review this course</Link></Button>
                        </>
                    ) : (
                        <Button asChild className="h-11 sm:px-6">
                            <Link href={`${href}/${lesson?.slug ?? "quiz"}`}>{status === "new" ? "Start course" : lesson ? "Continue" : progress?.scores.length ? "Try the quiz again" : "Take the quiz"} <ArrowRight className="h-4 w-4" /></Link>
                        </Button>
                    )}
                </div>
                {status !== "new" && (
                    <div className="mt-6 max-w-sm">
                        <p className="mb-2 text-sm text-foreground-muted">
                            {status === "completed" ? "Course completed" : lesson ? `${finishedLessons(course, progress)} of ${course.lessons.length} lessons finished. Next: ${lesson.title}` : `All lessons finished. Score ${PASS_SCORE}% in the quiz to complete the course.`}
                        </p>
                        <Progress aria-hidden value={lessonPercent(course, progress)} className="h-1.5" />
                    </div>
                )}
            </header>

            {outcomes.length > 0 && (
                <section aria-labelledby="outcomes">
                    <h2 id="outcomes" className="text-xl font-semibold tracking-tight text-foreground">What you will be able to do</h2>
                    <ul className="mt-3 max-w-[38rem] list-disc space-y-2 pl-5 leading-relaxed text-foreground/90 marker:text-foreground-muted">
                        {outcomes.map((o) => <li key={o} className="first-letter:uppercase"><InlineCode>{o}</InlineCode></li>)}
                    </ul>
                </section>
            )}

            {prerequisites.length > 0 && (
                <section aria-labelledby="prerequisites">
                    <h2 id="prerequisites" className="text-xl font-semibold tracking-tight text-foreground">Before you start</h2>
                    <p className="mt-2 leading-relaxed text-foreground/90">This course builds on these topics. You can still start if you know them already.</p>
                    <ul className="mt-2 flex flex-wrap gap-x-6">
                        {prerequisites.map((p) => (
                            <li key={p.id} className="flex min-h-11 items-center gap-1.5">
                                <Link href={p.href} className="rounded text-accent underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{p.title}</Link>
                                {p.done && <Check aria-label="Done" className="h-4 w-4 text-accent" />}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section aria-labelledby="lessons">
                <h2 id="lessons" className="text-xl font-semibold tracking-tight text-foreground">Lessons</h2>
                <ol className="mt-3 divide-y divide-border border-y border-border">
                    {course.lessons.map((l, i) => {
                        const done = progress?.lessons.includes(l.slug);
                        return (
                            <li key={l.slug}>
                                <Link href={`${href}/${l.slug}`} className={rowLink}>
                                    <span className="flex w-5 shrink-0 justify-center text-sm tabular-nums text-foreground-muted">{done ? <Check aria-label="Finished" className="h-5 w-5 text-accent" /> : i + 1}</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="font-medium text-foreground group-hover:underline group-hover:underline-offset-4">{l.title}</span>
                                        {solved.includes(`${course.slug}/${l.slug}`) && <span className="block text-sm text-foreground-muted">Exercise solved</span>}
                                    </span>
                                    <span className="shrink-0 text-sm tabular-nums text-foreground-muted">{l.minutes} min</span>
                                </Link>
                            </li>
                        );
                    })}
                    <li>
                        <Link href={`${href}/quiz`} className={rowLink}>
                            <span className="flex w-5 shrink-0 justify-center">{best >= PASS_SCORE && <Check aria-label="Passed" className="h-5 w-5 text-accent" />}</span>
                            <span className="min-w-0 flex-1">
                                <span className="font-medium text-foreground group-hover:underline group-hover:underline-offset-4">Quiz</span>
                                <span className="block text-sm text-foreground-muted">
                                    {progress?.scores.length ? `Best score ${best}%. ${best >= PASS_SCORE ? "Passed" : `The pass mark is ${PASS_SCORE}%`}` : `${questions} questions. The pass mark is ${PASS_SCORE}%`}
                                </span>
                            </span>
                            <span className="shrink-0 text-sm tabular-nums text-foreground-muted">{QUIZ_MINUTES} min</span>
                        </Link>
                    </li>
                </ol>
            </section>
        </div>
    );
}
