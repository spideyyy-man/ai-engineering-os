"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addNoise, generatePicture, noiseFor } from "@/lib/widgets/generating";
import { heat } from "@/lib/heat";
import { Caption, Choice, Controls, format, Instruction, percent, PlayerControls, Range, usePlayer } from "./parts";

const SIDE = 12;
const DRAWINGS = {
    Heart: "............|..##....##..|.####..####.|.##########.|.##########.|.##########.|..########..|...######...|....####....|.....##.....|............|............",
    House: "............|.....##.....|....####....|...######...|..########..|.##########.|..########..|..########..|..###..###..|..###..###..|..###..###..|............",
    Face: "............|...######...|..########..|.##..##..##.|.##..##..##.|.##########.|.##########.|.#.######.#.|..#......#..|..########..|...######...|............",
    Tree: ".....##.....|....####....|...######...|....####....|...######...|..########..|...######...|..########..|.##########.|.....##.....|.....##.....|............",
};
type Name = keyof typeof DRAWINGS;
const NAMES = Object.keys(DRAWINGS) as Name[];
/* Orange is 1 and blue is -1. */
const WORLD = NAMES.map((name) => [...DRAWINGS[name].replaceAll("|", "")].map((c) => (c === "#" ? 1 : -1)));
const NOISING = 10;

function Picture({ title, values, label }: { title: string; values: number[]; label: string }) {
    return (
        <figure className="min-w-0">
            <figcaption className="mb-1.5 text-foreground-muted">{title}</figcaption>
            <svg viewBox={`0 0 ${SIDE * 10} ${SIDE * 10}`} className="w-full" role="img" aria-label={label}>
                {values.map((v, i) => <rect key={i} x={(i % SIDE) * 10} y={Math.floor(i / SIDE) * 10} width="9.2" height="9.2" rx="1.8" className="transition-[fill] duration-300" style={{ fill: heat(v) }} />)}
            </svg>
        </figure>
    );
}

export default function Diffusion() {
    const [direction, setDirection] = useState<"add" | "remove">("add");
    const [name, setName] = useState<Name>("Heart");
    const [steps, setSteps] = useState(20);
    const [seed, setSeed] = useState(1);
    const [at, setAt] = useState(0);
    const adding = direction === "add";
    const last = adding ? NOISING : steps;
    const noise = noiseFor(SIDE * SIDE, seed);
    const player = usePlayer({ every: adding ? 700 : steps > 4 ? 450 : 1400, done: at === last, onStep: () => setAt((a) => Math.min(last, a + 1)), onRestart: () => setAt(0) });

    const frame = adding ? null : generatePicture(noise, steps, WORLD)[at];
    const keep = frame ? frame.keep : 1 - at / NOISING;
    const x = frame ? frame.x : addNoise(WORLD[NAMES.indexOf(name)], noise, keep);
    /* How far the result is from the nearest real picture. */
    const blurred = !adding && at === last && Math.min(...WORLD.map((picture) => picture.reduce((sum, v, i) => sum + Math.abs(v - x[i]), 0) / x.length)) > 0.1;

    const caption =
        adding
            ? at === 0 ? "This is how training examples are made: take a real picture and mix it with noise."
                : at === last ? "Only the noise is left. A network that learned to undo each of these mixes can start here and come back."
                    : `The mix keeps ${format(Math.sqrt(keep))} of the picture and adds ${format(Math.sqrt(1 - keep))} of the noise. The network sees the left side and has to predict the right side.`
            : at === 0 ? "Every picture could be behind this noise, so the best guess is close to the average of all of them: a blur."
                : at < last ? `Step ${at} of ${steps}. Remove a little of the predicted noise, look again, and the guess becomes surer.`
                    : blurred ? `${steps === 1 ? "One step goes" : `${steps} steps go`} straight to the early guess, and that is a blend of several pictures. Use more steps.`
                        : `After ${steps} steps the noise has become one clear picture. Other noise leads to another one.`;

    return (
        <>
            <Instruction>Dissolve a picture into noise. Then go the other way, and compare 1 step with 20.</Instruction>
            <Controls>
                <Choice
                    label="Direction"
                    value={direction}
                    options={[{ value: "add", label: "Picture to noise" }, { value: "remove", label: "Noise to picture" }]}
                    onChange={(d) => (setDirection(d), setAt(0))}
                />
                {adding ? (
                    <Choice label="Picture" value={name} options={NAMES.map((n) => ({ value: n, label: n }))} onChange={(n) => (setName(n), setAt(0))} />
                ) : (
                    <Choice label="Steps from noise to picture" value={steps} options={[1, 2, 5, 20].map((n) => ({ value: n, label: String(n) }))} onChange={(n) => (setSteps(n), setAt(0))} />
                )}
            </Controls>
            <PlayerControls player={player}>
                <Button className="h-11 px-3 sm:h-9 sm:px-4" variant="outline" onClick={() => (setSeed(seed + 1), setAt(0))}>New noise</Button>
            </PlayerControls>
            <div className="grid max-w-xl grid-cols-2 gap-4 sm:gap-6">
                <Picture title={adding ? "Noisy picture" : "The picture so far"} values={x} label={`${SIDE} by ${SIDE} pixels, ${percent(1 - keep)} noise`} />
                <Picture title={adding ? "The noise" : "Best guess"} values={frame ? frame.guess : noise} label={adding ? "The noise that was added" : "The average of the pictures that fit the noise"} />
            </div>
            <Range label={adding ? "Noise level" : "Step"} min={0} max={last} value={at} show={(v) => (adding ? percent(v / NOISING) : `${v} of ${last}`)} onChange={setAt} />
            <p className="text-xs text-foreground-muted">In this small world only four pictures exist, so the best guess can be calculated exactly. A real network learns it from millions of pictures.</p>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
