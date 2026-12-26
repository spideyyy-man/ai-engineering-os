"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterChips } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { ROADMAP } from "@/lib/content/roadmap";
import { LEVELS, type CourseMeta, type LessonMeta } from "@/lib/content/types";
import { courseStatus, finishedLessons, lessonPercent, mastery, nextLesson, PASS_SCORE, type CourseProgress } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";
import { Certificate } from "./certificate";

const STATUSES = ["All courses", "In progress", "Completed"] as const;
const ALL_LEVELS = ["All levels", ...LEVELS] as const;
export type Status = (typeof STATUSES)[number];

/* In the order of the roadmap, under its stages. */
const PATH = ROADMAP.flatMap((node) => {
    const course = CATALOG.find((c) => c.slug === node.course);
    return course ? [{ stage: node.stage, course }] : [];
});
const STAGES = [...new Set(PATH.map((p) => p.stage))];

/** Every word of the query must be somewhere in the text. */
const matches = (text: string, words: string[]) => words.every((word) => text.toLowerCase().includes(word));

const nextStep = (course: CourseMeta, progress?: CourseProgress) => {
    const lesson = nextLesson(course, progress);
    return lesson ? { title: lesson.title, href: `/courses/${course.slug}/${lesson.slug}` } : { title: "Course quiz", href: `/courses/${course.slug}/quiz` };
};

function CourseRow({ course, progress, lessons }: { course: CourseMeta; progress?: CourseProgress; lessons: LessonMeta[] }) {
    const status = courseStatus(course, progress);
    const next = nextStep(course, progress);
    return (
        <li className="relative flex flex-col gap-x-8 gap-y-3 py-4 sm:flex-row">
            <div className="min-w-0 flex-1">
                <h3 className="text-base font-medium text-foreground">
                    {/* The link covers the row. Other links and buttons in it sit above. */}
                    <Link href={`/courses/${course.slug}`} className="underline-offset-4 after:absolute after:inset-0 after:rounded-[var(--radius-sm)] hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring">
                        {course.title}
                    </Link>
                </h3>
                <p className="mt-1 max-w-[68ch] text-sm text-foreground-muted">{course.description}</p>
                {lessons.length > 0 && (
                    <ul aria-label={`Lessons that match in ${course.title}`} className="relative z-10 mt-2 w-fit">
                        {lessons.map((l) => (
                            <li key={l.slug}>
                                <Link href={`/courses/${course.slug}/${l.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-7">
                                    <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0" /> {l.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                {status === "started" && (
                    <p className="relative z-10 mt-1 w-fit text-sm text-foreground-muted">
                        Next: <Link href={next.href} className="inline-flex min-h-11 items-center text-accent underline-offset-4 hover:underline sm:min-h-0">{next.title}</Link>
                    </p>
                )}
            </div>
            <div className="flex shrink-0 flex-col gap-2 text-sm text-foreground-muted sm:w-60">
                <p>{course.level} · {course.lessons.length} lessons · {course.lessons.reduce((sum, l) => sum + l.minutes, 0)} min</p>
                {status === "started" && (
                    <div className="flex items-center gap-3">
                        <Progress value={lessonPercent(course, progress)} aria-label={`Lessons finished in ${course.title}`} className="h-1.5" />
                        <span className="shrink-0 tabular-nums">{finishedLessons(course, progress)}/{course.lessons.length}</span>
                    </div>
                )}
                {status === "completed" && (
                    <div className="flex items-center justify-between gap-3">
                        <p className="flex items-center gap-1.5 text-foreground">
                            <CheckCircle2 aria-hidden className="h-4 w-4 text-success" /> Completed, {mastery(course, progress)}%
                        </p>
                        <div className="relative z-10"><Certificate course={course} /></div>
                    </div>
                )}
            </div>
        </li>
    );
}

export function Catalogue({ initialStatus }: { initialStatus: Status }) {
    const progress = useLearnerStore((s) => s.courses);
    const mounted = useMounted();
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<Status>(initialStatus);
    const [level, setLevel] = useState<(typeof ALL_LEVELS)[number]>("All levels");

    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const visible = PATH.map((entry) => ({ ...entry, lessons: words.length ? entry.course.lessons.filter((l) => matches(l.title, words)) : [] })).filter(({ course, lessons }) => {
        const state = courseStatus(course, progress[course.slug]);
        return (
            (status === "All courses" || state === (status === "Completed" ? "completed" : "started")) &&
            (level === "All levels" || course.level === level) &&
            (lessons.length > 0 || matches([course.title, course.topic, course.description, ...course.tags].join(" "), words))
        );
    });
    const [latest] = CATALOG.filter((c) => courseStatus(c, progress[c.slug]) === "started").sort((a, b) => progress[b.slug].lastAt - progress[a.slug].lastAt);
    const filtered = words.length > 0 || level !== "All levels";
    const next = latest && nextStep(latest, progress[latest.slug]);
    const showAll = () => {
        setQuery("");
        setLevel("All levels");
        setStatus("All courses");
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <PageHeader title="Courses" description={`${CATALOG.length} short courses in the order of the roadmap. Each ends with a quiz.`} />

            {latest && (
                <div className="flex flex-col gap-3 border-y border-border py-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-foreground-muted">
                        <span className="block text-base font-medium text-foreground">{next.title}</span>
                        Next in {latest.title}
                    </p>
                    <Button asChild><Link href={next.href}>Continue</Link></Button>
                </div>
            )}

            <div className="space-y-3">
                <div className="relative sm:max-w-md">
                    <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
                    <Input
                        type="search"
                        aria-label="Search courses and lessons"
                        placeholder="Search courses and lessons"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="h-11 pl-9 text-base sm:h-10 sm:text-sm"
                    />
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                    <FilterChips label="Progress" options={STATUSES} value={status} onChange={setStatus} />
                    <FilterChips label="Level" options={ALL_LEVELS} value={level} onChange={setLevel} />
                </div>
                <p role="status" className="sr-only">{visible.length} courses shown</p>
            </div>

            {status !== "All courses" && !mounted ? (
                <Skeleton className="h-64 w-full" />
            ) : visible.length > 0 ? (
                STAGES.map((stage) => {
                    const rows = visible.filter((v) => v.stage === stage);
                    return rows.length > 0 && (
                        <section key={stage} aria-label={stage}>
                            <h2 className="border-b border-border pb-2 text-lg font-semibold text-foreground">{stage}</h2>
                            <ul className="divide-y divide-border">
                                {rows.map(({ course, lessons }) => <CourseRow key={course.slug} course={course} progress={progress[course.slug]} lessons={lessons} />)}
                            </ul>
                        </section>
                    );
                })
            ) : filtered ? (
                <EmptyState title="No courses match" description="Try another word, or remove the filters." action={<Button variant="outline" onClick={showAll}>Show all courses</Button>} />
            ) : (
                <EmptyState
                    title={status === "Completed" ? "No completed courses yet" : "No courses in progress"}
                    description={status === "Completed" ? `A course is complete when you finish its lessons and score at least ${PASS_SCORE}% in its quiz.` : "Finish a lesson in any course and the course appears here."}
                    action={<Button onClick={showAll}>Show all courses</Button>}
                />
            )}
        </div>
    );
}
