"use client";

import { useState } from "react";
import { broadcastAxes, broadcastShape } from "@/lib/widgets/maths";
import { cn } from "@/lib/utils";
import { Caption, Cell, Choice, Controls, Instruction } from "./parts";

const COLUMNS = [1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }));
/* 0 stands for "no such axis": the array has one axis only. */
const ROWS = [{ value: 0, label: "None" }, ...COLUMNS];

const write = (shape: number[]) => (shape.length === 1 ? `(${shape[0]},)` : `(${shape.join(", ")})`);

/** An array, with the copies that broadcasting adds drawn with a dashed edge. `picked` is the cell to mark, as [row, column]. */
function Grid({ name, shape, own, value, picked, onPick }: {
    name: string;
    shape: number[];
    own: number[];
    value: (row: number, column: number) => number;
    picked: number[];
    onPick?: (cell: number[]) => void;
}) {
    const [rows, columns] = shape.length > 1 ? shape : [1, shape[0]];
    const [ownRows, ownColumns] = own.length > 1 ? own : [1, own[0]];
    return (
        <div className="min-w-0">
            <p className="mb-1 font-mono text-xs text-foreground-muted">{name}</p>
            <div className="grid w-fit gap-1" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
                {Array.from({ length: rows * columns }, (_, i) => {
                    const [row, column] = [Math.floor(i / columns), i % columns];
                    const copy = row >= ownRows || column >= ownColumns;
                    const number = value(row, column);
                    const cell = (
                        <Cell
                            key={`${i}-${copy}`}
                            t={number / 50}
                            className={cn("text-xs sm:h-9 sm:w-9 sm:text-sm", onPick ? "h-11 w-11" : "h-8 w-8", copy && "animate-pop border-2 border-dashed border-foreground-subtle", row === picked[0] && column === picked[1] && "ring-2 ring-foreground")}
                        >
                            {number}
                        </Cell>
                    );
                    return onPick ? <button key={i} type="button" aria-pressed={row === picked[0] && column === picked[1]} aria-label={`Row ${row}, column ${column}: ${number}`} className="cursor-pointer rounded-[var(--radius-xs)]" onClick={() => onPick([row, column])}>{cell}</button> : cell;
                })}
            </div>
        </div>
    );
}

export default function Broadcasting() {
    const [a, setA] = useState([4, 3]);
    const [b, setB] = useState([4, 1]);
    const [picked, setPicked] = useState([1, 2]);
    const [shapeA, shapeB] = [a, b].map((s) => s.filter(Boolean));
    const axes = broadcastAxes(shapeA, shapeB);
    const out = broadcastShape(shapeA, shapeB);
    /* A stretched array repeats its only row or column. */
    const valueA = (row: number, column: number) => 10 * ((a[0] > 1 ? row : 0) + 1) + (a[1] > 1 ? column : 0);
    const valueB = (row: number, column: number) => (b[0] > 1 ? row : 0) + (b[1] > 1 ? column : 0) + 1;
    const [rows, columns] = out ? (out.length > 1 ? out : [1, out[0]]) : [0, 0];
    const [row, column] = [Math.min(picked[0], rows - 1), Math.min(picked[1], columns - 1)];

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
            <Instruction>Change the shapes and see whether A + B works. Select a cell of the result to see its two parts.</Instruction>
            <Controls>
                <Choice label="Rows of A" value={a[0]} options={ROWS} onChange={(rows) => setA([rows, a[1]])} />
                <Choice label="Columns of A" value={a[1]} options={COLUMNS} onChange={(columns) => setA([a[0], columns])} />
                <Choice label="Rows of B" value={b[0]} options={ROWS} onChange={(rows) => setB([rows, b[1]])} />
                <Choice label="Columns of B" value={b[1]} options={COLUMNS} onChange={(columns) => setB([b[0], columns])} />
            </Controls>
            <table className="font-mono text-base tabular-nums">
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
            <div className="flex min-h-44 flex-wrap gap-x-4 gap-y-3 sm:gap-x-8">
                <Grid name="A" shape={out ?? shapeA} own={shapeA} value={valueA} picked={[row, column]} />
                <Grid name="B" shape={out ?? shapeB} own={shapeB} value={valueB} picked={[row, column]} />
                {out && <Grid name="A + B" shape={out} own={out} value={(r, c) => valueA(r, c) + valueB(r, c)} picked={[row, column]} onPick={setPicked} />}
            </div>
            <p className="font-mono text-foreground">{out ? `${valueA(row, column)} + ${valueB(row, column)} = ${valueA(row, column) + valueB(row, column)}` : "no result"}</p>
            <Caption>{caption}</Caption>
        </>
    );
}
