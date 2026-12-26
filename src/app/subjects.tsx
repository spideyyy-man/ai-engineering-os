"use client";

import Link from "next/link";
import { CATALOG } from "@/lib/content/generated/catalog";
import { finishedLessons } from "@/lib/progress";
import { STAGES, stageId } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

/** Every course, one column for each subject. A course has a cell for each lesson, filled when it is finished. */
export function Subjects() {
    const progress = useLearnerStore((s) => s.courses);
    return (
        <div className="grid gap-x-2 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(STAGES).map(([subject, slugs]) => (
                <section key={subject} data-stage={stageId(subject)} className="flex min-w-0 flex-col">
                    <h3 className="mb-2.5 text-lg font-semibold text-stage">{subject}</h3>
                    <ul className="grid flex-1 grid-cols-2 gap-2 sm:flex sm:flex-col">
                        {slugs.flatMap((slug) => CATALOG.find((c) => c.slug === slug) ?? []).map((course) => {
                            const done = finishedLessons(course, progress[course.slug]);
                            return (
                                <li key={course.slug} className="flex flex-1">
                                    <Link href={`/courses/${course.slug}`} className="flex w-full flex-col justify-between gap-3 rounded-[var(--radius-md)] bg-stage/12 p-3 transition-colors hover:bg-stage/25">
                                        <span className="text-pretty text-[0.9375rem] font-medium leading-snug">{course.title}</span>
                                        <span className="flex items-center gap-1">
                                            {course.lessons.map((l, i) => <span key={l.slug} aria-hidden className={cn("h-2.5 w-2.5 rounded-[3px]", i < done ? "bg-stage" : "bg-stage/30")} />)}
                                            <span className="ml-auto text-xs tabular-nums text-foreground-muted">{done > 0 ? `${done} of ${course.lessons.length}` : `${course.lessons.length} ${course.lessons.length === 1 ? "lesson" : "lessons"}`}</span>
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
}
