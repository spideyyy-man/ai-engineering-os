"use client";

import { useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { CourseSteps } from "@/components/roadmap/course-steps";
import { PathMap } from "@/components/roadmap/path-map";
import { useStops } from "@/components/roadmap/use-stops";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { GoalRoadmap } from "@/lib/content/roadmaps";

/* From this width the chosen course has a place beside the map. Below it, it opens in a sheet. */
const BESIDE = "(min-width: 1400px)";

export function GoalPath({ roadmap }: { roadmap: GoalRoadmap }) {
    const { stops, size, current, started, progress } = useStops(roadmap);
    const [picked, setPicked] = useState<string>();
    const [sheet, setSheet] = useState(false);
    const heading = useRef<HTMLHeadingElement>(null);
    const opener = useRef<HTMLElement>(null);
    const chosen = stops.find((s) => s.slug === picked) ?? current ?? stops[0];
    const done = stops.filter((s) => s.status === "completed").length;

    const select = (slug: string, event: MouseEvent) => {
        setPicked(slug);
        opener.current = event.currentTarget as HTMLElement;
        if (!window.matchMedia(BESIDE).matches) return setSheet(true);
        /* Pressed with the keyboard: go to the details, and back with Escape. */
        if (event.detail === 0) heading.current?.focus();
    };

    const toggleSheet = (open: boolean) => {
        setSheet(open);
        /* The dialog has no trigger of its own to go back to. */
        if (!open) requestAnimationFrame(() => opener.current?.focus());
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
                <div>
                    <Link href="/roadmaps" className="inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline">All roadmaps</Link>
                    <h1 className="max-w-[24ch] text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">{roadmap.title}</h1>
                    <p className="mt-3 text-foreground-muted">
                        A good fit if {roadmap.for}. {size}. {done} of {stops.length} done.
                    </p>
                </div>
                <div className="shrink-0 md:w-[300px]">
                    <p className="mb-3">
                        <span className="block text-sm text-foreground-muted">{!current ? "You have finished this roadmap" : started ? "Next for you" : "The first lesson"}</span>
                        <span className="font-medium">{current ? current.next.title : "Keep it fresh with a short review"}</span>
                    </p>
                    <Button asChild size="xl" className="w-full">
                        <Link href={current ? current.next.href : "/review"}>{!current ? "Review" : started ? "Continue" : "Start"}</Link>
                    </Button>
                </div>
            </header>

            <div className="min-[1400px]:grid min-[1400px]:grid-cols-[minmax(0,1fr)_300px] min-[1400px]:gap-6">
                <PathMap stops={stops} outcome={roadmap.outcome} progress={progress} here={current?.slug} selected={chosen.slug} onSelect={select} />
                <section
                    aria-labelledby="chosen"
                    onKeyDown={(e) => e.key === "Escape" && opener.current?.focus()}
                    className="sticky top-6 hidden max-h-[calc(100dvh-6.5rem)] self-start overflow-y-auto rounded-[var(--radius-lg)] border border-border bg-surface p-5 min-[1400px]:block"
                >
                    <h2 id="chosen" ref={heading} tabIndex={-1} className="text-xl font-semibold leading-tight outline-none">{chosen.title}</h2>
                    <p className="mb-3 mt-2 text-sm text-foreground-muted">{chosen.description}</p>
                    <CourseSteps stop={chosen} />
                </section>
            </div>

            <Dialog open={sheet} onOpenChange={toggleSheet}>
                <DialogContent title={chosen.title} description={chosen.description} className="max-md:bottom-0 max-md:top-auto max-md:w-full max-md:max-w-none max-md:translate-y-0 max-md:rounded-b-none">
                    <CourseSteps stop={chosen} />
                </DialogContent>
            </Dialog>
        </div>
    );
}
