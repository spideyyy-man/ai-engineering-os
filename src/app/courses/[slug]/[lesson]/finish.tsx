"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CourseMeta, LessonMeta } from "@/lib/content/types";
import { courseStatus, finishedLessons, type CourseProgress } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";
import { CourseComplete } from "../course-complete";
import { LessonCells } from "../../lesson-cells";

/** The end of a lesson: finish it, see the course fill up, and go on. */
export function Finish({ course, lesson, progress }: { course: Pick<CourseMeta, "slug" | "title" | "lessons">; lesson: LessonMeta; progress?: CourseProgress }) {
    const completeLesson = useLearnerStore((s) => s.completeLesson);
    const [justFinished, setJustFinished] = useState(false);
    const heading = useRef<HTMLHeadingElement>(null);
    /* The button goes away, so the keyboard moves to what took its place. */
    useEffect(() => {
        if (justFinished) heading.current?.focus({ preventScroll: true });
    }, [justFinished]);

    const index = course.lessons.findIndex((l) => l.slug === lesson.slug);
    const previous = course.lessons[index - 1];
    const next = course.lessons[index + 1];
    const done = !!progress?.lessons.includes(lesson.slug);
    const left = course.lessons.length - finishedLessons(course, progress);

    return (
        <div className="mt-16 space-y-4">
            {justFinished && courseStatus(course, progress) === "completed" ? (
                <CourseComplete course={course} level="h2" heading={heading} />
            ) : (
                <section aria-labelledby="finish" className="rounded-[var(--radius-xl)] bg-stage/15 p-5 sm:p-7">
                    <LessonCells course={course} progress={progress} className="h-8 gap-1.5 max-sm:h-4 max-sm:gap-1" />
                    <h2 id="finish" ref={heading} tabIndex={-1} className="mt-5 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-foreground outline-none">
                        {done ? <><Check aria-hidden className="animate-pop h-6 w-6 text-stage" strokeWidth={3} /> Lesson finished</> : "That was the lesson"}
                    </h2>
                    <p className="mt-1 text-base text-foreground/90">
                        {!done ? "Finish it, and its cell above fills up." : left > 0 ? `${left} more ${left === 1 ? "lesson" : "lessons"} in this course, then the quiz.` : "You have finished every lesson. The quiz is next."}
                    </p>
                    {done ? (
                        <Link
                            href={`/courses/${course.slug}/${next?.slug ?? "quiz"}`}
                            className={`${justFinished ? "animate-rise" : ""} group mt-5 flex items-center gap-4 rounded-[var(--radius-lg)] bg-accent p-4 text-accent-foreground shadow-[0_3px_0_hsl(var(--accent-edge))] transition-[background-color,transform,box-shadow] hover:bg-accent-hover active:translate-y-[3px] active:shadow-none sm:px-5`}
                        >
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm">{next ? `Next lesson · ${next.minutes} min` : "Next"}</span>
                                <span className="block font-display text-xl font-semibold leading-snug">{next ? next.title : "Course quiz"}</span>
                            </span>
                            <ArrowRight aria-hidden className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1" />
                        </Link>
                    ) : (
                        <Button
                            size="xl"
                            className="mt-5 max-sm:w-full"
                            onClick={() => {
                                completeLesson(course.slug, lesson);
                                setJustFinished(true);
                            }}
                        >
                            <Check className="h-5 w-5" /> Finish lesson
                        </Button>
                    )}
                </section>
            )}
            <nav aria-label="Previous and next lesson" className="flex justify-between gap-2">
                {previous ? <Button asChild variant="ghost" className="h-11"><Link href={`/courses/${course.slug}/${previous.slug}`}><ArrowLeft className="h-4 w-4" /> Previous lesson</Link></Button> : <span />}
                {!done && <Button asChild variant="ghost" className="h-11"><Link href={`/courses/${course.slug}/${next?.slug ?? "quiz"}`}>{next ? "Skip to the next lesson" : "Skip to the quiz"} <ArrowRight className="h-4 w-4" /></Link></Button>}
            </nav>
        </div>
    );
}
