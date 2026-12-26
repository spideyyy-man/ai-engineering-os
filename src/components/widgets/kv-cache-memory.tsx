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
    const end = Math.max(GPU * 1.15, total);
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
                <Range label="Conversations at once" min={1} max={40} value={conversations} onChange={set("conversations")} />
                <Range label="Tokens in each" values={[1000, 2000, 4000, 8000, 16000, 32000, 64000, 128000]} value={tokens} onChange={set("tokens")} />
                <Range label="Parameters" values={[1, 3, 8, 14, 32, 70]} value={settings.parameters} show={(v) => `${v} billion`} onChange={set("parameters")} />
                <Range label="Layers" values={[16, 24, 32, 40, 64, 80]} value={settings.layers} onChange={set("layers")} />
                <Choice label="Bits per weight" value={settings.weightBits} options={[16, 8, 4].map((v) => ({ value: v, label: String(v) }))} onChange={set("weightBits")} />
                <Choice label="Key-value heads" value={settings.kvHeads} options={[1, 4, 8, 16, 32].map((v) => ({ value: v, label: String(v) }))} onChange={set("kvHeads")} />
            </Controls>
            <div className="pt-1">
                <div aria-hidden className="relative h-6">
                    <div className="flex h-full gap-0.5">
                        <div className="h-full bg-foreground-subtle" style={{ width: `${(weights / end) * 100}%` }} />
                        <div className={cn("h-full rounded-r", total > GPU ? "bg-destructive" : "bg-accent")} style={{ width: `${(cache / end) * 100}%` }} />
                    </div>
                    <div className="absolute -inset-y-1.5 w-0.5 bg-foreground" style={{ left: `${(GPU / end) * 100}%` }} />
                </div>
                <div aria-hidden className="relative mt-2 h-4 text-xs text-foreground">
                    <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `clamp(1.5rem, ${(GPU / end) * 100}%, calc(100% - 1.5rem))` }}>{GPU} GB</span>
                </div>
                <dl className="mt-2 grid grid-cols-3 gap-3 tabular-nums">
                    {([["Weights", weights, "bg-foreground-subtle"], ["KV cache", cache, total > GPU ? "bg-destructive" : "bg-accent"], ["Together", total, ""]] as const).map(([name, value, colour]) => (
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
