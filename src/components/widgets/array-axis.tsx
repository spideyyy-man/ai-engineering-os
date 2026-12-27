"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { reduceAxis, writeShape } from "@/lib/widgets/arrays";
import { cn } from "@/lib/utils";
import { heat } from "@/lib/heat";
import { at, CELL, Cell, MOVES } from "./array-cells";
import { Caption, Choice, Controls, format, Instruction } from "./parts";

const A = [
    [3, 1, 4, 0],
    [2, 7, 1, 2],
    [4, 1, 7, 4],
];
const [ROWS, COLUMNS] = [A.length, A[0].length];
const AXES = [
    { value: "0", label: "axis=0" },
    { value: "1", label: "axis=1" },
    { value: "none", label: "no axis" },
] as const;
const NAMES = (["sum", "mean", "max"] as const).map((value) => ({ value, label: value }));
const KEEP = [
    { value: "no", label: "False" },
    { value: "yes", label: "True" },
] as const;
/** The space between the array and the result, in cells. */
const GAP = 0.35;

export default function ArrayAxis() {
    const [axisName, setAxis] = useState<(typeof AXES)[number]["value"]>("0");
    const [name, setName] = useState<"sum" | "mean" | "max">("sum");
    const [keep, setKeep] = useState<"no" | "yes">("no");
    const [collapsed, setCollapsed] = useState(false);
    const [chosen, setChosen] = useState(0);
    /* A new choice spreads the cells out first, so that each collapse is seen from its start. */
    const [again, setAgain] = useState(false);
    useEffect(() => {
        if (!again) return;
        const timer = setTimeout(() => {
            setAgain(false);
            setCollapsed(true);
        }, 550);
        return () => clearTimeout(timer);
    }, [again]);
    const replay = () => {
        setCollapsed(false);
        setAgain(true);
        setChosen(0);
    };

    const axis = axisName === "none" ? null : (Number(axisName) as 0 | 1);
    const results = reduceAxis(A, axis, name);
    const shape = keep === "yes" ? [axis === 1 ? ROWS : 1, axis === 0 ? COLUMNS : 1] : axis === null ? [] : [results.length];
    const most = Math.max(...results.map((r) => r.value));
    const slot = (i: number): [column: number, row: number] => [axis === 0 ? i : COLUMNS + GAP, axis === 1 ? i : ROWS + GAP];

    const values = results[chosen].cells.map(([r, c]) => A[r][c]);
    const sum = values.join(" + ");
    const worked = name === "max" ? `the largest of ${values.join(", ")} is ${results[chosen].value}` : name === "sum" ? `${sum} = ${results[chosen].value}` : `(${sum}) / ${values.length} = ${format(results[chosen].value)}`;
    const gone = axis === null ? "Both axes disappear" : axis === 0 ? `Axis 0, with size ${ROWS}, disappears` : `Axis 1, with size ${COLUMNS}, disappears`;
    const kept = shape.length === 0
        ? "and a single number is left."
        : keep === "yes"
            ? `but keepdims leaves a 1 in its place: the shape is ${writeShape(shape)}.`
            : `and the shape is ${writeShape(shape)}.${axis === 1 ? " With one axis left, NumPy prints it as a row." : ""}`;
    const caption = !collapsed
        ? `a has shape (3, 4): axis 0 goes down and axis 1 goes across. The outlined cells become one number.`
        : `${gone}, ${kept} For the marked result, ${worked}.`;

    return (
        <>
            <Instruction>Collapse the array, then choose another axis. Press a result to see what it is made of.</Instruction>
            <Controls>
                <Choice label="Which axis" value={axisName} options={AXES} onChange={(value) => { setAxis(value); replay(); }} />
                <Choice label="What to compute" value={name} options={NAMES} onChange={(value) => { setName(value); replay(); }} />
                <Choice label="keepdims" value={keep} options={KEEP} onChange={setKeep} />
                <div className="flex items-end">
                    <Button variant={collapsed || again ? "outline" : "default"} className="h-11 sm:h-9" onClick={() => { setAgain(false); setCollapsed(!collapsed && !again); }}>
                        {collapsed || again ? "Spread it out" : "Collapse"}
                    </Button>
                </div>
            </Controls>
            <p className="font-mono text-foreground [overflow-wrap:anywhere]">
                a.{name}({[axis !== null && `axis=${axis}`, keep === "yes" && "keepdims=True"].filter(Boolean).join(", ")})
                <span className="text-foreground-muted">{"  "}→ {shape.length ? `shape ${writeShape(shape)}` : "one number"}</span>
            </p>
            <div className={cn(CELL, "relative sm:[--cell:3.25rem]")} style={{ width: `calc(var(--cell) * ${COLUMNS + 1 + GAP})`, height: `calc(var(--cell) * ${ROWS + 1 + GAP})` }}>
                {A.flatMap((row, r) =>
                    row.map((value, c) => {
                        const group = axis === null ? 0 : axis === 0 ? c : r;
                        const step = axis === null ? r + c : axis === 0 ? r : c;
                        const [toColumn, toRow] = slot(group);
                        const marked = group === chosen;
                        /* The cells arrive before they fade. For max, all but the largest fade on the way. */
                        const start = step * 90;
                        const fade = start + (name === "max" && value < results[group].value ? 0 : 450);
                        return (
                            <span key={`${r}-${c}`} aria-hidden>
                                {/* What stays behind, then the cell that moves into the result. */}
                                <Cell t={value / 7} style={at(c, r)} className={cn("transition-opacity", collapsed ? "opacity-30" : "opacity-0", marked && collapsed && "opacity-70 outline-2 outline-foreground")}>{value}</Cell>
                                <Cell t={value / 7} style={{ ...at(collapsed ? toColumn : c, collapsed ? toRow : r), transitionDelay: collapsed ? `${start}ms, ${fade}ms, 0ms` : "0ms" }} className={cn(collapsed && "opacity-0", marked && !collapsed && "outline-2 outline-foreground")}>{value}</Cell>
                            </span>
                        );
                    })
                )}
                {results.map((_, i) => (
                    <span key={`${axisName}-${i}`} aria-hidden style={at(...slot(i))} className="absolute left-0 top-0 rounded-[var(--radius-xs)] border-2 border-dashed border-border-hover" />
                ))}
                {results.map(({ value }, i) => (
                    <button
                        key={`${axisName}-${i}`}
                        type="button"
                        disabled={!collapsed}
                        aria-pressed={chosen === i}
                        aria-label={`Result ${i}: ${format(value)}`}
                        onClick={() => setChosen(i)}
                        className={cn(MOVES, "flex cursor-pointer items-center justify-center rounded-[var(--radius-xs)] font-mono font-semibold tabular-nums text-foreground", collapsed ? "aria-pressed:outline-2 aria-pressed:outline-foreground" : "pointer-events-none opacity-0")}
                        style={{ ...at(...slot(i)), background: heat(value / most), transitionDelay: collapsed ? "750ms" : "0ms" }}
                    >
                        {format(value, 1)}
                    </button>
                ))}
            </div>
            <Caption>{caption}</Caption>
        </>
    );
}
