"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { chunkRanges } from "@/lib/widgets/maths";
import { Caption, Controls, Instruction, Range } from "./parts";

const BEFORE = "Orders ship within two days. You can track a parcel from your account page.".split(" ");
const KEY = "Refunds are paid to the original card within ten working days of the return.".split(" ");
const AFTER = "Gift cards cannot be refunded or exchanged for cash. Contact support if a parcel arrives damaged.".split(" ");
const WORDS = [...BEFORE, ...KEY, ...AFTER];
const [FROM, TO] = [BEFORE.length, BEFORE.length + KEY.length];

export default function ChunkingOverlap() {
    const [size, setSize] = useState(20);
    const [wanted, setOverlap] = useState(0);
    const [picked, setPicked] = useState(0);
    const most = Math.min(10, Math.floor(size / 2));
    const overlap = Math.min(wanted, most);
    const chunks = chunkRanges(WORDS.length, size, overlap);
    const chosen = Math.min(picked, chunks.length - 1);
    const [start, end] = chunks[chosen];
    const whole = chunks.findIndex(([s, e]) => s <= FROM && e >= TO);
    const stored = chunks.reduce((sum, [s, e]) => sum + e - s, 0);

    const caption =
        whole >= 0 ? `Chunk ${whole + 1} holds the whole sentence about refunds, so a search can find the full answer. ${stored > WORDS.length ? `The overlap means you store ${stored} words instead of ${WORDS.length}.` : ""}`.trim()
            : size < KEY.length ? `The sentence about refunds has ${KEY.length} words. A chunk of ${size} can never hold all of it.`
                : `The sentence about refunds is cut: no chunk holds all of it. ${overlap ? "Try more overlap." : "Try some overlap."}`;

    return (
        <>
            <Instruction>Keep the underlined sentence whole. Select a chunk to see its words.</Instruction>
            <Controls>
                <Range label="Words in a chunk" min={8} max={30} value={size} onChange={setSize} />
                <Range label="Words of overlap" min={0} max={most} value={overlap} onChange={setOverlap} />
            </Controls>
            {/* Neighbours sit in two rows, so the overlap is visible. */}
            <div className="relative h-[94px]">
                <div aria-hidden className="absolute inset-y-0 border-x border-foreground-subtle bg-foreground/5" style={{ left: `${(FROM / WORDS.length) * 100}%`, width: `${(KEY.length / WORDS.length) * 100}%` }} />
                {chunks.map(([s, e], i) => (
                    <button
                        key={i}
                        type="button"
                        aria-pressed={i === chosen}
                        aria-label={`Chunk ${i + 1}, words ${s + 1} to ${e}`}
                        onClick={() => setPicked(i)}
                        className={cn(
                            "absolute h-11 cursor-pointer rounded-[var(--radius-xs)] border text-xs font-medium text-foreground transition-[left,width,background-color] duration-300 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            i === chosen ? "z-[1] border-2 border-foreground bg-stage/50 font-semibold" : "border-stage/60 bg-stage/20 hover:bg-stage/35"
                        )}
                        style={{ left: `${(s / WORDS.length) * 100}%`, width: `calc(${((e - s) / WORDS.length) * 100}% - 2px)`, top: i % 2 ? 48 : 2 }}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>
            <p className="leading-7 text-foreground-muted">
                {WORDS.map((word, i) => {
                    const inside = i >= start && i < end;
                    return (
                        <span key={i} className={cn("py-0.5 transition-colors duration-300", inside && "bg-stage/25 text-foreground", i >= FROM && i < TO && "underline decoration-foreground decoration-1 underline-offset-4")}>
                            {word}{i < WORDS.length - 1 && " "}
                        </span>
                    );
                })}
            </p>
            <Caption>{caption}</Caption>
        </>
    );
}
