"use client";

import type { PointerEvent } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight, Circle, CircleDot, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { NodeState } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const STATES: Record<NodeState, { label: string; icon: typeof Lock; color: string; tile: string }> = {
    done: { label: "Done", icon: CheckCircle2, color: "text-success", tile: "var(--success)" },
    "in-progress": { label: "In progress", icon: CircleDot, color: "text-accent", tile: "var(--accent)" },
    available: { label: "Available", icon: Circle, color: "text-info", tile: "var(--info)" },
    locked: { label: "Locked", icon: Lock, color: "text-foreground-subtle", tile: "var(--border-hover)" },
};

export interface PathStop {
    id: string;
    title: string;
    stage: string;
    state: NodeState;
    lessons?: { done: number; total: number };
    link: { label: string; href: string };
}

/* The ground is a flat plane, tilted away from the viewer. Stops stand on it, STEP pixels apart. */
const TILT = 58;
const STEP = 150;
const SWAY = 100;
const EDGE = 60;

const stopX = (i: number) => Math.round(Math.sin(i * 1.15) * SWAY);
const stopY = (i: number) => -i * STEP;
const CUBE_FACES = ["", "rotateY(90deg)", "rotateY(180deg)", "rotateY(270deg)", "rotateX(90deg)", "rotateX(270deg)"];

interface LearningPathProps {
    stops: PathStop[];
    selectedId: string;
    /** Where the learner is now. */
    currentId: string;
    onSelect: (id: string) => void;
}

/** The roadmap as a road in 3D, drawn with CSS only. The list below it offers the same topics to screen readers. */
export function LearningPath({ stops, selectedId, currentId, onSelect }: LearningPathProps) {
    const at = stops.findIndex((s) => s.id === selectedId);
    const here = stops.findIndex((s) => s.id === currentId);
    const selected = stops[at];
    const length = (stops.length - 1) * STEP;

    const turn = (e: PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--turn", `${((e.clientX - box.left) / box.width - 0.5) * 10}deg`);
    };

    return (
        <section aria-label="Your learning path" className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-background-secondary">
            <div aria-hidden className="path-scene relative h-[360px] select-none overflow-hidden sm:h-[420px]" onPointerMove={turn}>
                <div
                    className="path-3d path-move absolute bottom-[120px] left-1/2 h-0 w-0"
                    style={{ transform: `rotateY(var(--turn, 0deg)) rotateX(${TILT}deg) translate3d(${-stopX(at) / 2}px, ${-stopY(at)}px, 0)` }}
                >
                    <svg
                        className="absolute max-w-none"
                        style={{ left: -SWAY - EDGE, top: -length - EDGE }}
                        width={2 * (SWAY + EDGE)}
                        height={length + 2 * EDGE}
                        viewBox={`${-SWAY - EDGE} ${-length - EDGE} ${2 * (SWAY + EDGE)} ${length + 2 * EDGE}`}
                        fill="none"
                        strokeLinecap="round"
                    >
                        {stops.slice(1).map((stop, i) => {
                            const [x1, y1, x2, y2] = [stopX(i), stopY(i), stopX(i + 1), stopY(i + 1)];
                            const d = `M${x1} ${y1} C${x1} ${y1 - STEP / 2} ${x2} ${y2 + STEP / 2} ${x2} ${y2}`;
                            return (
                                <g key={stop.id}>
                                    <path d={d} strokeWidth={30} className="stroke-border" />
                                    {stop.state === "done" && <path d={d} strokeWidth={18} className="stroke-success" />}
                                    {(stop.state === "available" || stop.state === "in-progress") && (
                                        <path d={d} strokeWidth={8} strokeDasharray="2 18" className="path-flow stroke-accent" />
                                    )}
                                </g>
                            );
                        })}
                    </svg>

                    {stops.map((stop, i) => {
                        const { icon: Icon, tile } = STATES[stop.state];
                        const place = `translate3d(${stopX(i)}px, ${stopY(i)}px, 0)`;
                        return (
                            /* Stops behind the camera would fill the screen */
                            <div key={stop.id} className={cn("path-3d path-fade", i < at - 1 && "invisible")}>
                                {stop.stage !== stops[i - 1]?.stage && (
                                    <span
                                        className="absolute w-40 text-center text-lg font-bold uppercase tracking-widest text-foreground-muted"
                                        style={{ transform: `translate3d(${stopX(i) > 0 ? stopX(i) - 220 : stopX(i) + 60}px, ${stopY(i) - 14}px, 0)` }}
                                    >
                                        {stop.stage}
                                    </span>
                                )}
                                <span
                                    className="path-tile absolute -left-11 -top-11 h-[88px] w-[88px] rounded-full"
                                    style={{
                                        transform: `${place} translateZ(${i === at ? 14 : 2}px)`,
                                        background: `hsl(${tile})`,
                                        boxShadow: `0 ${i === at ? 24 : 12}px 0 color-mix(in srgb, hsl(${tile}) 60%, black)`,
                                    }}
                                />
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => onSelect(stop.id)}
                                    className="absolute bottom-0 left-[-75px] flex w-[150px] origin-bottom cursor-pointer flex-col items-center gap-1"
                                    style={{ transform: `${place} translateZ(16px) rotateX(${-TILT}deg)` }}
                                >
                                    <span
                                        className={cn(
                                            "rounded-[var(--radius-md)] border bg-surface px-2.5 py-1 text-xs font-semibold text-foreground shadow-md",
                                            i === at ? "border-accent" : "border-border"
                                        )}
                                    >
                                        {stop.title}
                                    </span>
                                    <Icon className="h-7 w-7 text-white drop-shadow" />
                                    {stop.lessons && (
                                        <span className="flex gap-1">
                                            {Array.from({ length: stop.lessons.total }, (_, n) => (
                                                <span key={n} className={cn("h-1.5 w-1.5 rounded-full bg-white", n >= stop.lessons!.done && "opacity-35")} />
                                            ))}
                                        </span>
                                    )}
                                </button>
                            </div>
                        );
                    })}

                    {/* You are here */}
                    <div
                        className={cn("path-3d path-move path-fade absolute", here < at - 1 && "invisible")}
                        style={{ transform: `translate3d(${stopX(here)}px, ${stopY(here)}px, 125px) rotateX(${-TILT}deg)` }}
                    >
                        <div className="path-3d path-cube absolute -left-3 -top-3 h-6 w-6">
                            {CUBE_FACES.map((face) => (
                                <span key={face} className="absolute inset-0 border border-white/60 bg-accent/85" style={{ transform: `${face} translateZ(12px)` }} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border bg-surface p-4">
                <Button variant="outline" size="icon-sm" aria-label="Previous topic" disabled={at === 0} onClick={() => onSelect(stops[at - 1].id)}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon-sm" aria-label="Next topic" disabled={at === stops.length - 1} onClick={() => onSelect(stops[at + 1].id)}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{selected.title}</p>
                    <p className="text-xs text-foreground-muted">
                        Stop {at + 1} of {stops.length}
                        {selected.lessons && ` · ${selected.lessons.done} of ${selected.lessons.total} lessons`}
                    </p>
                </div>
                <Badge variant={selected.state === "done" ? "success" : "secondary"}>{STATES[selected.state].label}</Badge>
                {at !== here && <Button size="sm" variant="outline" onClick={() => onSelect(currentId)}>Back to where I am</Button>}
                <Button asChild size="sm"><Link href={selected.link.href}>{selected.link.label}</Link></Button>
            </div>
        </section>
    );
}
