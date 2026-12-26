"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { bpeSteps } from "@/lib/widgets/maths";
import { Bar, Caption, Instruction } from "./parts";

export default function TokenizerMerges() {
    const [text, setText] = useState("low low lower");
    const [step, setStep] = useState(0);
    const steps = bpeSteps(text);
    const { words, pairs } = steps[step];
    const next = step < steps.length - 1 ? pairs[0] : undefined;
    const tokens = words.flat().length;
    const count = `The text is now ${tokens} ${tokens === 1 ? "token" : "tokens"}.`;

    let caption: string;
    if (!words.length) caption = "Type a few words to start.";
    else if (!next && !step) caption = "No two letters stand together twice, so there is nothing to merge. Repeat a word.";
    else if (!next) caption = `${count} No pair appears twice any more, so training stops after ${step} ${step === 1 ? "merge" : "merges"}.`;
    else {
        const tie = pairs[1]?.count === next.count;
        const why = `“${next.pair[0]}” and “${next.pair[1]}” stand together ${next.count} times, ${tie ? "as often as any other pair, and they come first" : "more than any other pair"}, so they merge next.`;
        caption = `${step ? count : "Every letter starts as its own token."} ${why}`;
    }

    return (
        <>
            <Instruction>Merge the most frequent pair, again and again.</Instruction>
            <label className="block text-foreground-muted">
                Training text
                <Input
                    value={text}
                    maxLength={80}
                    spellCheck={false}
                    autoCapitalize="off"
                    className="mt-1 h-11 text-base sm:h-9 sm:text-sm"
                    onChange={(e) => {
                        setText(e.target.value);
                        setStep(0);
                    }}
                />
            </label>
            <div className="flex flex-wrap gap-2">
                <Button className="h-11 sm:h-9" disabled={!next} onClick={() => setStep(step + 1)}>{next ? `Merge “${next.pair[0]}” + “${next.pair[1]}”` : "Nothing to merge"}</Button>
                <Button className="h-11 sm:h-9" variant="outline" disabled={!step} onClick={() => setStep(step - 1)}>Undo</Button>
            </div>
            <div className="flex min-h-16 flex-wrap content-start gap-x-4 gap-y-1.5 font-mono">
                {words.map((word, i) => (
                    <span key={i} className="flex flex-wrap gap-0.5">
                        {word.map((token, j) => {
                            const merging = next && ((token === next.pair[0] && word[j + 1] === next.pair[1]) || (token === next.pair[1] && word[j - 1] === next.pair[0]));
                            return <span key={j} className={cn("rounded-[3px] px-1.5 py-0.5 text-foreground", merging ? "bg-accent/25" : "bg-foreground/10")}>{token}</span>;
                        })}
                    </span>
                ))}
            </div>
            <div className="min-h-36 space-y-1.5">
                <p className="text-foreground-muted">{pairs.length ? "Pairs that stand together most often" : "No pairs left"}</p>
                {pairs.slice(0, 4).map(({ pair, count }) => (
                    <div key={pair.join(" ")} className="flex items-center gap-3 text-foreground">
                        <span className="w-24 shrink-0 truncate font-mono">{pair[0]} {pair[1]}</span>
                        <Bar share={count / steps[0].pairs[0].count} muted={pair !== next?.pair} />
                        <span className="w-6 text-right tabular-nums">{count}</span>
                    </div>
                ))}
            </div>
            <Caption>{caption}</Caption>
        </>
    );
}
