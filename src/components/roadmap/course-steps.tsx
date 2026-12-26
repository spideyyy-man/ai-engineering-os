import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Stop } from "./use-stops";

const ACTION = { new: "Start this course", started: "Continue this course", completed: "Open the course" };

/** The lessons of the chosen course, and a way in. */
export function CourseSteps({ stop }: { stop: Stop }) {
    return (
        <div data-stage={stop.stage}>
            <ol className="-mx-2">
                {stop.steps.map((step, i) => {
                    const done = stop.status === "completed" || step.done;
                    const quiz = i === stop.steps.length - 1;
                    return (
                        <li key={step.href}>
                            <Link href={step.href} className="flex min-h-10 items-center gap-3 rounded-[var(--radius-sm)] px-2 py-1.5 text-sm hover:bg-surface-hover pointer-coarse:min-h-11">
                                <span aria-hidden className={cn("h-4 w-4 shrink-0 rounded-[var(--radius-xs)] border-2 border-stage", quiz && "scale-85 rotate-45", done && "bg-stage")} />
                                <span className="flex-1">
                                    {step.title}
                                    {done && <span className="sr-only"> (done)</span>}
                                </span>
                                {step.minutes && <span className="shrink-0 tabular-nums text-foreground-muted">{step.minutes} min</span>}
                            </Link>
                        </li>
                    );
                })}
            </ol>
            <Button asChild variant="outline" className="mt-4 w-full">
                <Link href={stop.status === "completed" ? `/courses/${stop.slug}` : stop.next.href}>{ACTION[stop.status]}</Link>
            </Button>
        </div>
    );
}
