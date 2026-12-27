"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { bpeSteps } from "@/lib/widgets/maths";
import { Bar, Caption, Cell, Instruction, PlayerControls, usePlayer } from "./parts";

export default function TokenizerMerges() {
    const [text, setText] = useState("low low lower");
    const [step, setStep] = useState(0);
    const steps = bpeSteps(text);
    const { words, pairs } = steps[step];
    const next = step < steps.length - 1 ? pairs[0] : undefined;
    const tokens = words.flat().length;
    const player = usePlayer({ every: 1500, waits: true, done: !next, onStep: () => setStep((s) => Math.min(steps.length - 1, s + 1)), onRestart: () => setStep(0) });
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
            <Instruction>Merge the most frequent pair, again and again. The next pair is outlined.</Instruction>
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
                        player.pause();
                    }}
                />
            </label>
            <PlayerControls player={player}>
                <Button className="h-11 sm:h-9" variant="outline" disabled={!step} onClick={() => (player.pause(), setStep(step - 1))}>Undo</Button>
            </PlayerControls>
            <div className="flex min-h-20 flex-wrap content-start gap-x-5 gap-y-2">
                {words.map((word, i) => (
                    <span key={i} className="flex flex-wrap gap-1">
                        {word.map((token, j) => {
                            const merging = next && ((token === next.pair[0] && word[j + 1] === next.pair[1]) || (token === next.pair[1] && word[j - 1] === next.pair[0]));
                            /* A token that was just made pops in. The longer a token, the warmer. */
                            return <Cell key={`${j}-${token}`} t={token.length === 1 ? 0 : Math.min(1, 0.15 + token.length * 0.12)} className={cn("h-9 min-w-8 px-2", token.length > 1 && "animate-pop", merging && "ring-2 ring-foreground")}>{token}</Cell>;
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
