"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { runAgent, type DateTool } from "@/lib/widgets/serving";
import { Caption, Choice, Controls, format, Instruction, PlayerControls, Range, usePlayer } from "./parts";

/* The three stations of the loop, and where they stand in the picture. */
const STATIONS = [["Model", 52], ["Tool", 160], ["Result", 268]] as const;

export default function AgentLoop() {
    const [date, setDate] = useState<DateTool>("works");
    const [limit, setLimit] = useState(6);
    const [at, setAt] = useState(0);
    const { steps, answered } = runAgent(date, limit);
    /* Three moves for each call, and one for the answer. */
    const last = answered ? 3 * (steps.length - 1) + 1 : 3 * steps.length;
    const done = at === last;
    const player = usePlayer({ every: 900, done, onStep: () => setAt((a) => Math.min(last, a + 1)), onRestart: () => setAt(0) });
    const call = Math.max(0, Math.ceil(at / 3) - 1);
    const station = at ? (at - 1) % 3 : -1;
    const step = steps[call];
    const shown = at ? steps.slice(0, call + 1) : [];
    const sent = shown.reduce((sum, s) => sum + s.tokens, 0);

    const caption =
        !at ? "The user asks: “Is order 104512 late?” No single tool can answer that."
            : done && answered ? `The model answered without asking for a tool, so the loop ends. ${steps.length} calls sent ${format(sent)} input tokens, because each one repeats everything before it.${date === "clear" ? " The clear error message told the model what to do instead." : ""}`
                : done ? `The step limit stopped the run after ${steps.length} calls and ${format(sent)} tokens, without an answer.${date === "silent" ? " The empty result gave the model no reason to try something else." : ""}`
                    : station === 0 ? `Call ${call + 1}: the model reads all ${format(step.tokens)} tokens so far and picks the next action.`
                        : station === 1 ? `Your code runs ${step.call}. The model only asked for it.`
                            : step.failed ? `${step.result === "[ ]" ? "The result is empty" : "The result is an error message"}. The model will read it in the next call.`
                                : "The result joins the history, and the loop goes round again.";

    return (
        <>
            <Instruction>Watch the loop answer a question. Then break the date tool, and choose what it says.</Instruction>
            <Controls>
                <Choice
                    label="The tool get_date"
                    value={date}
                    options={[{ value: "works", label: "Works" }, { value: "silent", label: "Empty result" }, { value: "clear", label: "Clear error" }]}
                    onChange={(d) => (setDate(d), setAt(0))}
                />
                <Range label="Step limit" min={2} max={6} value={limit} onChange={(l) => (setLimit(l), setAt(0))} />
            </Controls>
            <PlayerControls player={player} />
            <svg viewBox="0 0 320 96" className="w-full max-w-lg" role="img" aria-label={station < 0 ? "The loop: the model decides, the tool runs, the result goes back to the model" : `Now: ${STATIONS[station][0].toLowerCase()}`}>
                <path d="M96 24H116M204 24H224M268 46V70Q268 80 258 80H62Q52 80 52 70V50" fill="none" strokeWidth="2.5" className="stroke-border-hover" />
                <path d="M112 19L118 24L112 29M220 19L226 24L220 29M47 55L52 49L57 55" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-foreground-subtle" />
                {STATIONS.map(([name, x], i) => (
                    <g key={name}>
                        <rect x={x - 44} y="4" width="88" height="40" rx="8" strokeWidth="2.5" className={cn("transition-[fill,stroke] duration-300", i !== station ? "fill-foreground/5 stroke-transparent" : i === 2 && step.failed ? "fill-destructive/20 stroke-destructive" : "fill-stage/25 stroke-stage")} />
                        <text x={x} y="28" textAnchor="middle" className="fill-foreground text-[13px] font-medium">{name}</text>
                    </g>
                ))}
                <text x="160" y="72" textAnchor="middle" className="fill-foreground-muted text-[12px]">{answered && done ? "no tool call: stop" : done ? "limit reached: stop" : "until the model asks for no tool"}</text>
            </svg>
            <div>
                <p className="mb-2 flex justify-between text-foreground-muted"><span>Each call, with its input tokens</span><span className="tabular-nums">{format(sent)} in total</span></p>
                <ol className="space-y-2.5" style={{ minHeight: steps.length * 50 + (date === "clear" ? 20 : 0) }}>
                    {shown.map((s, i) => (
                        <li key={`${date}-${limit}-${i}`} className="animate-rise">
                            <div className="flex items-center gap-2">
                                {/* One cell stands for 200 tokens. The last one of each row is new. */}
                                <span aria-hidden className="flex gap-0.5">
                                    {Array.from({ length: s.tokens / 200 }, (_, c) => <span key={c} className={cn("h-4 w-4 rounded-[3px]", c >= 5 && c === s.tokens / 200 - 1 ? "bg-stage" : "bg-foreground-subtle/50")} />)}
                                </span>
                                <span className="tabular-nums text-foreground-muted">{format(s.tokens)}</span>
                            </div>
                            <p className="mt-0.5 text-foreground">
                                {s.call ? <span className="hidden sm:inline">{s.thought} </span> : <b className="font-semibold">“{s.thought}”</b>}
                                {s.call && (i < call || station > 0) && <span className="font-mono text-xs">{s.call}</span>}
                                {s.call && (i < call || station > 1) && <span className={cn("font-mono text-xs", s.failed ? "text-destructive" : "text-foreground-muted")}> → {s.result}</span>}
                            </p>
                        </li>
                    ))}
                </ol>
            </div>
            <p className="text-xs text-foreground-muted">The model here is a few lines of code that decide from the results so far. The numbers follow the lesson: 1,000 tokens to start with, and 200 more for each step.</p>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
