"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { HEAD_SIZE, memory, type MemorySettings } from "@/lib/widgets/maths";
import { Caption, Choice, Controls, format, Instruction, Range } from "./parts";

const GPU = 24;
const START: MemorySettings = { parameters: 8, weightBits: 16, layers: 32, kvHeads: 8, tokens: 8000, conversations: 7 };
const gb = (value: number) => `${format(value, value < 10 ? 2 : 1)} GB`;

export default function KvCacheMemory() {
    const [settings, setSettings] = useState(START);
    const set = (key: keyof MemorySettings) => (value: number) => setSettings({ ...settings, [key]: value });
    const { conversations, tokens } = settings;
    const { weights, cache, total, perConversation } = memory(settings);
    const room = Math.floor((GPU - weights) / perConversation + 1e-9);

    const caption =
        weights > GPU ? `The weights alone need ${gb(weights)}, more than the ${GPU} GB of this GPU. Store them with fewer bits, or use a smaller model.`
            : room < conversations ? `${gb(total)} does not fit in ${GPU} GB. After the weights there is room for ${room} ${room === 1 ? "conversation" : "conversations"} of ${format(tokens)} tokens.`
                : room === conversations ? `It fits, with ${gb(GPU - total)} left. One more conversation would need ${gb(perConversation)}, so this is the limit.`
                    : `It fits. Each conversation takes ${gb(perConversation)}, so there is room for ${format(room)} of them. The weights stay the same however many people use the model.`;

    return (
        <>
            <Instruction>Fill a GPU with {GPU} GB. Try one more conversation first.</Instruction>
            <Controls className="grid-cols-2">
                <Range label="Conversations" min={1} max={40} value={conversations} onChange={set("conversations")} />
                <Range label="Tokens each" values={[1000, 2000, 4000, 8000, 16000, 32000, 64000, 128000]} value={tokens} onChange={set("tokens")} />
                <Range label="Parameters" values={[1, 3, 8, 14, 32, 70]} value={settings.parameters} show={(v) => `${v} billion`} onChange={set("parameters")} />
                <Range label="Layers" values={[16, 24, 32, 40, 64, 80]} value={settings.layers} onChange={set("layers")} />
                <div className="col-span-2 sm:col-span-1"><Choice label="Bits per weight" value={settings.weightBits} options={[16, 8, 4].map((v) => ({ value: v, label: String(v) }))} onChange={set("weightBits")} /></div>
                <div className="col-span-2 sm:col-span-1"><Choice label="Key-value heads" value={settings.kvHeads} options={[1, 4, 8, 16, 32].map((v) => ({ value: v, label: String(v) }))} onChange={set("kvHeads")} /></div>
            </Controls>
            <div className="pt-1">
                <p className="mb-1 text-foreground-muted">The GPU. Each cell is 1 GB.</p>
                <div aria-hidden className="grid grid-cols-12 gap-1">
                    {Array.from({ length: GPU }, (_, i) => {
                        const [grey, full] = [weights, total].map((end) => `${Math.max(0, Math.min(1, end - i)) * 100}%`);
                        return <span key={i} className="h-7 rounded-[var(--radius-xs)] bg-foreground/10 [background-image:linear-gradient(to_right,hsl(var(--foreground-subtle))_var(--grey),hsl(var(--stage))_var(--grey)_var(--full),transparent_var(--full))]" style={{ "--grey": grey, "--full": full } as React.CSSProperties} />;
                    })}
                </div>
                {/* What does not fit. Always the same height, so the text below stays in place. */}
                <div aria-hidden className="mt-1 grid h-4 grid-cols-12 gap-1">
                    {Array.from({ length: Math.min(12, Math.ceil(total - GPU - 1e-9)) }, (_, i) => <span key={i} className="h-4 animate-pop rounded-[var(--radius-xs)] bg-destructive" style={{ "--i": i } as React.CSSProperties} />)}
                </div>
                <p className="h-5 text-xs text-destructive">{total > GPU && `${gb(total - GPU)} too much`}</p>
                <dl className="mt-2 grid grid-cols-3 gap-3 tabular-nums">
                    {([["Weights", weights, "bg-foreground-subtle"], ["KV cache", cache, "bg-stage"], ["Together", total, ""]] as const).map(([name, value, colour]) => (
                        <div key={name}>
                            <dt className="flex items-center gap-1.5 text-foreground-muted">{colour && <span aria-hidden className={cn("h-2.5 w-2.5 rounded-[2px]", colour)} />}{name}</dt>
                            <dd className="font-medium text-foreground">{gb(value)}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <p className="text-xs text-foreground-muted">With a head size of {HEAD_SIZE}, and 2 bytes for each number in the cache. A real server needs some memory for itself too.</p>
            <Caption>{caption}</Caption>
        </>
    );
}
