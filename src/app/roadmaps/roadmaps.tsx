"use client";

import { Fragment } from "react";
import Link from "next/link";
import { CourseArt } from "@/components/art/course-art";
import { GoalCells } from "@/components/roadmap/goal-cells";
import { useStops } from "@/components/roadmap/use-stops";
import { ROADMAPS, type GoalRoadmap } from "@/lib/content/roadmaps";
import { cn } from "@/lib/utils";

/** One goal, with its courses as a short piece of path. */
function Goal({ roadmap, index }: { roadmap: GoalRoadmap; index: number }) {
    const { stops, size, started, progress } = useStops(roadmap);
    return (
        <li className="animate-rise" style={{ "--i": index } as React.CSSProperties}>
            <Link
                href={`/roadmaps/${roadmap.slug}`}
                className="group grid gap-5 rounded-[var(--radius-xl)] border border-border bg-surface p-5 shadow-[0_4px_0_hsl(var(--border))] transition-[transform,box-shadow,border-color] hover:-translate-y-0.5 hover:border-border-hover hover:shadow-[0_6px_0_hsl(var(--border-hover))] active:translate-y-1 active:shadow-none sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-10"
            >
                <div>
                    <h2 className="text-balance text-2xl font-semibold leading-tight">{roadmap.title}</h2>
                    <p className="mt-2 text-pretty text-foreground-muted">{roadmap.outcome}</p>
                    <p className="mt-3 text-sm tabular-nums text-foreground-muted">
                        {size}
                        {started && <span className="font-medium text-accent"> · {progress === 1 ? "Done" : `${Math.round(100 * progress)}% done`}</span>}
                    </p>
                </div>
                <div aria-hidden className="flex items-center gap-1.5 sm:gap-2">
                    {stops.map((stop) => (
                        <Fragment key={stop.slug}>
                            <span data-stage={stop.stage} className="min-w-0 max-w-28 flex-1 overflow-hidden rounded-[var(--radius-sm)] border-2 border-stage"><CourseArt slug={stop.slug} /></span>
                            <span data-stage={stop.stage} className={cn("h-2.5 w-2.5 shrink-0 rounded-[3px] border-2 border-stage sm:h-3.5 sm:w-3.5", stop.status === "completed" && "bg-stage")} />
                        </Fragment>
                    ))}
                    <GoalCells progress={progress} className="w-9 shrink-0 sm:w-14" />
                </div>
            </Link>
        </li>
    );
}

export function Roadmaps() {
    const link = "text-accent underline underline-offset-4";
    return (
        <div className="space-y-8">
            <header>
                <h1 className="max-w-[16ch] text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">What do you want to be able to do?</h1>
                <p className="mt-4 max-w-[60ch] text-lg text-foreground-muted">
                    Pick one if you want an order to follow. If not, <Link href="/courses" className={link}>open any course</Link>.
                </p>
            </header>
            <ul className="space-y-4">
                {ROADMAPS.map((r, i) => <Goal key={r.slug} roadmap={r} index={i} />)}
            </ul>
            <p className="text-sm text-foreground-muted">
                Want everything, from Python to agents? See the <Link href="/roadmap" className={link}>AI engineering roadmap</Link>.
            </p>
        </div>
    );
}
