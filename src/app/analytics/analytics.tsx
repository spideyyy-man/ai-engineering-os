"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatTile } from "@/components/shared/stat-tile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { bestScore, dailyCounts, finishedLessons, mastery, nextLesson, streak, weeklyMinutes, type CourseProgress } from "@/lib/progress";
import { dueCount } from "@/lib/review";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

/* One colour that gets stronger, on every surface in both themes. */
const HEAT = ["bg-foreground/[0.07]", "bg-accent/45", "bg-accent/65", "bg-accent/85", "bg-accent"];
const heat = (count: number) => HEAT[Math.min(count, HEAT.length - 1)];
const WEEKS = 26;

const things = (count: number) => `${count} ${count === 1 ? "activity" : "activities"}`;
const duration = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`);
/* `day` is YYYY-MM-DD in local time. Read alone, it would be taken as UTC. */
const showDay = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00`).toLocaleDateString("en-GB", options);

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
    return (
        <section aria-labelledby={id} className="space-y-4">
            <div>
                <h2 id={id} className="text-lg font-semibold text-foreground">{title}</h2>
                <p className="mt-0.5 text-sm text-foreground-muted">{description}</p>
            </div>
            {children}
        </section>
    );
}

function WeekChart({ weeks }: { weeks: { week: string; minutes: number }[] }) {
    const max = Math.max(...weeks.map((w) => w.minutes), 1);
    /* Every bar carries its value, so the list is its own text alternative. */
    return (
        <ol className="flex h-48 max-w-2xl gap-1 sm:gap-3">
            {weeks.map(({ week, minutes }, i) => {
                const [month, day] = week.split("/").map(Number);
                const label = new Date(2024, month - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
                return (
                    <li key={week} className="flex min-w-0 flex-1 flex-col items-center text-center text-xs text-foreground-muted">
                        <span className="flex w-full flex-1 flex-col items-center justify-end border-b border-border-hover">
                            <span className={cn("order-first tabular-nums", minutes > 0 && "font-medium text-foreground")}>
                                {minutes}<span className="sr-only"> minutes in the week of</span>
                            </span>
                            {minutes > 0 && <span aria-hidden className="mt-1 w-full max-w-6 rounded-t-[4px] bg-accent" style={{ height: `${(80 * minutes) / max}%` }} />}
                        </span>
                        <span className="h-9 pt-1.5 leading-tight">{i === weeks.length - 1 ? "This week" : label}</span>
                    </li>
                );
            })}
        </ol>
    );
}

function Heatmap({ days }: { days: { day: string; count: number }[] }) {
    const [hovered, setHovered] = useState<number>();
    const active = days.filter((d) => d.count > 0);
    const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => days[i * 7].day);
    const shown = hovered === undefined ? undefined : days[hovered];

    return (
        <div className="max-w-2xl">
            <div aria-hidden onPointerLeave={() => setHovered(undefined)}>
                <div className="mb-1 grid h-4 text-xs text-foreground-muted" style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}>
                    {weeks.map((day, i) => {
                        const isNew = i > 0 && day.slice(0, 7) !== weeks[i - 1].slice(0, 7);
                        /* No room for a name in the last column */
                        return <span key={day} className="overflow-visible whitespace-nowrap">{isNew && i < weeks.length - 1 && showDay(day, { month: "short" })}</span>;
                    })}
                </div>
                <div
                    className="grid grid-flow-col grid-rows-7 gap-[3px]"
                    style={{ gridAutoColumns: "minmax(0, 1fr)" }}
                    onPointerOver={(e) => {
                        const index = (e.target as HTMLElement).dataset.day;
                        if (index) setHovered(Number(index));
                    }}
                >
                    {days.map(({ day, count }, i) => (
                        <span key={day} data-day={i} className={cn("aspect-square rounded-[3px]", heat(count), i === hovered && "outline-2 outline-foreground")} />
                    ))}
                </div>
                <div className="mt-3 flex items-center justify-between gap-4 text-sm text-foreground-muted">
                    <p>{shown ? <><span className="font-medium text-foreground">{things(shown.count)}</span> on {showDay(shown.day, { weekday: "short", day: "numeric", month: "long" })}</> : "Point at or tap a day"}</p>
                    <p className="flex shrink-0 items-center gap-1 text-xs">Less {HEAT.map((h) => <span key={h} className={cn("h-3 w-3 rounded-[3px]", h)} />)} More</p>
                </div>
            </div>
            <details>
                <summary className="flex min-h-11 w-fit cursor-pointer items-center rounded-[var(--radius-sm)] text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Show as a table
                </summary>
                <table className="w-full max-w-sm text-left text-sm">
                    <thead className="text-foreground-muted"><tr><th scope="col" className="py-2 font-medium">Day</th><th scope="col" className="py-2 text-right font-medium">Activities</th></tr></thead>
                    <tbody>
                        {active.toReversed().map(({ day, count }) => (
                            <tr key={day} className="border-t border-border"><td className="py-2 text-foreground">{showDay(day, { day: "numeric", month: "long", year: "numeric" })}</td><td className="py-2 text-right tabular-nums text-foreground">{count}</td></tr>
                        ))}
                    </tbody>
                </table>
            </details>
        </div>
    );
}

function MasteryList({ progress }: { progress: Record<string, CourseProgress> }) {
    const started = CATALOG.filter((c) => progress[c.slug])
        .map((course) => ({ course, score: mastery(course, progress[course.slug]) }))
        .sort((a, b) => a.score - b.score);
    if (!started.length) return <p className="text-sm text-foreground-muted">Finish a lesson to see its course here.</p>;
    return (
        <>
            <ul className="divide-y divide-border border-y border-border">
                {started.map(({ course, score }) => {
                    const p = progress[course.slug];
                    const lesson = nextLesson(course, p);
                    return (
                        <li key={course.slug} className="grid gap-x-6 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center">
                            <div className="min-w-0">
                                <Link href={`/courses/${course.slug}${lesson ? "" : "/quiz"}`} className="inline-flex min-h-11 items-center text-base text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-0">{course.title}</Link>
                                <p className="text-sm text-foreground-muted">
                                    {finishedLessons(course, p)} of {course.lessons.length} lessons · {p.scores.length ? `best quiz score ${bestScore(p)}%` : "quiz not taken"}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span aria-hidden className="h-2 flex-1 rounded-full bg-accent/15"><span className="block h-full rounded-full bg-accent" style={{ width: `${score}%` }} /></span>
                                <span className="w-10 text-right text-sm tabular-nums text-foreground">{score}%</span>
                            </div>
                        </li>
                    );
                })}
            </ul>
            {started.length < CATALOG.length && <p className="text-sm text-foreground-muted">{CATALOG.length - started.length} courses not started.</p>}
        </>
    );
}

function Report() {
    const { activities, courses, cards } = useLearnerStore();
    const [now] = useState(() => Date.now());

    if (activities.length === 0) {
        return (
            <EmptyState
                title="Nothing to show yet"
                description="Finish a lesson, take a quiz or run some code, and your charts build up here."
                action={<Button asChild><Link href="/roadmap">Find your first lesson</Link></Button>}
            />
        );
    }

    const days = dailyCounts(activities, now, WEEKS);
    const due = dueCount(cards, now);

    return (
        <>
            <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-5 sm:grid-cols-4">
                <StatTile label="Day streak" value={String(streak(activities, now))} />
                <StatTile label="Study time" value={duration(activities.reduce((sum, a) => sum + a.minutes, 0))} sub="Estimated" />
                <StatTile label="Lessons done" value={String(CATALOG.reduce((sum, c) => sum + finishedLessons(c, courses[c.slug]), 0))} sub={`of ${CATALOG.reduce((sum, c) => sum + c.lessons.length, 0)}`} />
                <div>
                    <StatTile label="Due for review" value={String(due)} />
                    {due > 0 && <Link href="/review" className="inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline sm:min-h-0">Review now</Link>}
                </div>
            </div>

            <Section id="mastery" title="Mastery by course" description="Half lessons finished, half best quiz score. Lowest first, so start at the top.">
                <MasteryList progress={courses} />
            </Section>
            <Section id="weeks" title="Minutes per week" description="Estimated from what you finished. Weeks start on Sunday.">
                <WeekChart weeks={weeklyMinutes(activities, now, 8)} />
            </Section>
            <Section id="days" title="Activity" description={`Active on ${days.filter((d) => d.count > 0).length} days in the last ${WEEKS} weeks. Each square is a day.`}>
                <Heatmap days={days} />
            </Section>
        </>
    );
}

export function Analytics() {
    const mounted = useMounted();
    return (
        <div className="mx-auto max-w-4xl space-y-10">
            <PageHeader title="Analytics" description="Built from what you have done in this browser." />
            {/* Dates and saved progress exist only in the browser. */}
            {mounted ? <Report /> : <Skeleton className="h-96 w-full" />}
        </div>
    );
}
