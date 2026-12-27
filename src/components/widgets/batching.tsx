"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { schedule } from "@/lib/widgets/serving";
import { heat, onHeat } from "@/lib/heat";
import { Caption, format, Instruction, percent, PlayerControls, Range, usePlayer } from "./parts";

const PLACES = 4;
const MOST = 16;
const lengthsWith = (longest: number) => [4, 4, 4, longest, 4, 4, 4, 4, longest, 4, 4, 4];
/* Both pictures share this scale, so their lengths can be compared. */
const COLUMNS = schedule(lengthsWith(MOST), PLACES, false).steps;

export default function Batching() {
    const [longest, setLongest] = useState(12);
    const [followed, setFollowed] = useState(4);
    const [time, setTime] = useState(0);
    const name = useId();
    const lengths = lengthsWith(longest);
    const runs = [
        { name: "Static batching", ...schedule(lengths, PLACES, false) },
        { name: "Continuous batching", ...schedule(lengths, PLACES, true) },
    ];
    const [fixed, flowing] = runs;
    const last = fixed.steps;
    const player = usePlayer({ every: 260, done: time >= last, onStep: () => setTime((t) => Math.min(last, t + 1)), onRestart: () => setTime(0) });
    const waits = runs.map((run) => run.jobs[followed].start);

    const caption =
        time < last && time > 0 ? `Step ${time}. ${fixed.jobs.filter((j) => j.end <= time).length} requests are done with static batching, ${flowing.jobs.filter((j) => j.end <= time).length} with continuous batching.`
            : time === 0 ? `Twelve requests wait for ${PLACES} places on the GPU. Ten need 4 tokens, two need ${longest}.`
                : longest === 4 ? "All answers have the same length, so no place is ever empty and both ways take equally long."
                    : `A static batch keeps its empty places until its longest answer is done, so it needs ${fixed.steps} steps instead of ${flowing.steps}. Request ${followed + 1} waits ${waits[0]} steps with static batching and ${waits[1]} with continuous batching.`;

    return (
        <>
            <Instruction>Serve the same queue in two ways. Make the long answers longer, or select a request to follow it.</Instruction>
            <Range label="Tokens in the two longest answers" min={4} max={MOST} value={longest} onChange={(n) => (setLongest(n), setTime(0))} />
            <PlayerControls player={player} />
            <fieldset>
                <legend className="mb-1 text-foreground-muted">The queue, with the tokens each request needs</legend>
                <div className="grid grid-cols-6 gap-1 sm:grid-cols-12">
                    {lengths.map((length, i) => (
                        <label key={i} className={cn("flex h-11 cursor-pointer flex-col items-center justify-center rounded-[var(--radius-sm)] text-xs tabular-nums leading-tight transition-colors has-checked:ring-2 has-checked:ring-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring", onHeat(length === longest ? 0.8 : -0.3))} style={{ background: heat(length === longest && longest > 4 ? 0.8 : -0.3) }}>
                            <input type="radio" name={name} checked={i === followed} onChange={() => setFollowed(i)} aria-label={`Request ${i + 1}, ${length} tokens`} className="sr-only" />
                            <span className="font-semibold">{i + 1}</span>
                            <span>{length}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
            {runs.map((run) => (
                <figure key={run.name}>
                    <figcaption className="mb-1 flex justify-between gap-2 text-foreground">
                        <span className="font-medium">{run.name}</span>
                        <span className="tabular-nums text-foreground-muted">{time >= run.steps ? `${run.steps} steps, ${percent(run.used)} used` : `step ${time}`}</span>
                    </figcaption>
                    <div role="img" aria-label={`${run.name}: ${run.steps} steps, ${percent(run.used)} of the places used. Request ${followed + 1} starts after ${run.jobs[followed].start} steps.`} className="relative h-[92px]">
                        {/* The places, drawn as empty cells for as long as the run lasts. */}
                        {Array.from({ length: PLACES }, (_, place) => (
                            <span key={place} className="absolute h-5 rounded-[3px] bg-foreground/10" style={{ top: place * 24, width: `${(run.steps / COLUMNS) * 100}%` }} />
                        ))}
                        {run.jobs.map(({ request, place, start, end }) => {
                            const t = lengths[request] > 4 ? 0.8 : -0.3;
                            const now = Math.max(0, Math.min(end, time) - start);
                            return (
                                <span
                                    key={request}
                                    className={cn("absolute h-5 overflow-hidden rounded-[3px] transition-[width] duration-200 ease-linear", request === followed && now > 0 && "z-10 outline-2 outline-foreground")}
                                    style={{ top: place * 24, left: `${(start / COLUMNS) * 100}%`, width: `calc(${(now / COLUMNS) * 100}% - ${now ? 2 : 0}px)`, background: heat(t) }}
                                >
                                    <span className={cn("block pl-1 text-xs font-medium leading-5", onHeat(t))}>{request + 1}</span>
                                </span>
                            );
                        })}
                    </div>
                </figure>
            ))}
            <p className="text-xs text-foreground-muted">Each row is a place on the GPU, and time runs to the right. {format(lengths.reduce((a, b) => a + b, 0))} tokens are written in both cases.</p>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
