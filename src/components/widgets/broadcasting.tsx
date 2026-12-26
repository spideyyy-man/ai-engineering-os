"use client";

import { useState } from "react";
import { broadcastAxes, broadcastShape } from "@/lib/widgets/maths";
import { cn } from "@/lib/utils";
import { Caption, Choice, Controls, Instruction } from "./parts";

const COLUMNS = [1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }));
/* 0 stands for "no such axis": the array has one axis only. */
const ROWS = [{ value: 0, label: "None" }, ...COLUMNS];

const write = (shape: number[]) => (shape.length === 1 ? `(${shape[0]},)` : `(${shape.join(", ")})`);

/** An array, with the copies that broadcasting adds drawn faintly. */
function Grid({ name, shape, own, value }: { name: string; shape: number[]; own: number[]; value: (row: number, column: number) => number }) {
    const [rows, columns] = shape.length > 1 ? shape : [1, shape[0]];
    const [ownRows, ownColumns] = own.length > 1 ? own : [1, own[0]];
    return (
        <div className="min-w-0">
            <p className="mb-1 font-mono text-xs text-foreground-muted">{name}</p>
            <div className="grid w-fit gap-0.5 font-mono text-xs tabular-nums" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
                {Array.from({ length: rows * columns }, (_, i) => {
                    const [row, column] = [Math.floor(i / columns), i % columns];
                    const copy = row >= ownRows || column >= ownColumns;
                    return (
                        <span key={i} className={cn("flex h-7 w-7 sm:w-8 items-center justify-center rounded-[3px]", copy ? "border border-dashed border-accent/60 text-foreground-muted" : "bg-accent/15 text-foreground")}>
                            {value(copy && row >= ownRows ? 0 : row, copy && column >= ownColumns ? 0 : column)}
                        </span>
                    );
                })}
            </div>
        </div>
    );
}

export default function Broadcasting() {
    const [a, setA] = useState([4, 3]);
    const [b, setB] = useState([4, 1]);
    const [shapeA, shapeB] = [a, b].map((s) => s.filter(Boolean));
    const axes = broadcastAxes(shapeA, shapeB);
    const out = broadcastShape(shapeA, shapeB);
    const valueA = (row: number, column: number) => 10 * (row + 1) + column;
    const valueB = (row: number, column: number) => row + column + 1;

    let caption: string;
    if (!out) {
        const clash = axes.find((axis) => axis.out === null)!;
        caption = `${write(shapeA)} and ${write(shapeB)} do not fit. Lined up from the right, ${clash.a} meets ${clash.b}, and neither of them is 1. NumPy raises an error.`;
    } else {
        const stretched = [["A", shapeA] as const, ["B", shapeB] as const].filter(([, s]) => write(s) !== write(out)).map(([name]) => name);
        caption = stretched.length === 2
            ? `Both arrays stretch, and the result has shape ${write(out)}. That is bigger than either of them, which is often a mistake nobody notices.`
            : stretched.length
                ? `${stretched[0]} stretches from ${write(stretched[0] === "A" ? shapeA : shapeB)} to ${write(out)}. The dashed cells are copies of its own values.`
                : `Both shapes are ${write(out)}, so nothing has to stretch.`;
    }

    return (
        <>
            <Instruction>Change the shapes and see whether A + B works.</Instruction>
            <Controls>
                <Choice label="Rows of A" value={a[0]} options={ROWS} onChange={(rows) => setA([rows, a[1]])} />
                <Choice label="Columns of A" value={a[1]} options={COLUMNS} onChange={(columns) => setA([a[0], columns])} />
                <Choice label="Rows of B" value={b[0]} options={ROWS} onChange={(rows) => setB([rows, b[1]])} />
                <Choice label="Columns of B" value={b[1]} options={COLUMNS} onChange={(columns) => setB([b[0], columns])} />
            </Controls>
            <table className="font-mono text-sm tabular-nums">
                <caption className="sr-only">The shapes, lined up from the right</caption>
                <tbody>
                    {(["a", "b", "out"] as const).map((key) => (
                        <tr key={key} className={cn(key === "out" && "border-t border-border-hover")}>
                            <th scope="row" className="py-1 pr-6 text-left font-normal text-foreground-muted">{key === "out" ? "A + B" : key.toUpperCase()}</th>
                            {axes.map((axis, i) => (
                                <td key={i} className={cn("w-14 text-center", axis.out === null ? "font-semibold text-destructive" : "text-foreground")}>
                                    {axis[key] ?? (key === "out" ? "error" : <span className="text-foreground-muted">–</span>)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {/* Room for four rows, so the caption stays in place. */}
            <div className="flex min-h-36 flex-wrap gap-x-4 gap-y-3 sm:gap-x-6">
                <Grid name="A" shape={out ?? shapeA} own={shapeA} value={valueA} />
                <Grid name="B" shape={out ?? shapeB} own={shapeB} value={valueB} />
                {out && (
                    <Grid
                        name="A + B"
                        shape={out}
                        own={out}
                        value={(row, column) =>
                            valueA(row < (a[0] || 1) ? row : 0, column < a[1] ? column : 0) + valueB(row < (b[0] || 1) ? row : 0, column < b[1] ? column : 0)
                        }
                    />
                )}
            </div>
            <Caption>{caption}</Caption>
        </>
    );
}
