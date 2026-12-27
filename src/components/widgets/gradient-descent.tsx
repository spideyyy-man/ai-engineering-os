"use client";

import { useId, useState } from "react";
import { descend, lossAt } from "@/lib/widgets/maths";
import { heat } from "@/lib/heat";
import { Caption, Controls, format, Instruction, percent, PlayerControls, Range, usePlayer } from "./parts";

const MOST_STEPS = 60;
const x = (w: number) => 34 + ((w + 2) / 10) * 276;
const y = (loss: number) => 168 - (loss / 25) * 158;
const CURVE = Array.from({ length: 101 }, (_, i) => -2 + i / 10).map((w) => `${x(w)},${y(lossAt(w))}`).join(" ");

function explain(rate: number, steps: number, w: number) {
    const change = Math.abs(1 - 2 * rate);
    const now = steps ? `After ${steps} ${steps === 1 ? "step" : "steps"}, w is ${format(w, 3)} and the loss is ${lossAt(w) > 0 && lossAt(w) < 0.001 ? "below 0.001" : format(lossAt(w), 3)}. ` : "";
    if (Math.abs(rate - 0.5) < 1e-9) return `${now}For this curve, a rate of 0.5 lands exactly on the minimum in one step. Real losses are never this simple.`;
    if (Math.abs(rate - 1) < 1e-9) return `${now}Each step jumps to the same height on the other side, so it never gets closer.`;
    if (rate > 1) return `${now}Each step overshoots and lands ${percent(change - 1)} further from the minimum than before. Training diverges.`;
    if (rate > 0.5) return `${now}Each step jumps past the minimum, but lands closer than before, so it still gets there.`;
    return `${now}Each step covers ${percent(1 - change)} of the distance that is left.${rate < 0.05 ? " That is slow." : ""}`;
}

export default function GradientDescent() {
    const [rate, setRate] = useState(0.1);
    const [start, setStart] = useState(0);
    const [steps, setSteps] = useState(0);
    const clip = useId();
    const path = descend(start, rate, steps);
    const w = path[steps];
    const slope = 2 * (w - 3);
    const outside = lossAt(w) > 26;
    const player = usePlayer({
        every: 600,
        done: outside || steps >= MOST_STEPS || Math.abs(w - 3) < 0.001,
        onStep: () => setSteps((s) => s + 1),
        onRestart: () => setSteps(0),
    });

    return (
        <>
            <Instruction>Choose a learning rate and watch the steps towards the lowest point.</Instruction>
            <Controls className="grid-cols-2">
                <Range label="Learning rate" min={0.01} max={1.1} step={0.01} value={rate} onChange={(v) => (setRate(v), setSteps(0))} />
                <Range label="Start of w" min={-2} max={8} step={0.5} value={start} onChange={(v) => (setStart(v), setSteps(0))} />
            </Controls>
            <PlayerControls player={player} />
            <svg viewBox="0 0 320 200" className="mx-auto w-full max-w-lg" role="img" aria-label={`The curve of the loss, (w − 3)², with the path of w: ${path.slice(-5).map((v) => format(v)).join(", ")}`}>
                <clipPath id={clip}><rect x="30" y="4" width="288" height="172" /></clipPath>
                {[0, 10, 20].map((loss) => (
                    <g key={loss}>
                        <line x1="34" x2="310" y1={y(loss)} y2={y(loss)} className="stroke-border" />
                        <text x="26" y={y(loss) + 4} textAnchor="end" className="fill-foreground-muted text-[11px]">{loss}</text>
                    </g>
                ))}
                {[-2, 0, 3, 6, 8].map((v) => <text key={v} x={x(v)} y="184" textAnchor="middle" className="fill-foreground-muted text-[11px]">{format(v)}</text>)}
                <text x="172" y="198" textAnchor="middle" className="fill-foreground-muted text-[11px]">w</text>
                <text x="58" y="14" className="fill-foreground-muted text-[11px]">loss</text>
                <g clipPath={`url(#${clip})`} fill="none">
                    <polyline points={CURVE} strokeWidth="3" strokeLinecap="round" className="stroke-foreground-subtle" />
                    {path.slice(1).map((v, i) => (
                        <line key={i} pathLength={1} x1={x(path[i])} y1={y(lossAt(path[i]))} x2={x(v)} y2={y(lossAt(v))} strokeWidth="2" className="animate-draw" style={{ stroke: heat(1), animationDuration: "0.45s" }} />
                    ))}
                    {path.slice(0, -1).map((v, i) => <rect key={i} x={x(v) - 3.5} y={y(lossAt(v)) - 3.5} width="7" height="7" rx="2" style={{ fill: heat(0.6) }} />)}
                    {/* The slope at w: the step goes down this line. */}
                    <g className="transition-transform duration-300" style={{ transform: `translate(${x(w)}px, ${y(lossAt(w))}px)` }}>
                        <line x1={-26} x2={26} y1={((slope * 158) / 25 / 27.6) * 26} y2={((slope * -158) / 25 / 27.6) * 26} strokeWidth="2" strokeDasharray="4 3" className="stroke-foreground" />
                        <rect x="-8" y="-8" width="16" height="16" rx="4" strokeWidth="2.5" className="stroke-foreground" style={{ fill: heat(1) }} />
                    </g>
                </g>
                {outside && <text x="172" y="60" textAnchor="middle" strokeWidth="5" paintOrder="stroke" className="fill-foreground stroke-surface text-[13px] font-medium">w has left the picture</text>}
            </svg>
            <p className="truncate font-mono text-xs text-foreground-muted">slope {format(slope)}, w: {steps > 3 && "… → "}{path.slice(-4).map((v) => format(v, 3)).join(" → ")}</p>
            <Caption quiet={player.playing}>{explain(rate, steps, w)}</Caption>
        </>
    );
}
