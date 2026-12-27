"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { CourseArt } from "@/components/art/course-art";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterChips } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { LEVELS, type CourseMeta, type LessonMeta } from "@/lib/content/types";
import { courseStatus, finishedLessons, mastery, nextLesson, PASS_SCORE, type CourseProgress } from "@/lib/progress";
import { stageId, STAGES } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { Certificate } from "./certificate";
import { LessonCells } from "./lesson-cells";
import { prerequisites } from "./prerequisites";

const STATUSES = ["All courses", "In progress", "Completed"] as const;
const ALL_LEVELS = ["All levels", ...LEVELS] as const;
export type Status = (typeof STATUSES)[number];

type Subject = keyof typeof STAGES;
const SUBJECTS = Object.keys(STAGES) as Subject[];
const ALL_SUBJECTS = ["All subjects", ...SUBJECTS] as const;

const ABOUT: Record<Subject, string> = {
    Foundations: "Python, arrays, maths, and what it means for a model to learn.",
    "Deep learning": "Open up neural networks and language models, and build the parts yourself.",
    "LLM applications": "Get useful, checkable work out of models that others have trained.",
    Production: "Keep it correct, fast and affordable once people depend on it.",
    Agents: "Let models use tools and take steps, without losing control.",
};

const ENTRIES = Object.entries(STAGES).flatMap(([subject, slugs]) => slugs.map((slug) => ({ subject, course: CATALOG.find((c) => c.slug === slug)! })));

/** For beginners, and nothing to learn before it. */
const isGoodFirst = (course: CourseMeta) => course.level === "Beginner" && prerequisites(course.slug).length === 0;
const GOOD_FIRST = ENTRIES.map((e) => e.course).filter(isGoodFirst);

/** Every word of the query must be somewhere in the text. */
const matches = (text: string, words: string[]) => words.every((word) => text.toLowerCase().includes(word));

const nextStep = (course: CourseMeta, progress?: CourseProgress) => {
    const lesson = nextLesson(course, progress);
    return lesson ? { title: lesson.title, href: `/courses/${course.slug}/${lesson.slug}` } : { title: "Course quiz", href: `/courses/${course.slug}/quiz` };
};

function CourseCard({ course, progress, lessons, className }: { course: CourseMeta; progress?: CourseProgress; lessons: LessonMeta[]; className: string }) {
    const status = courseStatus(course, progress);
    return (
        <li className={cn("group @container relative grid overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-colors hover:border-stage has-[h3_a:focus-visible]:ring-2 has-[h3_a:focus-visible]:ring-ring", className)}>
            <div className="flex flex-col @min-[34rem]:flex-row">
                <CourseArt slug={course.slug} className="@min-[34rem]:w-[62%] @min-[34rem]:shrink-0" />
                <div className="flex flex-1 flex-col p-4 pt-3.5 @min-[34rem]:p-6">
                    <h3 className="text-lg font-semibold leading-snug text-foreground @min-[34rem]:text-2xl">
                        {/* The link covers the card. Other links and buttons in it sit above. */}
                        <Link href={`/courses/${course.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{course.title}</Link>
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-foreground-muted">{course.description}</p>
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
                    <div className="mt-auto pt-4 text-sm text-foreground-muted">
                        {status !== "new" && <LessonCells course={course} progress={progress} className="mb-2.5" />}
                        {status === "completed" ? (
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-foreground">Completed, {mastery(course, progress)}%</p>
                                <div className="relative z-10"><Certificate course={course} /></div>
                            </div>
                        ) : status === "started" ? (
                            <p className="text-foreground">{finishedLessons(course, progress)} of {course.lessons.length} lessons finished</p>
                        ) : (
                            <p>
                                {course.level} · {course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"} · {course.lessons.reduce((sum, l) => sum + l.minutes, 0)} min
                                {isGoodFirst(course) && <span className="block font-medium text-stage">Good first course</span>}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </li>
    );
}

/** Some cards are twice as wide, so that every row is full: in two columns, and in three from xl. */
const span = (i: number, count: number) => {
    const spare = (3 - (count % 3)) % 3;
    return cn(i === 0 && count % 2 === 1 && "sm:col-span-2", (i === 0 && spare > 0) || (i === count - 1 && spare > 1) ? "xl:col-span-2" : "xl:col-span-1");
};

/** The course to go on with. */
function Continue({ course, progress }: { course: CourseMeta; progress: CourseProgress }) {
    const next = nextStep(course, progress);
    return (
        <section aria-label="Continue learning" className="group grid overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface sm:grid-cols-[2fr_3fr]">
            <CourseArt slug={course.slug} className="h-full max-sm:hidden" />
            <div className="flex flex-col justify-center gap-4 p-5">
                <div>
                    <p className="text-sm text-foreground-muted">Next in {course.title}</p>
                    <p className="mt-1 font-display text-xl font-semibold leading-snug text-foreground">{next.title}</p>
                </div>
                <LessonCells course={course} progress={progress} />
                <Button asChild className="h-11 w-fit px-6 max-sm:w-full"><Link href={next.href}>Continue <ArrowRight className="h-4 w-4" /></Link></Button>
            </div>
        </section>
    );
}

function GoodFirst() {
    return (
        <section aria-labelledby="good-first">
            <h2 id="good-first" className="text-lg font-semibold text-foreground">New here? Each of these is a good first course</h2>
            <ul className="mt-3 grid grid-cols-3 gap-3">
                {GOOD_FIRST.map((course) => (
                    <li key={course.slug}>
                        <Link href={`/courses/${course.slug}`} className="group block rounded-[var(--radius-md)] text-sm font-medium leading-snug text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <CourseArt slug={course.slug} className="mb-2 rounded-[var(--radius-md)]" />
                            <span className="group-hover:underline group-hover:underline-offset-4">{course.topic}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function Catalogue({ initialStatus }: { initialStatus: Status }) {
    const saved = useLearnerStore((s) => s.courses);
    const mounted = useMounted();
    const progress = mounted ? saved : {};
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<Status>(initialStatus);
    const [level, setLevel] = useState<(typeof ALL_LEVELS)[number]>("All levels");
    const [subject, setSubject] = useState<(typeof ALL_SUBJECTS)[number]>("All subjects");

    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const visible = ENTRIES.map((entry) => ({ ...entry, lessons: words.length ? entry.course.lessons.filter((l) => matches(`${l.title} ${l.keywords ?? ""}`, words)) : [] })).filter((entry) => {
        const { course, lessons } = entry;
        const state = courseStatus(course, progress[course.slug]);
        return (
            (status === "All courses" || state === (status === "Completed" ? "completed" : "started")) &&
            (level === "All levels" || course.level === level) &&
            (subject === "All subjects" || entry.subject === subject) &&
            (lessons.length > 0 || matches([course.title, course.topic, course.description, ...course.tags].join(" "), words))
        );
    });
    const [latest] = CATALOG.filter((c) => courseStatus(c, progress[c.slug]) === "started").sort((a, b) => progress[b.slug].lastAt - progress[a.slug].lastAt);
    const filtered = words.length > 0 || level !== "All levels" || subject !== "All subjects";
    const showAll = () => {
        setQuery("");
        setLevel("All levels");
        setSubject("All subjects");
        setStatus("All courses");
    };

    return (
        <div className="space-y-10">
            <header className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
                <div>
                    <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl xl:text-6xl">Pick what you want to learn</h1>
                    <p className="mt-4 max-w-[44ch] text-pretty text-lg leading-relaxed text-foreground-muted">{CATALOG.length} short courses. Take them in any order: each says what helps to know first, and ends with a quiz.</p>
                </div>
                {/* Until the saved progress is read, nobody knows which of the two it is. */}
                <div className={mounted ? "animate-rise" : "invisible"}>{latest ? <Continue course={latest} progress={progress[latest.slug]} /> : <GoodFirst />}</div>
            </header>

            <div className="space-y-4 border-y border-border py-5">
                <div className="relative sm:max-w-md">
                    <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
                    <Input
                        type="search"
                        aria-label="Search courses and lessons"
                        placeholder="Search courses and lessons"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="h-11 bg-surface pl-9 text-base sm:text-base"
                    />
                </div>
                <FilterChips label="Subject" options={ALL_SUBJECTS} value={subject} onChange={setSubject} />
                <div className="flex flex-wrap gap-x-8 gap-y-4">
                    <FilterChips label="Level" options={ALL_LEVELS} value={level} onChange={setLevel} />
                    <FilterChips label="Progress" options={STATUSES} value={status} onChange={setStatus} />
                </div>
                <p role="status" className="sr-only">{visible.length} courses shown</p>
            </div>

            {status !== "All courses" && !mounted ? (
                <Skeleton className="h-64 w-full" />
            ) : visible.length > 0 ? (
                SUBJECTS.map((name) => {
                    const cards = visible.filter((v) => v.subject === name);
                    return cards.length > 0 && (
                        <section key={name} data-stage={stageId(name)} aria-labelledby={stageId(name)} className="pb-4">
                            <h2 id={stageId(name)} className="flex items-center gap-3 text-3xl font-bold tracking-tight text-foreground">
                                <span aria-hidden className="h-6 w-6 rounded-[var(--radius-xs)] bg-stage" /> {name}
                            </h2>
                            <p className="mt-1.5 text-foreground-muted">{ABOUT[name]}</p>
                            <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {cards.map(({ course, lessons }, i) => <CourseCard key={course.slug} course={course} progress={progress[course.slug]} lessons={lessons} className={span(i, cards.length)} />)}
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
