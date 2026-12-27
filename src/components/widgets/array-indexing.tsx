"use client";

import { useId, useState } from "react";
import { pick, writeShape } from "@/lib/widgets/arrays";
import { cn } from "@/lib/utils";
import { at, CELL, Cell } from "./array-cells";
import { Caption, Instruction } from "./parts";

const [ROWS, COLUMNS] = [4, 5];
/* The value says where it comes from: 23 is row 2, column 3. */
const VALUES = Array.from({ length: ROWS * COLUMNS }, (_, i) => ({ row: Math.floor(i / COLUMNS), column: i % COLUMNS }));
const EXAMPLES = ["0", "-1", ":", "1:3", "::2", "::-1"];

/** The text between the brackets for one axis: type it, or press an example. */
function AxisInput({ label, value, invalid, onChange }: { label: string; value: string; invalid: boolean; onChange: (value: string) => void }) {
    const id = useId();
    return (
        <div className="min-w-0">
            <label htmlFor={id} className="mb-1 block text-foreground-muted">{label}</label>
            <input
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={invalid}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                maxLength={14}
                className="h-11 w-full rounded-[var(--radius-sm)] border border-border-hover bg-surface px-3 font-mono text-base text-foreground aria-invalid:border-destructive"
            />
            <div className="mt-1.5 flex gap-1">
                {EXAMPLES.map((example) => (
                    <button
                        key={example}
                        type="button"
                        aria-pressed={value.trim() === example}
                        onClick={() => onChange(example)}
                        className="h-11 min-w-0 flex-1 cursor-pointer rounded-[var(--radius-sm)] border border-border bg-surface font-mono text-foreground hover:border-border-hover aria-pressed:bg-accent/10 aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-accent sm:h-9"
                    >
                        {example}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default function ArrayIndexing() {
    const [rowText, setRowText] = useState("1:3");
    const [columnText, setColumnText] = useState("::2");
    const [rows, columns] = [pick(rowText, ROWS, 0), pick(columnText, COLUMNS, 1)];
    const error = "error" in rows ? rows.error : "error" in columns ? columns.error : null;
    const [rowPicks, columnPicks] = [rows, columns].map((axis) => (error || "error" in axis ? [] : axis.picks));
    const shape = [rows, columns].flatMap((axis) => ("picks" in axis && axis.keeps ? [axis.picks.length] : []));
    const call = `a[${rowText.trim()}, ${columnText.trim()}]`;
    /* With one axis left, the result is drawn as NumPy prints it: as a row. */
    const asRow = shape.length === 1 && "keeps" in rows && rows.keeps;

    const names = (picks: number[]) => (picks.length === 1 ? String(picks[0]) : `${picks.slice(0, -1).join(", ")} and ${picks.at(-1)}`);
    const part = (what: string, axis: typeof rows) =>
        !("picks" in axis) ? "" : !axis.keeps ? `${what} ${axis.picks[0]} is one place, so its axis disappears` : axis.picks.length ? `${axis.picks.length === 1 ? what : `${what}s`} ${names(axis.picks)}` : `no ${what}s at all`;
    const caption = error ?? (shape.length === 0
        ? `One place on each axis gives one number, ${rowPicks[0] * 10 + columnPicks[0]}. No axis is left.`
        : `You get ${part("row", rows)}, and ${part("column", columns)}. The shape is ${writeShape(shape)}.${shape.includes(0) ? " An empty array is allowed, and gives no error." : ""}`);

    return (
        <>
            <Instruction>Type an index or a slice for each axis, or press the array itself.</Instruction>
            <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <AxisInput label="Rows, axis 0" value={rowText} invalid={"error" in rows} onChange={setRowText} />
                <AxisInput label="Columns, axis 1" value={columnText} invalid={"error" in columns} onChange={setColumnText} />
            </div>
            <p className="font-mono text-foreground [overflow-wrap:anywhere]">
                {call} <span className={error ? "text-destructive" : "text-foreground-muted"}>→ {error ? "error" : shape.length ? `shape ${writeShape(shape)}` : "one number"}</span>
            </p>
            {/* The result sits below the array on phones and beside it on wider screens. */}
            <div className={cn(CELL, "relative h-[calc(var(--cell)*9.4)] [--result-x:0.7] [--result-y:5.4] sm:h-[calc(var(--cell)*4.7)] sm:[--result-x:6.7] sm:[--result-y:0.7]")}>
                {Array.from({ length: COLUMNS }, (_, column) => (
                    <button key={column} type="button" aria-label={`Take column ${column}`} onClick={() => { setRowText(":"); setColumnText(String(column)); }} className={cn("absolute left-0 top-0 cursor-pointer rounded font-mono hover:text-foreground", columnPicks.includes(column) ? "font-semibold text-accent" : "text-foreground-muted")} style={{ ...at(column + 0.7, 0), height: "calc(var(--cell) * 0.7)" }}>{column}</button>
                ))}
                {Array.from({ length: ROWS }, (_, row) => (
                    <button key={row} type="button" aria-label={`Take row ${row}`} onClick={() => { setRowText(String(row)); setColumnText(":"); }} className={cn("absolute left-0 top-0 cursor-pointer rounded font-mono hover:text-foreground", rowPicks.includes(row) ? "font-semibold text-accent" : "text-foreground-muted")} style={{ ...at(0, row + 0.7), width: "calc(var(--cell) * 0.7)" }}>{row}</button>
                ))}
                <div aria-hidden>
                    {VALUES.map(({ row, column }) => {
                        const [toRow, toColumn] = [rowPicks.indexOf(row), columnPicks.indexOf(column)];
                        const picked = toRow >= 0 && toColumn >= 0;
                        const t = (row * COLUMNS + column) / 9.5 - 1;
                        const [x, y] = asRow ? [toRow, 0] : [toColumn, toRow];
                        return (
                            <span key={`${row}-${column}`} onClick={() => { setRowText(String(row)); setColumnText(String(column)); }} className="cursor-pointer">
                                <Cell t={t} style={at(column + 0.7, row + 0.7)} className={cn(picked ? "outline-2 outline-accent" : "opacity-30 hover:opacity-70")}>{row * 10 + column}</Cell>
                                {/* The copy that lifts out into the result. */}
                                <Cell
                                    t={t}
                                    style={picked ? at(`var(--result-x) + ${x}`, `var(--result-y) + ${y}`, toRow * columnPicks.length + toColumn) : at(column + 0.7, row + 0.7)}
                                    className={cn("pointer-events-none", picked ? "z-10 shadow-(--shadow-md)" : "opacity-0")}
                                >
                                    {row * 10 + column}
                                </Cell>
                            </span>
                        );
                    })}
                </div>
            </div>
            <Caption>{caption}</Caption>
        </>
    );
}
