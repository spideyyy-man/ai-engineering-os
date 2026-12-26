"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useDueCount } from "@/hooks/use-due-count";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import type { CourseMeta } from "@/lib/content/types";
import { activeCourses, minutesByDay, suggestCourse } from "@/lib/home";
import { ACTIVITY_LABELS, dayKey, finishedLessons, lessonPercent, nextLesson, streak } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const STARTING_POINTS = [
    { label: "New to machine learning", detail: "You can read a little code", course: "python-for-ai" },
    { label: "Know machine learning, new to LLMs", detail: "You have trained a model before", course: "transformers" },
    { label: "Already building with LLMs", detail: "You have called a model from your own code", course: "llm-production" },
];

const GOALS = [5, 10, 15, 20, 30, 45, 60];

const lessonCount = CATALOG.reduce((sum, c) => sum + c.lessons.length, 0);
const minutesOf = (course: CourseMeta) => course.lessons.reduce((sum, l) => sum + l.minutes, 0);
const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

function Welcome() {
    const [start, setStart] = useState(STARTING_POINTS[0].course);
    const course = CATALOG.find((c) => c.slug === start) ?? CATALOG[0];
    return (
        <div className="space-y-10">
            <PageHeader
                title="Learn AI engineering, one short lesson at a time"
                description={`${CATALOG.length} courses and ${lessonCount} lessons, from Python to agents. Each lesson explains one idea, then asks you to use it. It is free, and your progress is saved in this browser.`}
            />
            <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
                <fieldset>
                    <legend className="mb-3 text-lg font-semibold">Where are you starting from?</legend>
                    <div className="space-y-2">
                        {STARTING_POINTS.map((p) => (
                            <label
                                key={p.course}
                                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border border-border px-4 py-3 hover:border-border-hover has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                            >
                                <input type="radio" name="start" checked={p.course === start} onChange={() => setStart(p.course)} className="h-4 w-4 shrink-0 accent-accent outline-none" />
                                <span>
                                    <span className="block font-medium">{p.label}</span>
                                    <span className="block text-sm text-foreground-muted">{p.detail}</span>
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
                <section aria-live="polite" aria-label="Recommended course">
                    <p className="text-sm text-foreground-muted">Start with</p>
                    <h2 className="text-lg font-semibold">{course.title}</h2>
                    <p className="mt-1 max-w-[60ch] text-foreground-muted">{course.description}</p>
                    <ol className="mt-4 space-y-1.5 text-sm">
                        {course.lessons.map((l, i) => (
                            <li key={l.slug} className="flex gap-3">
                                <span className="w-4 shrink-0 text-right tabular-nums text-foreground-muted">{i + 1}</span>
                                <span className="flex-1">{l.title}</span>
                                <span className="shrink-0 tabular-nums text-foreground-muted">{l.minutes} min</span>
                            </li>
                        ))}
                    </ol>
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Button asChild size="lg"><Link href={`/courses/${course.slug}/${course.lessons[0].slug}`}>Start the first lesson</Link></Button>
                        <Link href="/roadmap" className="flex min-h-11 items-center text-sm text-accent hover:underline">See the whole roadmap</Link>
                    </div>
                </section>
            </div>
        </div>
    );
}

/** The one main action: the next lesson, the quiz, or a new course. */
function NextStep({ course }: { course?: CourseMeta }) {
    const progress = useLearnerStore((s) => (course ? s.courses[course.slug] : undefined));
    if (!course) {
        return (
            <section>
                <h2 className="text-xl font-semibold">You have finished every course</h2>
                <p className="mt-1 text-foreground-muted">The best next step is to build something of your own. The guided projects break it into steps.</p>
                <Button asChild size="lg" className="mt-5"><Link href="/projects">Choose a project</Link></Button>
            </section>
        );
    }
    const lesson = nextLesson(course, progress);
    const done = finishedLessons(course, progress);
    return (
        <section aria-label="Next step">
            <p className="text-sm text-foreground-muted">
                {progress ? "Continue" : "Start next"}: <Link href={`/courses/${course.slug}`} className="text-foreground hover:underline">{course.title}</Link>
            </p>
            <h2 className="mt-1 text-balance text-2xl font-semibold tracking-tight">{lesson?.title ?? "Take the quiz"}</h2>
            <p className="mt-1 text-foreground-muted">
                {!lesson ? "You have read every lesson. Pass the quiz to finish the course."
                    : progress ? `${lesson.minutes} minutes`
                    : `${course.description} ${plural(course.lessons.length, "lesson")}, ${minutesOf(course)} minutes.`}
            </p>
            {progress && (
                <div className="mt-5 flex max-w-md items-center gap-4">
                    <Progress value={lessonPercent(course, progress)} aria-label={`${course.title}: lessons finished`} className="h-1.5" />
                    <span className="shrink-0 text-sm tabular-nums text-foreground-muted">{done} of {plural(course.lessons.length, "lesson")}</span>
                </div>
            )}
            <Button asChild size="lg" className="mt-6">
                <Link href={`/courses/${course.slug}/${lesson?.slug ?? "quiz"}`}>{!lesson ? "Take the quiz" : progress ? "Continue" : "Start the first lesson"}</Link>
            </Button>
        </section>
    );
}

const Label = ({ children }: { children: React.ReactNode }) => <h2 className="text-sm text-foreground-muted">{children}</h2>;

/** Today against the goal, what is due, and the last seven days. */
function Today({ now }: { now: number }) {
    const { activities, goal, setGoal } = useLearnerStore();
    const due = useDueCount();
    const week = minutesByDay(activities, now, 7);
    const today = week[6].minutes;
    const most = Math.max(goal, ...week.map((d) => d.minutes));
    const days = streak(activities, now);
    const studiedToday = activities.some((a) => dayKey(a.at) === dayKey(now));

    return (
        <div className="space-y-7">
            <section>
                <Label>Today</Label>
                <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="text-lg font-semibold tabular-nums">{today} of {goal} min</p>
                    <Select aria-label="Daily goal" value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="w-auto text-foreground-muted">
                        {[...new Set([...GOALS, goal])].sort((a, b) => a - b).map((g) => <option key={g} value={g}>Goal: {g} min</option>)}
                    </Select>
                </div>
                <Progress value={Math.min(100, (100 * today) / goal)} aria-label="Today's goal" className="mt-3 h-1.5" />
                {today >= goal && <p className="mt-2 text-sm text-foreground-muted">You have reached today&apos;s goal.</p>}
            </section>

            <section>
                <Label>Review</Label>
                <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="text-lg font-semibold tabular-nums">{due ? `${plural(due, "question")} due` : "Nothing due"}</p>
                    {due > 0 && <Button asChild variant="outline"><Link href="/review">Review now</Link></Button>}
                </div>
            </section>

            <section>
                <Label>Streak</Label>
                <p className="mt-1 text-lg font-semibold tabular-nums">{plural(days, "day")}</p>
                {days > 0 && !studiedToday && <p className="mt-1 text-sm text-foreground-muted">Study today to keep it going.</p>}
                <ol aria-label="Minutes on each of the last seven days" className="mt-3 flex gap-2">
                    {week.map(({ date, minutes }, i) => (
                        <li key={i} className="flex-1 text-center text-xs text-foreground-muted" title={`${date.toLocaleDateString(undefined, { weekday: "long" })}: ${minutes} min`}>
                            <span aria-hidden className="flex h-12 items-end rounded-[var(--radius-xs)] bg-foreground/5">
                                <span className={cn("w-full rounded-[var(--radius-xs)]", i === 6 ? "bg-accent" : "bg-accent/50")} style={{ height: `${(100 * minutes) / most}%` }} />
                            </span>
                            <span aria-hidden className={cn("mt-1.5 block", i === 6 && "font-medium text-foreground")}>{date.toLocaleDateString(undefined, { weekday: "narrow" })}</span>
                            <span className="sr-only">{date.toLocaleDateString(undefined, { weekday: "long" })}: {minutes} minutes</span>
                        </li>
                    ))}
                </ol>
                <Link href="/analytics" className="mt-2 inline-flex min-h-11 items-center text-sm text-accent hover:underline">See all progress</Link>
            </section>
        </div>
    );
}

const ROW_LINK = "-mx-3 flex min-h-11 items-center justify-between gap-4 rounded-[var(--radius-md)] px-3 py-2 hover:bg-surface-hover";

function Home() {
    const { activities, bookmarks, courses, name } = useLearnerStore();
    const [now] = useState(() => Date.now());
    const active = activeCourses(CATALOG, courses);
    const main = active[0] ?? suggestCourse(CATALOG, courses);
    const saved = bookmarks.flatMap((id) => {
        const [slug, lessonSlug] = id.split("/");
        const course = CATALOG.find((c) => c.slug === slug);
        const lesson = course?.lessons.find((l) => l.slug === lessonSlug);
        return course && lesson ? [{ id, title: lesson.title, course: course.title }] : [];
    }).reverse();

    return (
        <div className="space-y-8">
            <h1 className="text-lg text-foreground-muted">Welcome back{name && `, ${name}`}</h1>
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-[auto_1fr]">
                <NextStep course={main} />
                <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1"><Today now={now} /></div>
                <div className="min-w-0 space-y-12">
                    {active.length > 1 && (
                        <section>
                            <h2 className="mb-2 font-semibold">Also in progress</h2>
                            <ul>
                                {active.slice(1, 4).map((c) => (
                                    <li key={c.slug}>
                                        <Link href={`/courses/${c.slug}/${nextLesson(c, courses[c.slug])?.slug ?? "quiz"}`} className={ROW_LINK}>
                                            <span className="min-w-0">
                                                <span className="block">{nextLesson(c, courses[c.slug])?.title ?? "Take the quiz"}</span>
                                                <span className="block text-sm text-foreground-muted">{c.title}</span>
                                            </span>
                                            <span className="shrink-0 text-sm tabular-nums text-foreground-muted">{finishedLessons(c, courses[c.slug])} of {c.lessons.length}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    <section>
                        <h2 className="mb-2 font-semibold">Saved lessons</h2>
                        {saved.length === 0 && <p className="text-foreground-muted">Save a lesson while you read it, and it will be listed here.</p>}
                        <ul>
                            {saved.map((b) => (
                                <li key={b.id}>
                                    <Link href={`/courses/${b.id}`} className={ROW_LINK}>
                                        <span className="min-w-0">
                                            <span className="block">{b.title}</span>
                                            <span className="block text-sm text-foreground-muted">{b.course}</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {activities.length > 0 && (
                        <section className="min-w-0">
                            <h2 className="mb-2 font-semibold">Recent activity</h2>
                            <ul>
                                {activities.slice(-5).reverse().map((a, i) => (
                                    <li key={i} className="flex justify-between gap-4 py-1.5">
                                        <span>{ACTIVITY_LABELS[a.kind]}: {a.label}</span>
                                        <span className="shrink-0 text-sm leading-6 text-foreground-muted">{new Date(a.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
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

export default function HomePage() {
    const mounted = useMounted();
    const isNew = useLearnerStore((s) => !Object.keys(s.courses).length && !s.activities.length && !s.bookmarks.length);
    /* The server cannot know whether this is a returning learner, so it sends only the shape of the page. */
    if (!mounted) return <><h1 className="sr-only">AI Engineering OS</h1><Skeleton className="h-64 w-full max-w-2xl" /></>;
    return isNew ? <Welcome /> : <Home />;
}
