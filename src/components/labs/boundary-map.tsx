"use client";

import { memo, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import type { Point } from "@/lib/labs/tuning";
import styles from "./charts.module.css";

const place = (v: number) => (v + 1) * 50;

/** Circles are class 1, diamonds class 0. */
const Points = memo(function Points({ points }: { points: Point[] }) {
    return points.map(({ x, y, label }, i) =>
        label ? (
            <circle key={i} cx={place(x)} cy={place(-y)} r={1.6} fill="hsl(var(--series-3))" className="stroke-surface" strokeWidth={0.5} />
        ) : (
            <path key={i} d={`M${place(x)} ${place(-y) - 1.9}l1.9 1.9l-1.9 1.9l-1.9 -1.9z`} className="fill-surface stroke-foreground-muted" strokeWidth={0.6} />
        )
    );
});

/** What a network predicts over the whole square: the greener, the surer it is of class 1. */
export function BoundaryMap({ grid, points, label }: { grid: Float64Array | null; points: Point[]; label: string }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        /* Wait a frame, so the theme's class is on the page before its colours are read. */
        const frame = requestAnimationFrame(() => {
            const context = canvas.current?.getContext("2d");
            if (!canvas.current || !context) return;
            const size = canvas.current.width;
            context.clearRect(0, 0, size, size);
            if (!grid) return;
            const color = getComputedStyle(canvas.current).getPropertyValue("--series-3");
            const cells = Math.sqrt(grid.length);
            grid.forEach((p, i) => {
                context.fillStyle = `hsl(${color} / ${(p * 0.45).toFixed(2)})`;
                context.fillRect((i % cells) * (size / cells), Math.floor(i / cells) * (size / cells), size / cells, size / cells);
            });
        });
        return () => cancelAnimationFrame(frame);
    }, [grid, resolvedTheme]);

    return (
        <div className={`${styles.colors} relative aspect-square overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface`}>
            <canvas ref={canvas} width={256} height={256} aria-hidden className="absolute inset-0 h-full w-full" />
            <svg viewBox="0 0 100 100" role="img" aria-label={label} className="absolute inset-0 h-full w-full">
                <Points points={points} />
            </svg>
        </div>
    );
}
