"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { descend, lossAt } from "@/lib/widgets/maths";
import { Caption, format, Instruction, percent, Range } from "./parts";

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
    const [steps, setSteps] = useState(3);
    const clip = useId();
    const path = descend(0, rate, steps);
    const w = path[steps];
    const outside = lossAt(w) > 26;

    return (
        <>
            <Instruction>Choose a learning rate, then take steps towards the lowest point.</Instruction>
            <Range label="Learning rate" min={0.01} max={1.1} step={0.01} value={rate} onChange={setRate} />
            <div className="flex flex-wrap gap-2">
                <Button className="h-11 sm:h-9" disabled={steps >= MOST_STEPS} onClick={() => setSteps(steps + 1)}>Take a step</Button>
                <Button className="h-11 sm:h-9" variant="outline" disabled={steps >= MOST_STEPS} onClick={() => setSteps(Math.min(MOST_STEPS, steps + 10))}>Take 10 steps</Button>
                <Button className="h-11 sm:h-9" variant="outline" disabled={!steps} onClick={() => setSteps(0)}>Back to the start</Button>
            </div>
            <svg viewBox="0 0 320 200" className="w-full max-w-md" role="img" aria-label={`The curve of the loss, (w − 3)², with the path of w: ${path.slice(-5).map((v) => format(v)).join(", ")}`}>
                <clipPath id={clip}><rect x="34" y="4" width="280" height="172" /></clipPath>
                {[0, 10, 20].map((loss) => (
                    <g key={loss}>
                        <line x1="34" x2="310" y1={y(loss)} y2={y(loss)} className="stroke-border" />
                        <text x="28" y={y(loss) + 4} textAnchor="end" className="fill-foreground-muted text-[11px]">{loss}</text>
                    </g>
                ))}
                {[-2, 0, 3, 6, 8].map((v) => <text key={v} x={x(v)} y="184" textAnchor="middle" className="fill-foreground-muted text-[11px]">{format(v)}</text>)}
                <text x="172" y="198" textAnchor="middle" className="fill-foreground-muted text-[11px]">w</text>
                <text x="54" y="14" className="fill-foreground-muted text-[11px]">loss</text>
                <g clipPath={`url(#${clip})`} fill="none">
                    <polyline points={CURVE} strokeWidth="2" className="stroke-foreground-subtle" />
                    <polyline points={path.map((v) => `${x(v)},${y(lossAt(v))}`).join(" ")} strokeWidth="1.5" className="stroke-accent" />
                    {path.map((v, i) => (
                        <circle key={i} cx={x(v)} cy={y(lossAt(v))} r={i === steps ? 6 : 3.5} strokeWidth="2" className="fill-accent stroke-background-secondary" />
                    ))}
                </g>
                {outside && <text x="172" y="60" textAnchor="middle" strokeWidth="5" paintOrder="stroke" className="fill-foreground stroke-background-secondary text-[12px] font-medium">w has left the picture</text>}
            </svg>
            <p className="truncate font-mono text-xs text-foreground-muted">w: {steps > 4 && "… → "}{path.slice(-5).map((v) => format(v, 3)).join(" → ")}</p>
            <Caption>{explain(rate, steps, w)}</Caption>
        </>
    );
}
