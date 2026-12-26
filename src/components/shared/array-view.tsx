"use client";

import { useEffect, useRef, useState } from "react";
import type { ArrayView as View } from "@/lib/exercise";
import { cn } from "@/lib/utils";

/** From cold through neutral to warm. `t` is -1 to 1. */
const colour = (t: number) =>
    `color-mix(in oklab, hsl(var(${t < 0 ? "--cell-low" : "--cell-high"})) ${Math.round(Math.abs(t) * 85)}%, hsl(var(--cell-zero)))`;

const short = (x: number | null) => (x === null ? "nan" : Number.isInteger(x) ? String(x) : String(+x.toFixed(Math.abs(x) >= 100 ? 0 : 2)));

const isImage = ({ shape, dtype, data }: View) =>
    shape.length === 3 && shape[2] === 3 && shape[0] > 4 && shape[1] > 4 && (dtype === "uint8" || data.every((x) => x !== null && x >= 0 && x <= 1));

/** Large arrays and pictures: one pixel per value. */
function Pixels({ view: { shape, dtype, data }, most, rgb }: { view: View; most: number; rgb: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [rows, columns] = shape;
    useEffect(() => {
        const context = canvas.current!.getContext("2d")!;
        const image = context.createImageData(columns, rows);
        for (let i = 0; i < rows * columns; i++) {
            if (rgb) for (let c = 0; c < 3; c++) image.data[4 * i + c] = data[3 * i + c]! * (dtype === "uint8" ? 1 : 255);
            else {
                const t = (data[i] ?? 0) / most;
                const [end, share] = [t < 0 ? [24, 144, 240] : [247, 98, 44], Math.abs(t)];
                for (let c = 0; c < 3; c++) image.data[4 * i + c] = 236 + (end[c] - 236) * share;
            }
            image.data[4 * i + 3] = 255;
        }
        context.putImageData(image, 0, 0);
    }, [rows, columns, dtype, data, most, rgb]);
    return <canvas ref={canvas} width={columns} height={rows} className="w-full max-w-80 rounded-[var(--radius-xs)] [image-rendering:pixelated]" style={{ aspectRatio: `${columns} / ${rows}` }} />;
}

function Cells({ rows, most, at, onPoint }: { rows: (number | null)[][]; most: number; at: string; onPoint: (text: string) => void }) {
    const columns = rows[0].length;
    const size = columns <= 6 ? "h-11 text-sm" : columns <= 12 ? "h-8 text-xs" : "h-5 text-[0px]";
    return (
        <div className="grid w-max gap-[3px]" style={{ gridTemplateColumns: `repeat(${columns}, minmax(${columns <= 6 ? 44 : columns <= 12 ? 34 : 14}px, auto))` }}>
            {rows.flatMap((row, r) =>
                row.map((x, c) => (
                    <span
                        key={`${r}-${c}`}
                        onPointerEnter={() => onPoint(`${at}${rows.length > 1 || at ? `${r}, ` : ""}${c}] = ${short(x)}`)}
                        className={cn("animate-pop flex items-center justify-center rounded-[var(--radius-xs)] px-1 font-mono tabular-nums text-foreground hover:outline-2 hover:outline-foreground", size)}
                        style={{ background: colour((x ?? 0) / most), "--i": r + c } as React.CSSProperties}
                    >
                        {short(x)}
                    </span>
                ))
            )}
        </div>
    );
}

/** Draws a NumPy array as coloured cells: cold for negative, warm for positive. The text output says the same to a screen reader. */
export function ArrayView({ view }: { view: View }) {
    const { shape, dtype, data } = view;
    const [point, setPoint] = useState("");
    const most = Math.max(1e-12, ...data.map((x) => Math.abs(x ?? 0)));
    const rgb = isImage(view);
    const [depth, height, width] = shape.length === 1 ? [1, 1, shape[0]] : shape.length === 2 ? [1, ...shape] : shape;
    const large = rgb || width > 24 || height > 24;
    if (large && !rgb && shape.length === 3) return null;
    const layer = (d: number) => Array.from({ length: height }, (_, r) => data.slice((d * height + r) * width, (d * height + r + 1) * width));
    return (
        <figure aria-hidden className="min-w-0 max-w-full" onPointerLeave={() => setPoint("")}>
            <div className="flex max-w-full flex-wrap gap-4 overflow-x-auto p-0.5">
                {large ? (
                    <Pixels view={shape.length === 1 ? { ...view, shape: [1, width] } : view} most={most} rgb={rgb} />
                ) : (
                    Array.from({ length: Math.min(depth, 8) }, (_, d) => <Cells key={d} rows={layer(d)} most={most} at={shape.length === 3 ? `[${d}, ` : "["} onPoint={setPoint} />)
                )}
            </div>
            <figcaption className="mt-1.5 font-mono text-xs text-foreground-muted">{point || `shape (${shape.join(", ")}${shape.length === 1 ? "," : ""}) · ${dtype}`}</figcaption>
        </figure>
    );
}
