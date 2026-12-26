"use client";

import { useId, useState, type CSSProperties, type MouseEvent } from "react";
import { Check } from "lucide-react";
import { CourseArt } from "@/components/art/course-art";
import { cn } from "@/lib/utils";
import { GoalCells } from "./goal-cells";
import { narrowLayout, placeSteps, wideLayout, type MapLayout } from "./layout";
import type { Stop } from "./use-stops";

const vars = (values: Record<string, number>) => values as CSSProperties;

/** The ground, lit in the colour of each course, and the path with one cell for each lesson. */
function Ground({ layout, stops, here, active, className }: { layout: MapLayout; stops: Stop[]; here?: string; active?: string; className: string }) {
    const id = useId();
    const { columns, rows, tiles, legs } = layout;
    let order = 0;
    return (
        <svg aria-hidden viewBox={`0 0 ${columns} ${rows}`} className={cn("absolute inset-0 h-full w-full", className)}>
            <defs>
                <pattern id={`${id}cells`} width={1} height={1} patternUnits="userSpaceOnUse">
                    <rect x={0.05} y={0.05} width={0.9} height={0.9} rx={0.2} fill="white" />
                </pattern>
                <mask id={`${id}grid`} maskUnits="userSpaceOnUse" x={0} y={0} width={columns} height={rows}>
                    <rect width={columns} height={rows} fill={`url(#${id}cells)`} />
                </mask>
            </defs>
            <g mask={`url(#${id}grid)`}>
                <rect width={columns} height={rows} className="fill-background-secondary" />
                {stops.map(({ slug, stage, status }, i) => (
                    <g key={slug} data-stage={stage} className="transition-opacity duration-700" opacity={status === "completed" ? 1 : status === "started" ? 0.6 : 0.35}>
                        <radialGradient id={`${id}${slug}`}>
                            <stop offset="0.35" stopColor="hsl(var(--stage))" stopOpacity={0.55} />
                            <stop offset="1" stopColor="hsl(var(--stage))" stopOpacity={0} />
                        </radialGradient>
                        <ellipse cx={tiles[i][0] + 3.5} cy={tiles[i][1] + 3} rx={9} ry={8} fill={`url(#${id}${slug})`} />
                    </g>
                ))}
            </g>
            {stops.map((stop, i) => {
                const { cells: steps, size } = placeSteps(legs[i], stop.steps.length);
                const next = stop.slug === here ? stop.steps.findIndex((s) => !s.done) : -1;
                return (
                    <g key={stop.slug} data-stage={stop.stage}>
                        {legs[i].map(([c, r]) => {
                            const step = steps.findIndex(([x, y]) => x === c && y === r);
                            order++;
                            return step < 0 && <rect key={`${c},${r}`} x={c + 0.3} y={r + 0.3} width={0.4} height={0.4} rx={0.12} className="animate-pop origin-center fill-foreground-subtle [transform-box:fill-box]" style={vars({ "--i": order * 0.6 })} />;
                        })}
                        {steps.map(([c, r], n) => {
                            /* The quiz is a cell on its corner */
                            const quiz = n === steps.length - 1;
                            const side = quiz ? size * 0.78 : size;
                            const box = { x: c + (1 - side) / 2, y: r + (1 - side) / 2, width: side, height: side, rx: side * 0.22 };
                            const done = stop.status === "completed" || stop.steps[n].done;
                            const delay = order * 0.6 - (steps.length - n);
                            return (
                                <g key={n} transform={quiz ? `rotate(45 ${c + 0.5} ${r + 0.5})` : undefined}>
                                    {n === next && <rect {...box} className="origin-center animate-ping fill-accent [animation-duration:2.4s] [transform-box:fill-box] group-focus-within/map:[animation-play-state:paused] group-hover/map:[animation-play-state:paused]" />}
                                    <rect
                                        {...box}
                                        strokeWidth={0.1}
                                        className={cn("animate-pop origin-center fill-surface transition-[stroke] [transform-box:fill-box]", n === next ? "stroke-accent" : stop.slug === active ? "stroke-foreground" : "stroke-stage")}
                                        style={vars({ "--i": delay })}
                                    />
                                    {done && <rect {...box} className="animate-pop origin-center fill-stage [transform-box:fill-box]" style={vars({ "--i": delay + 12 })} />}
                                </g>
                            );
                        })}
                    </g>
                );
            })}
        </svg>
    );
}

/* A tile is placed by its cell: --c and --r on narrow screens, --wc and --wr on wide ones. */
const PLACE = "absolute left-[calc(var(--c)*var(--cell))] top-[calc(var(--r)*var(--cell))] md:left-[calc(var(--wc)*var(--cell))] md:top-[calc(var(--wr)*var(--cell))]";

const stateOf = (stop: Stop) =>
    stop.status === "completed" ? "Done" : stop.status === "started" ? `${stop.steps.filter((s) => s.done).length} of ${stop.steps.length} steps done` : `${stop.lessons} ${stop.lessons === 1 ? "lesson" : "lessons"}, ${stop.minutes} min`;

interface PathMapProps {
    stops: Stop[];
    outcome: string;
    progress: number;
    /** The course the learner is in, or none when all are done. */
    here?: string;
    selected: string;
    onSelect: (slug: string, event: MouseEvent) => void;
}

/** A roadmap as a map. The courses are an ordered list of buttons, so it works without the drawing. */
export function PathMap({ stops, outcome, progress, here, selected, onSelect }: PathMapProps) {
    const [pointed, setPointed] = useState<string>();
    const wide = wideLayout(stops.length);
    const narrow = narrowLayout(stops.length);
    const place = (i: number) => ({ "--c": narrow.tiles[i][0], "--r": narrow.tiles[i][1], "--wc": wide.tiles[i][0], "--wr": wide.tiles[i][1] });
    const ground = { stops, here, active: pointed };

    return (
        <div className="@container mx-auto w-full max-w-[440px] md:max-w-none">
            <div
                className="group/map relative h-[calc(var(--rows)*var(--cell))] [--cell:calc(100cqw/13)] md:h-[calc(var(--wrows)*var(--cell))] md:[--cell:calc(100cqw/31)]"
                style={vars({ "--rows": narrow.rows, "--wrows": wide.rows })}
            >
                <Ground layout={narrow} className="md:hidden" {...ground} />
                <Ground layout={wide} className="hidden md:block" {...ground} />
                <ol aria-label="Courses, in order">
                    {stops.map((stop, i) => (
                        <li key={stop.slug} data-stage={stop.stage} aria-current={stop.slug === here ? "step" : undefined} className={cn(PLACE, "w-[calc(8*var(--cell))] md:w-[calc(7*var(--cell))]")} style={vars(place(i))}>
                            <button
                                type="button"
                                aria-pressed={stop.slug === selected}
                                onClick={(e) => onSelect(stop.slug, e)}
                                onPointerEnter={() => setPointed(stop.slug)}
                                onPointerLeave={() => setPointed(undefined)}
                                onFocus={() => setPointed(stop.slug)}
                                onBlur={() => setPointed(undefined)}
                                className={cn(
                                    "relative block w-full cursor-pointer rounded-[var(--radius-lg)] border-2 bg-surface text-left shadow-[0_4px_0_hsl(var(--stage))] transition-[transform,box-shadow,border-color] hover:-translate-y-0.5 hover:shadow-[0_6px_0_hsl(var(--stage))] active:translate-y-1 active:shadow-none",
                                    stop.slug === selected ? "border-accent" : "border-stage"
                                )}
                            >
                                <CourseArt slug={stop.slug} className="rounded-t-[14px]" />
                                {stop.slug === here && <span className="absolute -top-3 left-3 rounded-[var(--radius-sm)] bg-accent px-2 py-0.5 text-sm font-semibold text-accent-foreground">You are here</span>}
                                {stop.status === "completed" && (
                                    <span aria-hidden className="animate-pop absolute -right-2.5 -top-2.5 flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-foreground text-background" style={vars({ "--i": 8 * (i + 1) })}>
                                        <Check className="h-5 w-5" strokeWidth={3} />
                                    </span>
                                )}
                                <span className="block px-3 pb-2.5 pt-2">
                                    <span className="block text-balance font-display text-base font-semibold leading-5"><span aria-hidden>{i + 1}. </span>{stop.title}</span>
                                    <span className="mt-1 block text-pretty text-sm leading-[1.3] text-foreground-muted">{stop.why}</span>
                                    <span className="mt-1 block text-sm font-medium tabular-nums text-stage">{stateOf(stop)}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                    <li
                        data-stage="milestone"
                        className={cn(PLACE, "flex w-[calc(var(--w)*var(--cell))] items-center gap-3 rounded-[var(--radius-lg)] border-2 border-stage bg-surface p-3 md:w-[calc(var(--ww)*var(--cell))]", wide.goalWidth === 7 ? "md:flex-col md:items-start md:gap-1" : "md:gap-6 md:p-6")}
                        style={vars({ ...place(stops.length), "--w": narrow.goalWidth, "--ww": wide.goalWidth })}
                    >
                        <GoalCells progress={progress} className={cn("w-24 shrink-0", wide.goalWidth > 7 && "xl:w-36")} />
                        <span>
                            <span className="block text-sm font-medium text-stage">{progress === 1 ? "Now you can" : "At the end you can"}</span>
                            <span className={cn("block text-balance font-display text-base font-semibold leading-snug", wide.goalWidth > 7 && "md:text-lg xl:text-2xl")}>{outcome}</span>
                        </span>
                    </li>
                </ol>
            </div>
        </div>
    );
}
