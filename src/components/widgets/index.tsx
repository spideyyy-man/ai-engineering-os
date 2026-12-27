"use client";

import { useId, useState } from "react";
import dynamic from "next/dynamic";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WIDGETS, type WidgetName } from "@/lib/widgets/names";

/** Holds the place of a widget that is still loading, so the text below does not jump. Heights in pixels: phone, then wider. */
function Reserve({ height: [phone, wide] }: { height: [number, number] }) {
    return (
        <div style={{ "--phone": `${phone}px`, "--wide": `${wide}px` } as React.CSSProperties} className="h-(--phone) sm:h-(--wide)">
            <p className="sr-only">Loading</p>
        </div>
    );
}

const BODIES: Record<WidgetName, React.ComponentType> = {
    broadcasting: dynamic(() => import("./broadcasting"), { loading: () => <Reserve height={[1010, 586]} /> }),
    "array-indexing": dynamic(() => import("./array-indexing"), { loading: () => <Reserve height={[840, 440]} /> }),
    "array-axis": dynamic(() => import("./array-axis"), { loading: () => <Reserve height={[665, 500]} /> }),
    "array-reshape": dynamic(() => import("./array-reshape"), { loading: () => <Reserve height={[810, 485]} /> }),
    "gradient-descent": dynamic(() => import("./gradient-descent"), { loading: () => <Reserve height={[544, 569]} /> }),
    "softmax-temperature": dynamic(() => import("./softmax-temperature"), { loading: () => <Reserve height={[401, 301]} /> }),
    "self-attention": dynamic(() => import("./self-attention"), { loading: () => <Reserve height={[809, 701]} /> }),
    "tokenizer-merges": dynamic(() => import("./tokenizer-merges"), { loading: () => <Reserve height={[553, 465]} /> }),
    "cosine-similarity": dynamic(() => import("./cosine-similarity"), { loading: () => <Reserve height={[646, 379]} /> }),
    "lora-parameters": dynamic(() => import("./lora-parameters"), { loading: () => <Reserve height={[613, 493]} /> }),
    "kv-cache-memory": dynamic(() => import("./kv-cache-memory"), { loading: () => <Reserve height={[701, 521]} /> }),
    "chunking-overlap": dynamic(() => import("./chunking-overlap"), { loading: () => <Reserve height={[603, 363]} /> }),
    quantisation: dynamic(() => import("./quantisation"), { loading: () => <Reserve height={[578, 581]} /> }),
    "judge-agreement": dynamic(() => import("./judge-agreement"), { loading: () => <Reserve height={[639, 552]} /> }),
    "matrix-multiply": dynamic(() => import("./matrix-multiply"), { loading: () => <Reserve height={[765, 517]} /> }),
    "neural-network": dynamic(() => import("./neural-network"), { loading: () => <Reserve height={[928, 509]} /> }),
    backpropagation: dynamic(() => import("./backpropagation"), { loading: () => <Reserve height={[580, 643]} /> }),
    overfitting: dynamic(() => import("./overfitting"), { loading: () => <Reserve height={[838, 430]} /> }),
    "next-token": dynamic(() => import("./next-token"), { loading: () => <Reserve height={[773, 625]} /> }),
    "rag-pipeline": dynamic(() => import("./rag-pipeline"), { loading: () => <Reserve height={[1189, 681]} /> }),
    "agent-loop": dynamic(() => import("./agent-loop"), { loading: () => <Reserve height={[736, 617]} /> }),
    diffusion: dynamic(() => import("./diffusion"), { loading: () => <Reserve height={[709, 634]} /> }),
    batching: dynamic(() => import("./batching"), { loading: () => <Reserve height={[729, 593]} /> }),
};

/** An interactive explanation inside a lesson. Its code loads only on pages that use it. */
export function Widget({ name }: { name: WidgetName }) {
    const [round, setRound] = useState(0);
    const title = useId();
    const Body = BODIES[name];
    return (
        <section aria-labelledby={title} className="space-y-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 text-sm sm:p-5">
            <div className="flex items-center justify-between gap-3">
                <p id={title} className="font-display text-lg font-semibold leading-tight text-foreground">{WIDGETS[name]}</p>
                <Button variant="ghost" size="sm" className="-mr-2 h-11 shrink-0 sm:h-8" onClick={() => setRound(round + 1)}>
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                </Button>
            </div>
            {/* A new key starts the widget again with its first values. */}
            <Body key={round} />
        </section>
    );
}
