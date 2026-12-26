"use client";

import { useState } from "react";
import styles from "./charts.module.css";

export interface Series {
    name: string;
    /** Number of the chart colour. A series keeps its colour in every chart. */
    color: 1 | 2 | 3;
    values: number[];
}

const WIDTH = 440;
const HEIGHT = 200;
const LEFT = 44;
const RIGHT = 10;
const TOP = 10;
const BOTTOM = 36;

/** Lines that share one x axis. The legend shows the values at the pointer, or the last ones. */
export function LineChart({ title, xLabel, xs, xMax, series, ticks, log = false, format, marker }: {
    title: string;
    xLabel: string;
    xs: number[];
    xMax: number;
    series: Series[];
    /** Y axis labels, lowest first. The axis runs from the first to the last. */
    ticks: number[];
    log?: boolean;
    format: (value: number) => string;
    /** An x value to point out. */
    marker?: number;
}) {
    const [hover, setHover] = useState<number | null>(null);
    const last = xs.length - 1;
    const active = Math.min(hover ?? (marker === undefined ? last : xs.indexOf(marker)), last);
    const xMin = xs[0] ?? 0;

    const scale = (v: number) => (log ? Math.log10(v) : v);
    const [low, high] = [scale(ticks[0]), scale(ticks[ticks.length - 1])];
    const x = (v: number) => LEFT + ((v - xMin) / (xMax - xMin || 1)) * (WIDTH - LEFT - RIGHT);
    const y = (v: number) => {
        const share = (scale(Math.max(v, log ? 1e-9 : -Infinity)) - low) / (high - low);
        return HEIGHT - BOTTOM - Math.min(1, Math.max(0, share)) * (HEIGHT - TOP - BOTTOM);
    };

    const pick = (event: React.PointerEvent<SVGSVGElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const at = xMin + ((((event.clientX - box.left) / box.width) * WIDTH - LEFT) / (WIDTH - LEFT - RIGHT)) * (xMax - xMin);
        setHover(xs.reduce((best, v, i) => (Math.abs(v - at) < Math.abs(xs[best] - at) ? i : best), 0));
    };

    const readout = active < 0 ? "No data yet" : `${xLabel} ${xs[active]}: ${series.map((s) => `${s.name} ${format(s.values[active])}`).join(", ")}`;

    return (
        <figure className={`${styles.colors} min-w-0`}>
            <figcaption className="text-sm font-medium text-foreground">{title}</figcaption>
            <div className="mt-1 flex min-h-5 flex-wrap gap-x-4 gap-y-1 text-sm text-foreground-muted">
                {series.map((s) => (
                    <span key={s.name} className="flex items-center gap-1.5">
                        <span aria-hidden className="h-0.5 w-4 rounded-full" style={{ background: `hsl(var(--series-${s.color}))` }} />
                        {s.name}
                        {active >= 0 && <strong className="font-medium tabular-nums text-foreground">{format(s.values[active])}</strong>}
                    </span>
                ))}
                {active >= 0 && <span className="tabular-nums">at {xLabel.toLowerCase()} {xs[active]}</span>}
            </div>
            <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="slider"
                tabIndex={0}
                aria-label={`${title}. Use the arrow keys to read values.`}
                aria-valuemin={0}
                aria-valuemax={Math.max(last, 0)}
                aria-valuenow={Math.max(active, 0)}
                aria-valuetext={readout}
                onPointerMove={pick}
                onPointerDown={pick}
                onPointerLeave={() => setHover(null)}
                onBlur={() => setHover(null)}
                onKeyDown={(e) => {
                    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
                    if (!by || last < 0) return;
                    e.preventDefault();
                    setHover(Math.min(last, Math.max(0, active + by)));
                }}
                className="mt-1 w-full touch-pan-y rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                {ticks.map((tick) => (
                    <g key={tick}>
                        <line x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-border" />
                        <text x={LEFT - 6} y={y(tick) + 4} textAnchor="end" className="fill-foreground-muted text-[12px] tabular-nums">{format(tick)}</text>
                    </g>
                ))}
                <text x={LEFT} y={HEIGHT - 18} className="fill-foreground-muted text-[12px]">{xMin}</text>
                <text x={(LEFT + WIDTH - RIGHT) / 2} y={HEIGHT - 4} textAnchor="middle" className="fill-foreground-muted text-[12px]">{xLabel}</text>
                <text x={WIDTH - RIGHT} y={HEIGHT - 18} textAnchor="end" className="fill-foreground-muted text-[12px]">{xMax}</text>
                {active >= 0 && (hover !== null || marker !== undefined) && (
                    <line x1={x(xs[active])} x2={x(xs[active])} y1={TOP} y2={HEIGHT - BOTTOM} className="stroke-foreground-subtle" />
                )}
                {series.map((s) => (
                    <g key={s.name}>
                        <polyline
                            points={s.values.map((v, i) => `${x(xs[i])},${y(v)}`).join(" ")}
                            fill="none"
                            stroke={`hsl(var(--series-${s.color}))`}
                            strokeWidth={2}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                        />
                        {active >= 0 && <circle cx={x(xs[active])} cy={y(s.values[active])} r={4} fill={`hsl(var(--series-${s.color}))`} className="stroke-surface" strokeWidth={2} />}
                    </g>
                ))}
            </svg>
        </figure>
    );
}
