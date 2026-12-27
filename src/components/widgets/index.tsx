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
    broadcasting: dynamic(() => import("./broadcasting"), { loading: () => <Reserve height={[690, 470]} /> }),
    "gradient-descent": dynamic(() => import("./gradient-descent"), { loading: () => <Reserve height={[550, 510]} /> }),
    "softmax-temperature": dynamic(() => import("./softmax-temperature"), { loading: () => <Reserve height={[400, 290]} /> }),
    "self-attention": dynamic(() => import("./self-attention"), { loading: () => <Reserve height={[790, 655]} /> }),
    "tokenizer-merges": dynamic(() => import("./tokenizer-merges"), { loading: () => <Reserve height={[490, 430]} /> }),
    "cosine-similarity": dynamic(() => import("./cosine-similarity"), { loading: () => <Reserve height={[595, 360]} /> }),
    "lora-parameters": dynamic(() => import("./lora-parameters"), { loading: () => <Reserve height={[580, 430]} /> }),
    "kv-cache-memory": dynamic(() => import("./kv-cache-memory"), { loading: () => <Reserve height={[600, 420]} /> }),
    "chunking-overlap": dynamic(() => import("./chunking-overlap"), { loading: () => <Reserve height={[565, 320]} /> }),
    quantisation: dynamic(() => import("./quantisation"), { loading: () => <Reserve height={[625, 500]} /> }),
    "judge-agreement": dynamic(() => import("./judge-agreement"), { loading: () => <Reserve height={[580, 420]} /> }),
    "matrix-multiply": dynamic(() => import("./matrix-multiply"), { loading: () => <Reserve height={[700, 600]} /> }),
    "neural-network": dynamic(() => import("./neural-network"), { loading: () => <Reserve height={[700, 600]} /> }),
    backpropagation: dynamic(() => import("./backpropagation"), { loading: () => <Reserve height={[700, 600]} /> }),
    overfitting: dynamic(() => import("./overfitting"), { loading: () => <Reserve height={[700, 600]} /> }),
    "next-token": dynamic(() => import("./next-token"), { loading: () => <Reserve height={[700, 600]} /> }),
    "rag-pipeline": dynamic(() => import("./rag-pipeline"), { loading: () => <Reserve height={[700, 600]} /> }),
    "agent-loop": dynamic(() => import("./agent-loop"), { loading: () => <Reserve height={[700, 600]} /> }),
    diffusion: dynamic(() => import("./diffusion"), { loading: () => <Reserve height={[700, 600]} /> }),
    batching: dynamic(() => import("./batching"), { loading: () => <Reserve height={[700, 600]} /> }),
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
