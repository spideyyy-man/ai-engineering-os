"use client";

import { useState } from "react";
import Link from "next/link";
import { CourseArt } from "@/components/art/course-art";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { useDueCount } from "@/hooks/use-due-count";
import { CATALOG } from "@/lib/content/generated/catalog";
import type { CourseMeta } from "@/lib/content/types";
import { activeCourses, minutesByDay, suggestCourse } from "@/lib/home";
import { ACTIVITY_LABELS, dayKey, finishedLessons, nextLesson, streak } from "@/lib/progress";
import { stageId, stageOfCourse } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { Subjects } from "./subjects";

const GOALS = [5, 10, 15, 20, 30, 45, 60];
const WEEKS = 10;

const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** The one main action: the next lesson, the quiz, or a new course. */
function NextStep({ course }: { course?: CourseMeta }) {
    const progress = useLearnerStore((s) => (course ? s.courses[course.slug] : undefined));
    if (!course) {
        return (
            <section className="rounded-[var(--radius-xl)] border border-border bg-surface p-6 sm:p-8">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">You have finished every course</h2>
                <p className="mt-3 max-w-[60ch] text-foreground-muted">The best next step is to build something of your own. The guided projects break it into steps.</p>
                <Button asChild size="xl" className="mt-6"><Link href="/projects">Choose a project</Link></Button>
            </section>
        );
    }
    const lesson = nextLesson(course, progress);
    const done = finishedLessons(course, progress);
    return (
        <section aria-label="Next step" data-stage={stageId(stageOfCourse(course.slug))} className="grid overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <CourseArt slug={course.slug} className="max-md:max-h-44 md:order-2 md:h-full" />
            <div className="flex flex-col items-start p-6 sm:p-8">
                <Link href={`/courses/${course.slug}`} className="font-medium text-stage hover:underline">{course.title}</Link>
                <h2 className="mt-2 text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{lesson?.title ?? "Take the quiz"}</h2>
                <p className="mt-3 text-foreground-muted">
                    {!lesson ? "You have read every lesson. Pass the quiz to finish the course." : progress ? `Next lesson, ${lesson.minutes} minutes` : course.description}
                </p>
                <ol aria-label={`${done} of ${plural(course.lessons.length, "lesson")} finished`} className="mb-7 mt-5 flex flex-wrap gap-1.5">
                    {course.lessons.map((l, i) => (
                        <li
                            key={l.slug}
                            title={l.title}
                            style={{ "--i": i * 2 } as React.CSSProperties}
                            className={cn("animate-pop h-6 w-6 rounded-[6px]", progress?.lessons.includes(l.slug) ? "bg-stage" : "bg-stage/20", l === lesson && "outline-2 outline-offset-2 outline-stage")}
                        />
                    ))}
                </ol>
                <Button asChild size="xl" className="mt-auto">
                    <Link href={`/courses/${course.slug}/${lesson?.slug ?? "quiz"}`}>{!lesson ? "Take the quiz" : progress ? "Continue" : "Start the first lesson"}</Link>
                </Button>
            </div>
        </section>
    );
}

/** One cell for each minute of the goal. A row is a quarter of an hour. */
function Today({ minutes }: { minutes: number }) {
    const { goal, setGoal } = useLearnerStore();
    return (
        <section>
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold tabular-nums">{minutes} of {goal} min today</h2>
                <Select aria-label="Daily goal" value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="w-auto text-foreground-muted">
                    {[...new Set([...GOALS, goal])].sort((a, b) => a - b).map((g) => <option key={g} value={g}>Goal: {g} min</option>)}
                </Select>
            </div>
            <div aria-hidden className="mt-3 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1">
                {Array.from({ length: goal }, (_, i) => (
                    <span key={i} style={{ "--i": i } as React.CSSProperties} className={cn("aspect-square rounded-[4px]", i < minutes ? "animate-pop bg-[hsl(var(--cell-high))]" : "bg-[hsl(var(--cell-zero))]")} />
                ))}
            </div>
            {minutes >= goal && <p className="mt-2 text-sm text-foreground-muted">You have reached today&apos;s goal.</p>}
        </section>
    );
}

/** The last ten weeks. A column is a week from Monday, and a warmer cell is a day nearer the goal. */
function Weeks({ days, goal, length }: { days: { date: Date; minutes: number }[]; goal: number; length: number }) {
    const long = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const studied = days.filter((d) => d.minutes > 0).length;
    const isToday = days.at(-1)!.minutes > 0;
    return (
        <section>
            <h2 className="text-lg font-semibold">{length ? `${length}-day streak` : "No streak yet"}</h2>
            <p className="text-sm text-foreground-muted">{isToday ? `You studied on ${plural(studied, "day")} in ten weeks.` : length ? "Study today to keep it going." : "Finish a lesson today to start one."}</p>
            <div aria-hidden className="mt-3 flex gap-2">
                <div className="grid grid-rows-7 gap-1 text-xs text-foreground-muted">
                    {["Mon", "", "Wed", "", "Fri", "", ""].map((day, i) => <span key={i} className="flex items-center leading-none">{day}</span>)}
                </div>
                <div className="grid flex-1 grid-flow-col grid-cols-10 grid-rows-7 gap-1">
                    {days.map(({ date, minutes }, i) => (
                        <span
                            key={i}
                            title={`${long(date)}: ${minutes} min`}
                            className={cn("aspect-square rounded-[4px]", i === days.length - 1 && "outline-2 outline-offset-1 outline-foreground")}
                            style={{ background: minutes ? `color-mix(in oklab, hsl(var(--cell-high)) ${Math.round(35 + 65 * Math.min(1, minutes / goal))}%, hsl(var(--cell-zero)))` : "hsl(var(--cell-zero))" }}
                        />
                    ))}
                </div>
            </div>
            <Link href="/analytics" className="mt-1 inline-flex min-h-11 items-center text-sm text-accent hover:underline">See all progress</Link>
        </section>
    );
}

function Row({ href, slug, title, detail, end }: { href: string; slug: string; title: string; detail: string; end?: string }) {
    return (
        <li>
            <Link href={href} className="-mx-2 flex min-h-11 items-center gap-4 rounded-[var(--radius-md)] px-2 py-2 hover:bg-surface-hover">
                <CourseArt slug={slug} className="w-16 shrink-0 rounded-[var(--radius-xs)]" />
                <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{title}</span>
                    <span className="block truncate text-sm text-foreground-muted">{detail}</span>
                </span>
                {end && <span className="shrink-0 text-sm tabular-nums text-foreground-muted">{end}</span>}
            </Link>
        </li>
    );
}

export function Returning() {
    const { activities, bookmarks, courses, goal, name } = useLearnerStore();
    const due = useDueCount();
    const [now] = useState(() => Date.now());
    const active = activeCourses(CATALOG, courses);
    const main = active[0] ?? suggestCourse(CATALOG, courses);
    const days = minutesByDay(activities, now, (WEEKS - 1) * 7 + ((new Date(now).getDay() + 6) % 7) + 1);
    const saved = bookmarks.flatMap((id) => {
        const [slug, lessonSlug] = id.split("/");
        const course = CATALOG.find((c) => c.slug === slug);
        const lesson = course?.lessons.find((l) => l.slug === lessonSlug);
        return course && lesson ? [{ id, slug, title: lesson.title, course: course.title }] : [];
    }).reverse();

    return (
        <div className="space-y-14 pb-12">
            <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div className="min-w-0 space-y-6">
                    <h1 className="text-2xl font-semibold tracking-tight">Welcome back{name && `, ${name}`}</h1>
                    <NextStep course={main} />
                    <section className="flex flex-wrap items-center gap-x-5 gap-y-3">
                        <h2 className="text-lg font-semibold tabular-nums">{due ? `${plural(due, "question")} to review` : "Nothing to review today"}</h2>
                        <span aria-hidden className="flex flex-1 flex-wrap gap-1">
                            {Array.from({ length: Math.min(due, 20) }, (_, i) => <span key={i} className="h-4 w-4 rounded-[4px] bg-[hsl(var(--cell-low))]" />)}
                        </span>
                        {due > 0 && <Button asChild variant="outline"><Link href="/review">Review now</Link></Button>}
                    </section>
                </div>
                <div className="space-y-8">
                    <Today minutes={days.at(-1)!.minutes} />
                    <Weeks days={days} goal={goal} length={streak(activities, now)} />
                </div>
            </div>

            {(active.length > 1 || saved.length > 0 || activities.length > 0) && (
                <div className="grid gap-x-12 gap-y-10 border-t border-border pt-10 md:grid-cols-2 xl:grid-cols-3">
                    {active.length > 1 && (
                        <section className="min-w-0">
                            <h2 className="mb-2 text-lg font-semibold">Also in progress</h2>
                            <ul>
                                {active.slice(1, 5).map((c) => {
                                    const lesson = nextLesson(c, courses[c.slug]);
                                    return <Row key={c.slug} href={`/courses/${c.slug}/${lesson?.slug ?? "quiz"}`} slug={c.slug} title={lesson?.title ?? "Take the quiz"} detail={c.title} end={`${finishedLessons(c, courses[c.slug])} of ${c.lessons.length}`} />;
                                })}
                            </ul>
                        </section>
                    )}
                    <section className="min-w-0">
                        <h2 className="mb-2 text-lg font-semibold">Saved lessons</h2>
                        {saved.length === 0 && <p className="text-foreground-muted">Save a lesson while you read it, and it will be listed here.</p>}
                        <ul>{saved.map((b) => <Row key={b.id} href={`/courses/${b.id}`} slug={b.slug} title={b.title} detail={b.course} />)}</ul>
                    </section>
                    {activities.length > 0 && (
                        <section className="min-w-0">
                            <h2 className="mb-2 text-lg font-semibold">Recent activity</h2>
                            <ul>
                                {activities.slice(-6).reverse().map((a, i) => (
                                    <li key={i} className="flex justify-between gap-4 py-1.5">
                                        <span className="min-w-0">{ACTIVITY_LABELS[a.kind]}: {a.label}</span>
                                        <span className="shrink-0 text-sm leading-6 text-foreground-muted">{dayKey(a.at) === dayKey(now) ? "Today" : new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
            )}

            <section aria-labelledby="subjects">
                <h2 id="subjects" className="mb-6 text-2xl font-bold tracking-tight">Choose something else</h2>
                <Subjects />
            </section>
        </div>
    );
}
