"use client";

import { useState } from "react";
import { writeShape } from "@/lib/widgets/arrays";
import { cn } from "@/lib/utils";
import { at, Cell } from "./array-cells";
import { Caption, Choice, Controls, Instruction } from "./parts";

const SIZE = 12;
const VALUES = Array.from({ length: SIZE }, (_, i) => i);
const STARTS = [2, 3, 4].map((rows) => ({ value: rows, label: `(${rows}, ${SIZE / rows})` }));
const ROWS = [1, 2, 3, 4, 5, 6].map((rows) => ({ value: rows, label: String(rows) }));
const CALLS = [
    { value: "reshape", label: "reshape" },
    { value: "transpose", label: ".T" },
    { value: "ravel", label: "ravel" },
] as const;

/** The 12 cells in rows of `columns`. `place` says where each value goes. */
function Board({ name, className, rows, columns, place, traced, onTrace }: {
    name: string;
    className: string;
    rows: number;
    columns: number;
    place: (value: number) => [column: number, row: number];
    traced: number | null;
    onTrace: (value: number | null) => void;
}) {
    return (
        <div className="@container min-w-0">
            <p className="mb-2 font-mono text-xs text-foreground-muted">{name}</p>
            <div className={cn("relative", className)} style={{ "--cell": `min(2.75rem, calc(100cqw / ${columns}), calc(13.5rem / ${rows}))` } as React.CSSProperties} onPointerLeave={() => onTrace(null)}>
                {VALUES.map((value) => (
                    <span key={value} onPointerEnter={() => onTrace(value)} onPointerDown={() => onTrace(value)}>
                        <Cell t={(value / (SIZE - 1)) * 2 - 1} style={at(...place(value), value)} className={cn(traced === value && "z-10 outline-3 outline-foreground")}>
                            {value}
                        </Cell>
                    </span>
                ))}
            </div>
        </div>
    );
}

export default function ArrayReshape() {
    const [start, setStart] = useState(3);
    const [call, setCall] = useState<(typeof CALLS)[number]["value"]>("reshape");
    const [rows, setRows] = useState(4);
    const [traced, setTraced] = useState<number | null>(null);
    const width = SIZE / start;
    const fits = SIZE % rows === 0;

    /* Rows that do not fit leave the cells where they were in `a`. */
    const shape = call === "ravel" ? [SIZE] : call === "transpose" ? [width, start] : fits ? [rows, SIZE / rows] : [start, width];
    const columns = shape.at(-1)!;
    const inOrder = (n: number) => (value: number): [number, number] => [value % n, Math.floor(value / n)];
    const swapped = (value: number): [number, number] => [Math.floor(value / width), value % width];
    const written = call === "ravel" ? "a.ravel()" : call === "transpose" ? "a.T" : `a.reshape(${rows}, -1)`;

    const caption = call === "ravel"
        ? `ravel puts the 12 values in one row, in reading order: along the first row of a, then the second, and so on. The result has one axis, so its shape is ${writeShape(shape)}.`
        : call === "transpose"
            ? `.T turns rows into columns: the first row of a, 0 to ${width - 1}, now goes down. The reading order changes. reshape(${width}, ${start}) gives the same shape with the values in other places.`
            : !fits
                ? `ValueError: cannot reshape array of size 12 into shape (${rows},newaxis). 12 values do not fill ${rows} equal rows, so nothing moves.`
                : `The values keep their reading order and only the row breaks move. -1 lets NumPy work out the ${SIZE / rows}, because ${rows} × ${SIZE / rows} = 12.`;

    return (
        <>
            <Instruction>Pick a new shape and watch where each value goes. Point at a cell to follow it.</Instruction>
            <Controls>
                <Choice label="Shape of a" value={start} options={STARTS} onChange={setStart} />
                <Choice label="What to do" value={call} options={CALLS} onChange={setCall} />
                {/* Nothing is marked while reshape is not in use, and pressing a number goes back to it. */}
                <Choice label="Rows for reshape" value={call === "reshape" ? rows : 0} options={ROWS} onChange={(n) => { setRows(n); setCall("reshape"); }} />
            </Controls>
            <div aria-hidden className="grid gap-x-6 gap-y-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <Board name={`a, shape ${writeShape([start, width])}`} className="h-44" rows={start} columns={width} place={inOrder(width)} traced={traced} onTrace={setTraced} />
                <Board
                    name={call === "reshape" && !fits ? `${written}, error` : `${written}, shape ${writeShape(shape)}`}
                    className="h-54"
                    rows={shape.length === 1 ? 1 : shape[0]}
                    columns={columns}
                    place={call === "transpose" ? swapped : inOrder(columns)}
                    traced={traced}
                    onTrace={setTraced}
                />
            </div>
            <Caption>{caption}</Caption>
        </>
    );
}
