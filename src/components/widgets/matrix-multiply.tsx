"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/utils";
import { dot } from "@/lib/widgets/maths";
import { Caption, Cell, Choice, Controls, format, Instruction, PlayerControls, usePlayer } from "./parts";

const A = [[1, 2, -1], [3, 4, 0], [5, 6, 2]];
const B = [[10, -1, 2], [1, 2, 0], [-2, 3, 1]];
const SIZES = [1, 2, 3].map((n) => ({ value: n, label: String(n) }));

const cut = (matrix: number[][], rows: number, columns: number) => matrix.slice(0, rows).map((row) => row.slice(0, columns));
const grid = (columns: number) => ({ gridTemplateColumns: `repeat(${columns}, 1fr)` });
const cell = "h-11 w-11 text-sm";

export default function MatrixMultiply() {
    const [rows, setRows] = useState(3);
    const [inner, setInner] = useState(2);
    const [innerB, setInnerB] = useState(2);
    const [columns, setColumns] = useState(2);
    const [at, setAt] = useState(-1);
    const [seen, setSeen] = useState(0);
    const [a, b] = [cut(A, rows, inner), cut(B, innerB, columns)];
    const fits = inner === innerB;
    const count = rows * columns;
    const show = (next: number) => (setAt(next), setSeen(Math.max(seen, next + 1)));
    const restart = () => (setAt(-1), setSeen(0));
    const change = (set: (n: number) => void) => (n: number) => (set(n), restart());
    const player = usePlayer({ every: 1600, done: !fits || at === count - 1, onStep: () => show(at + 1), onRestart: restart });

    const [row, column] = fits && at >= 0 ? [Math.floor(at / columns), at % columns] : [-1, -1];
    const line = a[row];
    const down = b.map((r) => r[column]);
    const result = (i: number) => dot(a[Math.floor(i / columns)], b.map((r) => r[i % columns]));

    const caption =
        !fits ? `A has ${inner} ${inner === 1 ? "number" : "numbers"} in a row, B has ${innerB} in a column. They cannot be paired, so (${rows}, ${inner}) @ (${innerB}, ${columns}) is not allowed.`
            : at < 0 ? `The inner sizes are both ${inner}, so every row of A can be paired with every column of B. The result gets the outer sizes, (${rows}, ${columns}).`
                : `Row ${row} of A meets column ${column} of B, and their dot product is one cell of the result. ${count === 1 ? "That is the only one here." : `This happens ${count} times, once for each cell.`}`;

    return (
        <>
            <Instruction>Watch a row meet a column. Select a cell of the result to see where it comes from.</Instruction>
            <Controls className="grid-cols-2 gap-x-2 sm:grid-cols-4">
                <Choice label="Rows of A" value={rows} options={SIZES} onChange={change(setRows)} />
                <Choice label="Columns of A" value={inner} options={SIZES} onChange={change(setInner)} />
                <Choice label="Rows of B" value={innerB} options={SIZES} onChange={change(setInnerB)} />
                <Choice label="Columns of B" value={columns} options={SIZES} onChange={change(setColumns)} />
            </Controls>
            <PlayerControls player={player} />
            {/* B stands above the result and A beside it, so each result cell is where a row and a column cross. */}
            <div className="flex min-h-80 flex-wrap items-center gap-x-10 gap-y-4 sm:min-h-72">
                <div className="grid w-fit grid-cols-[auto_auto] items-end gap-3">
                    <p className="self-end justify-self-end font-mono text-xs text-foreground-muted">A @ B</p>
                    <div aria-label={`B: ${b.map((r) => r.join(" ")).join(", ")}`} role="img" className="grid w-fit gap-1" style={grid(columns)}>
                        {b.map((r, i) => r.map((v, j) => <Cell key={`${i}-${j}`} t={v / 12} className={cn(cell, "transition-[opacity,background-color,box-shadow]", j === column && "ring-2 ring-foreground", at >= 0 && fits && j !== column && "opacity-40")}>{format(v)}</Cell>))}
                    </div>
                    <div aria-label={`A: ${a.map((r) => r.join(" ")).join(", ")}`} role="img" className="grid w-fit gap-1 justify-self-end" style={grid(inner)}>
                        {a.map((r, i) => r.map((v, j) => <Cell key={`${i}-${j}`} t={v / 12} className={cn(cell, "transition-[opacity,background-color,box-shadow]", i === row && "ring-2 ring-foreground", at >= 0 && fits && i !== row && "opacity-40")}>{format(v)}</Cell>))}
                    </div>
                    <div className="grid w-fit gap-1" style={grid(columns)}>
                        {Array.from({ length: count }, (_, i) =>
                            fits ? (
                                <button key={i} type="button" aria-pressed={i === at} aria-label={`Row ${Math.floor(i / columns)}, column ${i % columns}${i < seen ? `: ${result(i)}` : ""}`} onClick={() => show(i)} className="cursor-pointer rounded-[var(--radius-xs)]">
                                    {i < seen ? (
                                        <Cell t={result(i) / 60} className={cn(cell, "animate-pop font-semibold", i === at && "ring-2 ring-foreground")}>{format(result(i))}</Cell>
                                    ) : (
                                        <span className={cn(cell, "block rounded-[var(--radius-xs)] border-2 border-dashed border-border-hover hover:border-foreground-subtle")} />
                                    )}
                                </button>
                            ) : (
                                <span key={i} className={cn(cell, "flex items-center justify-center rounded-[var(--radius-xs)] border-2 border-dashed border-destructive/60 text-destructive")}>?</span>
                            )
                        )}
                    </div>
                </div>
                <div className="min-h-28 min-w-0 sm:flex-1">
                    <p className="font-mono text-base text-foreground">
                        ({rows}, <b className={fits ? "text-stage" : "text-destructive"}>{inner}</b>) @ (<b className={fits ? "text-stage" : "text-destructive"}>{innerB}</b>, {columns}) {fits ? `→ (${rows}, ${columns})` : "✗"}
                    </p>
                    {line && (
                        <div key={at} className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2 font-mono text-foreground">
                            {line.map((v, i) => (
                                <Fragment key={i}>
                                    {i > 0 && <span>+</span>}
                                    <span className="animate-rise flex items-center gap-1" style={{ "--i": i * 3 } as React.CSSProperties}>
                                        <Cell t={v / 12} className="h-8 min-w-8 px-1">{format(v)}</Cell>×<Cell t={down[i] / 12} className="h-8 min-w-8 px-1">{format(down[i])}</Cell>
                                    </span>
                                </Fragment>
                            ))}
                            <span className="animate-rise font-semibold" style={{ "--i": line.length * 3 } as React.CSSProperties}>= {format(result(at))}</span>
                        </div>
                    )}
                </div>
            </div>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
