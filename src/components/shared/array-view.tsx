"use client";

import { useEffect, useRef, useState } from "react";
import type { ArrayView as View } from "@/lib/exercise";
import { cn } from "@/lib/utils";

/** From cold through neutral to warm. `share` is -1 to 1. */
const colour = (share: number) =>
    `color-mix(in oklab, hsl(var(${share < 0 ? "--cell-low" : "--cell-high"})) ${Math.round(Math.abs(share) * 85)}%, hsl(var(--cell-zero)))`;

/** Exact, for one value that the reader points at. */
const exact = (x: number | null, dtype: string) => (x === null ? "nan or inf" : dtype === "bool" ? (x ? "True" : "False") : String(x));

/** Short enough for a cell. */
function short(x: number | null, dtype: string) {
    if (x === null) return "nan";
    if (dtype === "bool") return x ? "True" : "False";
    const size = Math.abs(x);
    if (size >= 100_000 || (size > 0 && size < 0.005)) return x.toExponential(1).replace("e+", "e").replace(".0e", "e");
    return String(Number.isInteger(x) ? x : +x.toFixed(size >= 100 ? 0 : 2));
}

/** What the colours are measured against. When every value is the same, a middle shade: there is no low or high to show. */
function scale({ dtype, data }: View) {
    const most = Math.max(1e-300, ...data.map((x) => Math.abs(x ?? 0)));
    return dtype !== "bool" && data.length > 1 && data.every((x) => x === data[0]) ? most * 2 : most;
}

const isImage = ({ shape, dtype, data }: View) =>
    shape.length === 3 && shape[2] === 3 && shape[0] > 4 && shape[1] > 4 && (dtype === "uint8" || data.every((x) => x !== null && x >= 0 && x <= 1));

/** Large arrays and pictures: one pixel per value. */
function Pixels({ data, rows, columns, most, rgb }: { data: View["data"]; rows: number; columns: number; most: number; rgb?: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const context = canvas.current!.getContext("2d")!;
        const image = context.createImageData(columns, rows);
        for (let i = 0; i < rows * columns; i++) {
            const share = (data[i] ?? 0) / most;
            const cell = rgb ? [0, 1, 2].map((c) => (255 * data[3 * i + c]!) / most) : share < 0 ? [24, 144, 240] : [247, 98, 44];
            /* Values near zero let the neutral background through. */
            image.data.set([...cell, rgb ? 255 : 255 * Math.abs(share)], 4 * i);
        }
        context.putImageData(image, 0, 0);
    }, [rows, columns, data, most, rgb]);
    return <canvas ref={canvas} width={columns} height={rows} className="w-80 max-w-full bg-[hsl(var(--cell-zero))] rounded-[var(--radius-xs)] [image-rendering:pixelated]" style={{ aspectRatio: `${columns} / ${Math.max(rows, columns / 20)}` }} />;
}

/** Draws a NumPy array as coloured cells: cold for negative, warm for positive. The text output says the same to a screen reader. */
export function ArrayView({ view }: { view: View }) {
    const { shape, dtype, data } = view;
    const [point, setPoint] = useState("");
    /* The array of the run before, to show which values are new. */
    const [seen, setSeen] = useState<{ view: View; before: View | null }>({ view, before: null });
    if (seen.view !== view) {
        setSeen({ view, before: seen.view });
        setPoint("");
    }
    const { before } = seen;
    const comparable = before && String(before.shape) === String(shape) && before.dtype === dtype ? before : null;
    const isNew = (i: number) => !!comparable && comparable.data[i] !== data[i];
    const changes = comparable ? data.filter((_, i) => isNew(i)).length : 0;

    const most = scale(view);
    const rgb = isImage(view);
    const [depth, rows, columns] = shape.length === 1 ? [1, 1, shape[0]] : shape.length === 2 ? [1, ...shape] : shape;
    const large = rows > 24 || columns > 24;
    const layers = Math.min(depth, large ? 1 : 8);
    const [size, width] = columns <= 6 ? ["h-11 text-sm", 44] : columns <= 12 ? ["h-9 text-xs", 36] : ["h-5 text-[0px]", 14];

    const caption = [
        `shape (${shape.join(", ")}${shape.length === 1 ? "," : ""})`,
        dtype,
        !rgb && layers < depth && (layers === 1 ? "first layer shown" : `first ${layers} layers shown`),
        changes > 0 && `${changes} of ${data.length} changed`,
    ];

    return (
        <figure aria-hidden className="min-w-0 max-w-full" onPointerLeave={() => setPoint("")}>
            {rgb ? (
                <Pixels data={data} rows={shape[0]} columns={shape[1]} most={dtype === "uint8" ? 255 : 1} rgb />
            ) : large ? (
                <Pixels data={data} rows={rows} columns={columns} most={most} />
            ) : (
                <div className="flex flex-wrap gap-4">
                    {Array.from({ length: layers }, (_, layer) => (
                        /* Room for the outlines, which would be cut off at the edge of what scrolls. */
                        <div key={layer} className="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
                            <div className="grid w-max gap-[3px]" style={{ gridTemplateColumns: `repeat(${columns}, minmax(${width}px, auto))` }}>
                                {Array.from({ length: rows * columns }, (_, n) => {
                                    const i = layer * rows * columns + n;
                                    const [r, c] = [Math.floor(n / columns), n % columns];
                                    const share = (data[i] ?? 0) / most;
                                    const index = [layer, r, c].slice(3 - shape.length).join(", ");
                                    return (
                                        <span
                                            /* A new value is a new cell, so it pops in. The others stay still. */
                                            key={`${shape}:${n}:${data[i]}`}
                                            onPointerEnter={() => setPoint(`[${index}] = ${exact(data[i], dtype)}`)}
                                            className={cn(
                                                "animate-pop flex items-center justify-center rounded-[var(--radius-xs)] px-1.5 font-mono tabular-nums transition-colors duration-300 hover:outline-2 hover:outline-foreground",
                                                size,
                                                Math.abs(share) > 0.85 ? "text-[hsl(228_45%_13%)]" : "text-foreground",
                                                isNew(i) && "ring-2 ring-foreground"
                                            )}
                                            style={{ background: colour(share), "--i": r + c } as React.CSSProperties}
                                        >
                                            {short(data[i], dtype)}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <figcaption className="mt-2 font-mono text-xs text-foreground-muted">{point || caption.filter(Boolean).join(" · ")}</figcaption>
        </figure>
    );
}
