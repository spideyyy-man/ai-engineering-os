"use client";

import { useState } from "react";
import Link from "next/link";
import { tint } from "@/components/labs/cells";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatTile } from "@/components/shared/stat-tile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { bestScore, dailyCounts, finishedLessons, mastery, streak, weeklyMinutes, type CourseProgress } from "@/lib/progress";
import { INTERVALS, type Card } from "@/lib/review";
import { knownCards } from "@/lib/review-session";
import { STAGES, stageId } from "@/lib/stages";
import { KNOWN_QUESTIONS, useDueCount } from "@/hooks/use-due-count";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const MOST = 4;
/* From neutral to warm, on every surface in both themes. */
const heat = (count: number) => tint(Math.min(count, MOST) / MOST);
const WEEKS = 26;

const things = (count: number) => `${count} ${count === 1 ? "activity" : "activities"}`;
const duration = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`);
/* `day` is YYYY-MM-DD in local time. Read alone, it would be taken as UTC. */
const showDay = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00`).toLocaleDateString("en-GB", options);

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
    return (
        <section aria-labelledby={id} className="space-y-4">
            <div>
                <h2 id={id} className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
                <p className="mt-1 max-w-[68ch] text-base text-foreground-muted">{description}</p>
            </div>
            {children}
        </section>
    );
}

/** Columns of cells, one cell for each `unit`. Every column carries its number, so the list is its own text alternative. */
function Columns({ columns, unit, noun }: { columns: { name: string; count: number }[]; unit: number; noun: string }) {
    const height = Math.max(4, ...columns.map((c) => Math.ceil(c.count / unit)));
    return (
        <ol className="flex max-w-md gap-1 sm:gap-1.5">
            {columns.map(({ name, count }, c) => (
                <li key={name} className="flex min-w-0 flex-1 flex-col justify-end text-center text-xs text-foreground-muted">
                    <span className={cn("mb-1 text-sm tabular-nums", count > 0 && "font-semibold text-foreground")}>{count}<span className="sr-only"> {noun}: </span></span>
                    <span aria-hidden className="flex flex-col-reverse gap-[3px]" style={{ minHeight: "1rem" }}>
                        {Array.from({ length: Math.max(1, Math.ceil(count / unit)) }, (_, i) => (
                            <span key={i} className="animate-pop h-4 rounded-[var(--radius-xs)]" style={{ background: tint(count ? 0.35 + (0.65 * (i + 1)) / height : 0), "--i": c + i } as React.CSSProperties} />
                        ))}
                    </span>
                    <span className="flex h-9 items-start justify-center pt-1.5 leading-tight">{name}</span>
                </li>
            ))}
        </ol>
    );
}

/** The smallest of these units that keeps a column at ten cells or fewer. */
const unitFor = (most: number, units: number[]) => units.find((u) => most / u <= 10) ?? Math.ceil(most / 10);

function Weeks({ weeks }: { weeks: { week: string; minutes: number }[] }) {
    const unit = unitFor(Math.max(...weeks.map((w) => w.minutes)), [5, 10, 15, 30, 60, 120]);
    const name = (week: string) => {
        const [month, day] = week.split("/").map(Number);
        return new Date(2024, month - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    };
    return (
        <Section id="weeks" title="Minutes per week" description={`Estimated from what you finished. A cell is ${unit} minutes, and a week starts on Sunday.`}>
            <Columns noun="minutes in the week of" unit={unit} columns={weeks.map(({ week, minutes }, i) => ({ name: i === weeks.length - 1 ? "This week" : name(week), count: minutes }))} />
        </Section>
    );
}

/** How far the questions met so far have moved along the review schedule. */
function Memory({ cards }: { cards: Record<string, Card> }) {
    const known = Object.values(knownCards(cards, KNOWN_QUESTIONS));
    const columns = INTERVALS.map((days, box) => ({ name: box ? `${days} d` : "Again", count: known.filter((c) => c.box === box).length }));
    const unit = unitFor(Math.max(...columns.map((c) => c.count)), [1, 2, 5, 10]);
    return (
        <Section id="memory" title="What you remember" description={known.length ? `Each right answer in review moves a question to the right, to a longer wait. ${unit === 1 ? "A cell is one question." : `A cell is ${unit} questions.`}` : "Answer questions in lessons and quizzes, and they are counted here."}>
            {known.length > 0 && <Columns noun="questions, wait" unit={unit} columns={columns} />}
        </Section>
    );
}

function Heatmap({ days }: { days: { day: string; count: number }[] }) {
    const [hovered, setHovered] = useState<number>();
    const active = days.filter((d) => d.count > 0);
    const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => days[i * 7].day);
    const shown = hovered === undefined ? undefined : days[hovered];

    return (
        <div className="max-w-4xl">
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
                        <span key={day} data-day={i} className={cn("aspect-square rounded-[4px]", i === hovered && "outline-2 outline-foreground")} style={{ background: heat(count) }} />
                    ))}
                </div>
                <div className="mt-3 flex items-center justify-between gap-4 text-sm text-foreground-muted">
                    <p>{shown ? <><span className="font-medium text-foreground">{things(shown.count)}</span> on {showDay(shown.day, { weekday: "short", day: "numeric", month: "long" })}</> : "Point at or tap a day"}</p>
                    <p className="flex shrink-0 items-center gap-1 text-xs">Less {Array.from({ length: MOST + 1 }, (_, i) => <span key={i} className="h-3.5 w-3.5 rounded-[3px]" style={{ background: heat(i) }} />)} More</p>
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

const CELL = "h-5 w-5 rounded-[var(--radius-xs)]";

/** Every course as a row of cells: one for each lesson, and a last one for the quiz. */
function Mastery({ progress }: { progress: Record<string, CourseProgress> }) {
    return (
        <div className="grid gap-x-12 gap-y-9 lg:grid-cols-2">
            {Object.entries(STAGES).map(([stage, slugs]) => (
                <section key={stage} data-stage={stageId(stage)} aria-label={stage}>
                    <h3 className="text-lg font-bold text-stage">{stage}</h3>
                    <ul className="mt-2 space-y-1">
                        {CATALOG.filter((c) => slugs.includes(c.slug)).sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug)).map((course) => {
                            const p = progress[course.slug];
                            const score = bestScore(p);
                            return (
                                <li key={course.slug}>
                                    <Link href={`/courses/${course.slug}`} className="group grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-1.5 sm:grid-cols-[minmax(0,1fr)_9.5rem_3rem]">
                                        <span className={cn("min-w-0 text-base underline-offset-4 group-hover:underline", p ? "text-foreground" : "text-foreground-muted")}>{course.title}</span>
                                        <span aria-hidden className="flex flex-wrap gap-[3px] max-sm:col-span-2 max-sm:row-start-2">
                                            {course.lessons.map((l) => <span key={l.slug} className={cn(CELL, p?.lessons.includes(l.slug) ? "bg-stage" : "bg-[hsl(var(--cell-zero))]")} />)}
                                            <span className={cn(CELL, "ml-1.5 overflow-hidden bg-[hsl(var(--cell-zero))]")}><span className="block h-full bg-stage" style={{ width: `${score}%` }} /></span>
                                        </span>
                                        <span className="text-right text-base tabular-nums text-foreground">
                                            {p ? `${mastery(course, p)}%` : <span className="sr-only">Not started</span>}
                                            {p && <span className="sr-only"> mastery, {finishedLessons(course, p)} of {course.lessons.length} lessons, {p.scores.length ? `best quiz score ${score}%` : "quiz not taken"}</span>}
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

function Report() {
    const { activities, courses, cards } = useLearnerStore();
    const due = useDueCount();
    const [now] = useState(() => Date.now());

    if (activities.length === 0) {
        return (
            <EmptyState
                title="Nothing to show yet"
                description="Finish a lesson, take a quiz or run some code, and this page fills up with cells."
                action={<Button asChild size="lg"><Link href="/courses">Choose a course</Link></Button>}
            />
        );
    }

    const days = dailyCounts(activities, now, WEEKS);

    return (
        <>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
                <StatTile label="Day streak" value={String(streak(activities, now))} />
                <StatTile label="Study time" value={duration(activities.reduce((sum, a) => sum + a.minutes, 0))} sub="Estimated" />
                <StatTile label="Lessons done" value={String(CATALOG.reduce((sum, c) => sum + finishedLessons(c, courses[c.slug]), 0))} sub={`of ${CATALOG.reduce((sum, c) => sum + c.lessons.length, 0)}`} />
                <div>
                    <StatTile label="Due for review" value={String(due)} />
                    {due > 0 && <Link href="/review" className="inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline sm:min-h-0">Review now</Link>}
                </div>
            </div>

            <Section id="days" title="Activity" description={`Active on ${days.filter((d) => d.count > 0).length} days in the last ${WEEKS} weeks. Each cell is a day.`}>
                <Heatmap days={days} />
            </Section>
            <Section id="mastery" title="Courses" description="A cell for each lesson, and the last one for your best quiz score. The number is your mastery: half lessons, half quiz.">
                <Mastery progress={courses} />
            </Section>
            <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
                <Weeks weeks={weeklyMinutes(activities, now, 8)} />
                <Memory cards={cards} />
            </div>
        </>
    );
}

export function Analytics() {
    const mounted = useMounted();
    return (
        <div className="space-y-12">
            <PageHeader hero title="Progress" description="Counted from what you have done in this browser." />
            {/* Dates and saved progress exist only in the browser. */}
            {mounted ? <Report /> : <Skeleton className="h-96 w-full" />}
        </div>
    );
}
