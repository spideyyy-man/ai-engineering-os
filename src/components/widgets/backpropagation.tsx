"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { backprop } from "@/lib/widgets/learning";
import { heat, onHeat } from "@/lib/heat";
import { Caption, Controls, format, Instruction, PlayerControls, Range, usePlayer } from "./parts";

const X = 2;
const Y = 5;
const COLUMN = 72;
const [WIDE, HIGH] = [56, 40];
/* The rows: weights, values, gradients of the values, gradients of the weights. */
const ROWS = [18, 92, 168, 242];

const near0 = (v: number) => (Math.abs(v) < 1e-9 ? 0 : v);

export default function Backpropagation() {
    const [w1, setW1] = useState(1.5);
    const [w2, setW2] = useState(2);
    const [step, setStep] = useState(0);
    const r = backprop(w1, w2, X, Y);
    const n = (v: number) => format(near0(v));
    const minus = (v: number) => (v < 0 ? `(${n(v)})` : n(v));

    /* Each step fills one cell. `local` is what the gradient is multiplied by on its way to the cell. */
    const cells = [
        { column: 0, row: 1, name: "w1 × x", value: r.sum, say: `Forward: w1 × x = ${n(w1)} × ${X} = ${n(r.sum)}.` },
        { column: 1, row: 1, name: "h", value: r.h, say: `Forward: ReLU keeps what is above 0, so h = ${n(r.h)}.` },
        { column: 2, row: 1, name: "w2 × h", value: r.guess, say: `Forward: w2 × h = ${n(w2)} × ${n(r.h)} = ${n(r.guess)}.` },
        { column: 3, row: 1, name: "error", value: r.error, say: `Forward: the target is ${Y}, so the error is ${n(r.guess)} − ${Y} = ${n(r.error)}.` },
        { column: 4, row: 1, name: "loss", value: r.loss, say: `Forward: the loss is the error squared, ${n(r.loss)}. Now the way back starts.` },
        { column: 3, row: 2, local: `2 × ${n(r.error)}`, value: r.dError, say: `Backward: the slope of the square is 2 × error, so the gradient here is ${n(r.dError)}.` },
        { column: 2, row: 2, local: "1", value: r.dGuess, say: `Backward: subtracting ${Y} has a slope of 1, so the gradient passes unchanged.` },
        { column: 2, row: 3, local: n(r.h), name: "for w2", value: r.dW2, say: `Backward: the gradient from above times the local slope h, ${minus(r.dGuess)} × ${n(r.h)} = ${n(r.dW2)}. That is the gradient for w2.` },
        { column: 1, row: 2, local: n(w2), value: r.dH, say: `Backward: the same ${n(r.dGuess)} is used again, now times w2: ${minus(r.dGuess)} × ${minus(w2)} = ${n(r.dH)}.` },
        { column: 0, row: 2, local: String(r.slope), value: r.dSum, say: r.slope ? "Backward: ReLU has a slope of 1 here, because its input is above 0." : "Backward: the input of ReLU is not above 0, so its slope is 0 and the gradient stops here." },
        { column: 0, row: 3, local: String(X), name: "for w1", value: r.dW1, say: `Backward: ${minus(r.dSum)} × ${X} = ${n(r.dW1)}. That is the gradient for w1. ${r.slope ? "One pass back gave both gradients." : "With a gradient of 0, w1 learns nothing from this example."}` },
    ];
    const player = usePlayer({ every: 1700, done: step === cells.length, onStep: () => setStep((s) => Math.min(cells.length, s + 1)), onRestart: () => setStep(0) });

    return (
        <>
            <Instruction>Follow the values to the right and the gradients back to the left. Then make w1 negative.</Instruction>
            <Controls className="grid-cols-2">
                <Range label="w1" min={-2} max={3} step={0.5} value={w1} onChange={setW1} />
                <Range label="w2" min={-2} max={3} step={0.5} value={w2} onChange={setW2} />
            </Controls>
            <PlayerControls player={player} />
            <svg viewBox="0 0 352 290" className="mx-auto w-full max-w-lg" role="img" aria-label={cells.slice(0, step).map((c) => c.say).join(" ") || "A chain of five values, still empty"}>
                {/* Where the numbers travel: right along the values, left along the gradients, down to the weights. */}
                {cells.map((cell, i) => {
                    const [x, y] = [cell.column * COLUMN + 4, ROWS[cell.row]];
                    const line =
                        cell.row === 3 ? [x + WIDE / 2, ROWS[2] + HIGH, x + WIDE / 2, y - 2]
                            : cell.row === 2 ? (cell.column === 3 ? [x + COLUMN + WIDE / 2, ROWS[1] + HIGH, x + WIDE + 2, y + HIGH / 2] : [x + COLUMN, y + HIGH / 2, x + WIDE + 2, y + HIGH / 2])
                                : cell.column ? [x - COLUMN + WIDE, y + HIGH / 2, x - 2, y + HIGH / 2] : null;
                    const known = i < step;
                    return line && (
                        <g key={i} className={cn("transition-opacity duration-300", known ? "opacity-100" : "opacity-25")}>
                            <line key={String(known)} pathLength={1} x1={line[0]} y1={line[1]} x2={line[2]} y2={line[3]} strokeWidth={i === step - 1 ? 4 : 2} className={cn(i === step - 1 ? "animate-draw stroke-foreground" : "stroke-foreground-subtle")} />
                        </g>
                    );
                })}
                {([["w1", w1, 0], ["w2", w2, 2]] as const).map(([name, value, column]) => {
                    const x = column * COLUMN + 4;
                    return (
                        <g key={name}>
                            <line x1={x + WIDE / 2} x2={x + WIDE / 2} y1={ROWS[0] + 30} y2={ROWS[1] - 18} strokeWidth="2" className="stroke-foreground-subtle" />
                            <rect x={x} y={ROWS[0]} width={WIDE} height={32} rx="6" fill="none" strokeWidth="2" className="stroke-foreground-subtle" />
                            <text x={x + WIDE / 2} y={ROWS[0] + 21} textAnchor="middle" className="fill-foreground font-mono text-[14px]">{n(value)}</text>
                            <text x={x + WIDE / 2} y={ROWS[0] - 6} textAnchor="middle" className="fill-foreground-muted text-[12px]">{name}</text>
                        </g>
                    );
                })}
                {cells.map(({ column, row, name, value, local }, i) => {
                    const [x, y] = [column * COLUMN + 4, ROWS[row]];
                    const known = i < step;
                    const t = Math.max(-1, Math.min(1, near0(value) / 8));
                    return (
                        <g key={i}>
                            <rect x={x} y={y} width={WIDE} height={HIGH} rx="6" className="transition-[fill] duration-300" style={{ fill: known ? heat(t) : "hsl(var(--foreground) / 0.05)" }} />
                            {i === step - 1 && <rect x={x} y={y} width={WIDE} height={HIGH} rx="6" fill="none" strokeWidth="2.5" className="stroke-foreground" />}
                            {known && <text x={x + WIDE / 2} y={y + 25} textAnchor="middle" fill="currentColor" className={cn("font-mono text-[15px] font-medium", onHeat(t))}>{n(value)}</text>}
                            {name && row === 1 && <text x={x + WIDE / 2} y={y - 6} textAnchor="middle" className="fill-foreground-muted text-[12px]">{name}</text>}
                            {name && row === 3 && <text x={x + WIDE + 8} y={y + 25} className="fill-foreground-muted text-[12px]">{name}</text>}
                            {local && known && <text x={x + WIDE / 2 + (row === 3 ? 6 : 0)} y={row === 3 ? y - 12 : y - 8} textAnchor={row === 3 ? "start" : "middle"} className="fill-foreground text-[12px]">× {local}</text>}
                        </g>
                    );
                })}
                <text x={4 * COLUMN + 4 + WIDE / 2} y={ROWS[2] + 25} textAnchor="middle" className="fill-foreground-muted text-[12px]">gradients</text>
            </svg>
            <Caption quiet={player.playing}>{step ? cells[step - 1].say : `The input is ${X} and the target is ${Y}. Every cell is one operation.`}</Caption>
        </>
    );
}
