"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CourseArt } from "@/components/art/course-art";
import { InlineCode } from "@/components/shared/inline-code";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import type { CourseMeta } from "@/lib/content/types";
import { bestScore, courseStatus, finishedLessons, nextLesson, PASS_SCORE } from "@/lib/progress";
import { stageId, stageOfCourse } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { Certificate } from "../certificate";
import { LessonCells } from "../lesson-cells";
import { prerequisites } from "../prerequisites";
import { nextCourse } from "./next-course";

const QUIZ_MINUTES = 5;

export function CourseOverview({ course, outcomes, questions }: {
    course: CourseMeta;
    outcomes: string[];
    /** How many the quiz has. */
    questions: number;
}) {
    const mounted = useMounted();
    const savedCourses = useLearnerStore((s) => s.courses);
    const savedSolved = useLearnerStore((s) => s.solved);
    const courses = mounted ? savedCourses : {};
    const solved = mounted ? savedSolved : [];

    const progress = courses[course.slug];
    const status = courseStatus(course, progress);
    const lesson = nextLesson(course, progress);
    const best = bestScore(progress);
    const passed = best >= PASS_SCORE;
    const minutes = course.lessons.reduce((sum, l) => sum + l.minutes, QUIZ_MINUTES);
    const href = `/courses/${course.slug}`;
    const following = status === "completed" ? nextCourse(course.slug, courses) : undefined;
    const helps = prerequisites(course.slug);

    return (
        <div data-stage={stageId(stageOfCourse(course.slug))} className="space-y-12 pb-8">
            <header className="grid overflow-hidden rounded-[var(--radius-2xl)] bg-stage/10 lg:grid-cols-[1fr_1fr]">
                <CourseArt slug={course.slug} className="art-draw bg-transparent lg:order-1 lg:self-center lg:pr-6" />
                <div className="flex flex-col justify-center p-5 pt-3 sm:p-8 lg:p-10">
                    <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl">{course.title}</h1>
                    <p className="mt-4 max-w-[46ch] text-pretty text-lg leading-relaxed text-foreground/90">{course.description}</p>
                    <p className="mt-3 text-foreground/90">{course.level} · {course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"} and a quiz · about {minutes} min</p>
                    {status !== "new" && (
                        <div className="mt-5 max-w-sm">
                            <LessonCells course={course} progress={progress} />
                            <p className="mt-2 text-sm text-foreground/90">
                                {status === "completed" ? "Course completed" : lesson ? `${finishedLessons(course, progress)} of ${course.lessons.length} lessons finished` : `All lessons finished. Score ${PASS_SCORE}% in the quiz to complete the course.`}
                            </p>
                        </div>
                    )}
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                        {status === "completed" ? (
                            <>
                                <Button asChild size="xl"><Link href={following ? `/courses/${following.slug}` : "/courses"}>{following ? `Next: ${following.topic}` : "See all courses"} <ArrowRight className="h-4 w-4" /></Link></Button>
                                <Certificate course={course} />
                            </>
                        ) : (
                            <Button asChild size="xl">
                                <Link href={`${href}/${lesson?.slug ?? "quiz"}`}>{status === "new" ? "Start the course" : lesson ? "Continue" : progress?.scores.length ? "Try the quiz again" : "Take the quiz"} <ArrowRight className="h-4 w-4" /></Link>
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-10">
                <section aria-labelledby="lessons" className="max-lg:order-1">
                    <h2 id="lessons" className="text-2xl font-bold tracking-tight text-foreground">Lessons</h2>
                    <ol className="mt-5">
                        {course.lessons.map((l, i) => {
                            const done = !!progress?.lessons.includes(l.slug);
                            const isNext = status !== "completed" && l.slug === lesson?.slug;
                            return (
                                <PathStep
                                    key={l.slug}
                                    href={`${href}/${l.slug}`}
                                    title={l.title}
                                    minutes={l.minutes}
                                    note={[isNext && (status === "new" ? "Start here" : "You are here"), solved.includes(`${course.slug}/${l.slug}`) && "Exercise solved"].filter(Boolean).join(" · ")}
                                    joined={done}
                                    tile={cn("h-11 w-11", done ? "bg-stage text-[hsl(228_45%_13%)]" : isNext ? "border-[3px] border-stage bg-background text-foreground" : "bg-background-tertiary text-foreground-muted")}
                                >
                                    {done ? <Check aria-label="Finished" className="h-5 w-5" strokeWidth={3} /> : i + 1}
                                </PathStep>
                            );
                        })}
                        <PathStep
                            href={`${href}/quiz`}
                            title="Quiz"
                            minutes={QUIZ_MINUTES}
                            note={progress?.scores.length ? `Best score ${best}%. ${passed ? "Passed" : `The pass mark is ${PASS_SCORE}%`}` : `${questions} questions. ${PASS_SCORE}% passes, and you can try again`}
                            tile="h-11 w-11"
                        >
                            <Goal reached={passed} />
                        </PathStep>
                    </ol>
                </section>

                <div className="space-y-12">
                    {outcomes.length > 0 && (
                        <section aria-labelledby="outcomes">
                            <h2 id="outcomes" className="text-2xl font-bold tracking-tight text-foreground">What you will be able to do</h2>
                            <ul className="mt-5 space-y-3.5">
                                {outcomes.map((o) => (
                                    <li key={o} className="flex gap-3 leading-relaxed text-foreground">
                                        <span aria-hidden className="mt-[0.45em] h-3 w-3 shrink-0 rounded-[3px] bg-stage" />
                                        <span className="first-letter:uppercase"><InlineCode>{o}</InlineCode></span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {helps.length > 0 && (
                        <section aria-labelledby="helps">
                            <h2 id="helps" className="text-2xl font-bold tracking-tight text-foreground">Helps to know first</h2>
                            <p className="mt-1.5 text-foreground-muted">Skip these if you know them already.</p>
                            <ul className="mt-3 space-y-1">
                                {helps.map((c) => (
                                    <li key={c.slug}>
                                        <Link href={`/courses/${c.slug}`} className="group flex items-center gap-4 rounded-[var(--radius-md)] py-2 font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                            <CourseArt slug={c.slug} className="w-24 shrink-0 rounded-[var(--radius-sm)]" />
                                            <span className="group-hover:underline group-hover:underline-offset-4">{c.title}</span>
                                            {courseStatus(c, courses[c.slug]) === "completed" && <Check aria-label="Completed" className="h-4 w-4 shrink-0 text-success" />}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}

/** A stop on the way through the course, with the line to the next one. */
function PathStep({ href, title, minutes, note, joined, tile, children }: {
    href: string;
    title: string;
    minutes: number;
    note: string;
    /** Whether the way to the next stop has been walked. */
    joined?: boolean;
    tile: string;
    children: React.ReactNode;
}) {
    return (
        <li className="relative pb-3 last:pb-0">
            <span aria-hidden className={cn("absolute bottom-0 left-[1.875rem] top-14 w-1 rounded-full in-[li:last-child]:hidden", joined ? "bg-stage" : "bg-background-tertiary")} />
            <Link href={href} className="group flex items-start gap-4 rounded-[var(--radius-lg)] p-2.5 transition-colors hover:bg-stage/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={cn("flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] font-display text-lg font-semibold tabular-nums transition-transform group-hover:scale-105", tile)}>{children}</span>
                <span className="flex min-h-11 min-w-0 flex-1 flex-col justify-center">
                    <span className="font-display text-lg font-semibold leading-snug text-foreground">{title}</span>
                    {note && <span className="text-sm text-foreground-muted">{note}</span>}
                </span>
                <span className="flex h-11 shrink-0 items-center text-sm tabular-nums text-foreground-muted">{minutes} min</span>
            </Link>
        </li>
    );
}

/** A finish flag made of cells. */
function Goal({ reached }: { reached: boolean }) {
    return (
        <span className="grid w-full grid-cols-4 gap-[3px]">
            {reached && <span className="sr-only">Passed</span>}
            {Array.from({ length: 16 }, (_, i) => <span key={i} className={cn("aspect-square rounded-[3px]", (i + Math.floor(i / 4)) % 2 ? (reached ? "bg-stage" : "bg-foreground/15") : "bg-foreground")} />)}
        </span>
    );
}
