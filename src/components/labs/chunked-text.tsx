"use client";

import { useEffect, useRef } from "react";
import type { Chunk } from "@/lib/labs/rag";
import { cn } from "@/lib/utils";

/** The document with its chunks marked: retrieved ones in the accent colour, repeated words underlined. */
export function ChunkedText({ text, chunks, retrieved }: { text: string; chunks: Chunk[]; retrieved: Chunk[] }) {
    const found = new Set(retrieved.map((c) => c.index));
    const cuts = [...new Set([0, text.length, ...chunks.flatMap((c) => [c.start, c.end])])].sort((a, b) => a - b);

    const box = useRef<HTMLDivElement>(null);
    const first = Math.min(...found);

    /* Bring the first retrieved chunk into view inside the box, without moving the page. */
    useEffect(() => {
        const mark = box.current?.querySelector<HTMLElement>("[data-found]");
        if (box.current && mark) box.current.scrollTop = mark.offsetTop - 48;
    }, [first, text, chunks]);

    return (
        <div ref={box} tabIndex={0} role="region" aria-label="Document with chunks marked" className="relative max-h-96 overflow-y-auto whitespace-pre-wrap rounded-[var(--radius-md)] border border-border bg-surface p-4 text-base leading-loose text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {cuts.slice(0, -1).map((from, i) => {
                const to = cuts[i + 1];
                const inside = chunks.filter((c) => c.start <= from && c.end >= to);
                const starting = inside.find((c) => c.start === from);
                if (!inside.length) return <span key={from}>{text.slice(from, to)}</span>;
                const isFound = inside.some((c) => found.has(c.index));
                return (
                    <span key={from}>
                        {starting && <span className="mr-1 select-none text-xs tabular-nums text-foreground-muted">{starting.index + 1}</span>}
                        <span
                            data-found={isFound || undefined}
                            className={cn(
                                "box-decoration-clone py-0.5",
                                isFound ? "bg-accent/20" : inside[0].index % 2 === 0 && "bg-foreground/5",
                                inside.length > 1 && "underline decoration-foreground-subtle decoration-dotted underline-offset-4"
                            )}
                        >
                            {text.slice(from, to)}
                        </span>
                    </span>
                );
            })}
        </div>
    );
}
