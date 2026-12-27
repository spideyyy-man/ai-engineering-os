"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { netLoss, random, runNet, startNet, trainNet, type Point } from "@/lib/widgets/learning";
import { heat } from "@/lib/heat";
import { Caption, Choice, Controls, format, Instruction, PlayerControls, usePlayer } from "./parts";

const STEPS = 1200;
const AT_ONCE = 8;
/* The first of these start weights learn both patterns, later ones get stuck. */
const SEED = 4;

const jitter = random(SEED);
const PATTERNS: Record<"switches" | "ring", Point[]> = {
    switches: Array.from({ length: 16 }, (_, i) => {
        const [a, b] = [i % 2, (i >> 1) % 2];
        return { at: [(a ? 0.6 : -0.6) + (jitter() - 0.5) * 0.5, (b ? 0.6 : -0.6) + (jitter() - 0.5) * 0.5], label: a === b ? 0 : 1 };
    }),
    ring: Array.from({ length: 16 }, (_, i) => {
        const [radius, turn] = i < 6 ? [0.25, i / 6] : [0.8, (i - 6) / 10 + 0.03];
        return { at: [radius * Math.cos(turn * 2 * Math.PI), radius * Math.sin(turn * 2 * Math.PI)], label: i < 6 ? 1 : 0 };
    }),
};

/** The values of a function over the square from -1 to 1, drawn as cells. */
function Field({ cells, x, y, size, value }: { cells: number; x: number; y: number; size: number; value: (at: [number, number]) => number }) {
    const side = size / cells;
    const values = Array.from({ length: cells * cells }, (_, i) => value([((i % cells) + 0.5) * (2 / cells) - 1, 1 - (Math.floor(i / cells) + 0.5) * (2 / cells)]));
    const most = Math.max(1, ...values.map(Math.abs));
    return values.map((v, i) => (
        <rect key={i} x={x + (i % cells) * side} y={y + Math.floor(i / cells) * side} width={side * 0.9} height={side * 0.9} rx={side * 0.16} style={{ fill: heat(v / most) }} />
    ));
}

const NODE = 44;
const inputY = (i: number) => 34 + i * 72;
const hiddenY = (i: number) => 4 + i * 64;

export default function NeuralNetwork() {
    const [pattern, setPattern] = useState<"switches" | "ring">("switches");
    const [points, setPoints] = useState(PATTERNS.switches);
    const [bend, setBend] = useState(true);
    const [seed, setSeed] = useState(SEED);
    const [focused, setFocused] = useState(0);
    const [{ net, losses, until }, setRun] = useState(() => ({ net: startNet(SEED), losses: [] as number[], until: STEPS }));

    const steps = losses.length * AT_ONCE;
    const { loss, right } = netLoss(net, points, bend);
    const done = steps >= until;
    const restart = (from = seed) => setRun({ net: startNet(from), losses: [], until: STEPS });
    const player = usePlayer({
        every: 80,
        done,
        onRestart: restart,
        onStep: () =>
            setRun((run) => {
                let next = run.net;
                for (let i = 0; i < AT_ONCE; i++) next = trainNet(next, points, bend, 0.5);
                return { ...run, net: next, losses: [...run.losses, netLoss(run.net, points, bend).loss] };
            }),
    });
    const flip = (at: number) => {
        setFocused(at);
        setPoints(points.map((p, i) => (i === at ? { ...p, label: p.label ? 0 : 1 } : p)));
        setRun((run) => ({ ...run, until: run.losses.length * AT_ONCE + STEPS }));
    };

    const all = right === points.length;
    const caption =
        !steps ? "The start weights are random, so the colours have nothing to do with the points yet."
            : !bend ? `Step ${format(steps)}: ${right} of ${points.length} points are on the right side. Without the bend, the network can only fade in one direction, like a single layer. More steps do not help.`
                : all ? `Step ${format(steps)}: all ${points.length} points are on the right side, with a loss of ${format(loss)}. Each hidden unit bends along one line, and the output combines the three bends.`
                    : done ? `The training got stuck with ${right} of ${points.length} points on the right side. Try new start weights.`
                        : `Step ${format(steps)}: ${right} of ${points.length} points are on the right side. The loss is ${format(loss)}.`;

    const toX = (step: number) => (step / Math.max(until / AT_ONCE, 1)) * 320;
    const toY = (value: number) => +(52 - Math.min(1, value) * 48).toFixed(1);

    return (
        <>
            <Instruction>Watch the network learn to tell circles from squares. Select a point to change its kind, and it learns again.</Instruction>
            <Controls>
                <Choice
                    label="Points"
                    value={pattern}
                    options={[{ value: "switches", label: "Two switches" }, { value: "ring", label: "Ring" }]}
                    onChange={(next) => (setPattern(next), setPoints(PATTERNS[next]), restart())}
                />
                <Choice
                    label="Activation of the hidden units"
                    value={bend ? "relu" : "none"}
                    options={[{ value: "relu", label: "ReLU" }, { value: "none", label: "None" }]}
                    onChange={(next) => (setBend(next === "relu"), restart())}
                />
            </Controls>
            <PlayerControls player={player}>
                <Button className="h-11 px-3 sm:h-9 sm:px-4" variant="outline" onClick={() => (setSeed(seed + 1), restart(seed + 1))}>New weights</Button>
            </PlayerControls>
            <div className="grid items-center gap-x-8 gap-y-4 sm:grid-cols-[260px_1fr]">
                <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-[220px] sm:max-w-[260px]" role="group" aria-label="The points on the network's answer: blue for squares, orange for circles">
                    <Field cells={16} x={0} y={0} size={322} value={(at) => 2 * runNet(net, at, bend).probability - 1} />
                    {points.map(({ at, label }, i) => (
                        <g
                            key={i}
                            role="button"
                            tabIndex={i === focused ? 0 : -1}
                            aria-label={`Point ${i + 1} of ${points.length}, a ${label ? "circle" : "square"}. Press Enter to change it, arrow keys for other points.`}
                            transform={`translate(${160 + at[0] * 160} ${160 - at[1] * 160})`}
                            className="group cursor-pointer outline-none"
                            onClick={() => flip(i)}
                            onKeyDown={(e) => {
                                const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
                                if (by) {
                                    const next = (i + by + points.length) % points.length;
                                    setFocused(next);
                                    (e.currentTarget.parentNode!.querySelectorAll("[role=button]")[next] as SVGGElement).focus();
                                } else if (e.key === "Enter" || e.key === " ") flip(i);
                                else return;
                                e.preventDefault();
                            }}
                        >
                            <circle r="24" fill="transparent" />
                            <circle r="17" fill="none" strokeWidth="3" className="stroke-transparent group-focus-visible:stroke-ring" />
                            <rect x="-9" y="-9" width="18" height="18" rx={label ? 9 : 3} strokeWidth="3" className="stroke-foreground transition-[rx] duration-300" style={{ fill: heat(label ? 1 : -1) }} />
                        </g>
                    ))}
                </svg>
                <div className="min-w-0">
                    <svg viewBox="0 0 320 206" className="w-full max-w-md" role="img" aria-label="The network: 2 inputs, 3 hidden units and 1 output. Thick lines are large weights, orange is positive and blue is negative.">
                        {net.into.map((weights, h) => (
                            <g key={h} strokeLinecap="round">
                                {weights.map((w, i) => <line key={i} x1={NODE + 4} y1={inputY(i) + NODE / 2} x2={134} y2={hiddenY(h) + NODE / 2} strokeWidth={0.75 + Math.min(9, Math.abs(w) * 2)} style={{ stroke: heat(Math.sign(w)) }} />)}
                                <line x1={142 + NODE} y1={hiddenY(h) + NODE / 2} x2={270} y2={hiddenY(1) + NODE / 2} strokeWidth={0.75 + Math.min(9, Math.abs(net.out[h]) * 2)} style={{ stroke: heat(Math.sign(net.out[h])) }} />
                                <Field cells={6} x={138} y={hiddenY(h)} size={NODE} value={(at) => runNet(net, at, bend).hidden[h]} />
                            </g>
                        ))}
                        {[0, 1].map((i) => <Field key={i} cells={6} x={0} y={inputY(i)} size={NODE} value={(at) => at[i]} />)}
                        <Field cells={6} x={274} y={hiddenY(1)} size={NODE} value={(at) => 2 * runNet(net, at, bend).probability - 1} />
                        {[["inputs", 22], ["hidden units", 160], ["output", 296]].map(([name, x]) => <text key={name} x={x} y="200" textAnchor="middle" className="fill-foreground-muted text-[12px]">{name}</text>)}
                    </svg>
                    <svg viewBox="0 0 320 58" className="mt-3 w-full max-w-md" role="img" aria-label={`The loss after ${steps} steps is ${format(loss)}`}>
                        <line x1="0" x2="320" y1="53" y2="53" className="stroke-border-hover" />
                        <polyline points={[...losses, loss].map((v, i) => `${toX(i)},${toY(v)}`).join(" ")} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-stage" />
                        <circle cx={toX(losses.length)} cy={toY(loss)} r="4" className="fill-foreground" />
                        <text x="318" y="13" textAnchor="end" className="fill-foreground text-[12px] tabular-nums">loss {loss.toFixed(2)}</text>
                    </svg>
                </div>
            </div>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
