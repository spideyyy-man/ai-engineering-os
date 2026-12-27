"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { END, NEXT_WORDS, pick } from "@/lib/widgets/generating";
import { random } from "@/lib/widgets/learning";
import { sampling } from "@/lib/widgets/maths";
import { Caption, Cell, format, Instruction, percent, PlayerControls, Range, usePlayer } from "./parts";

const LIMIT = 14;

export default function NextToken() {
    const [temperature, setTemperature] = useState(1);
    const [seed, setSeed] = useState(1);
    const [words, setWords] = useState(["the"]);
    /* Each word takes two steps: draw a number, then add the word it lands on. */
    const [drawn, setDrawn] = useState(false);
    const [finished, setFinished] = useState<string[]>([]);

    const last = words[words.length - 1];
    const ended = last === END;
    const done = ended || words.length === LIMIT;
    const options = NEXT_WORDS.get(ended ? words[words.length - 2] : last)!;
    const shares = sampling(options.map((o) => o.probability), temperature, 1);
    const at = random(seed * 100 + words.length)();
    const chosen = pick(shares, at);

    const restart = () => {
        setSeed(seed + 1);
        setWords(["the"]);
        setDrawn(false);
    };
    const player = usePlayer({
        every: 850,
        done,
        onRestart: restart,
        onStep: () => {
            if (!drawn) return setDrawn(true);
            const next = [...words, options[chosen].word];
            setDrawn(false);
            setWords(next);
            if (next.length === LIMIT || next[next.length - 1] === END) setFinished([next.join(" "), ...finished].slice(0, 3));
        },
    });

    const caption =
        ended ? `The model picked its end token, so the text is complete after ${words.length - 1} words.`
            : done ? `The text stops at the limit of ${LIMIT} words.${temperature === 0 ? " At temperature 0 it walks in a circle, because the most likely word is always the same." : ""}`
                : !drawn ? `After “${last}”, the model gives every word it knows a probability. ${options.length === 1 ? "Here only one word has a chance." : "Words that never followed it get 0."}`
                    : temperature === 0 ? `Temperature 0 draws nothing. It takes the largest part, “${options[chosen].word}”.`
                        : `The random number is ${format(at)}, and that lands on “${options[chosen].word}”. It joins the text, and the model runs again.`;

    return (
        <>
            <Instruction>Let the model write, one word at a time. Then try temperature 0.</Instruction>
            <Range label="Temperature" min={0} max={2} step={0.1} value={temperature} onChange={(t) => (setTemperature(t), restart())} />
            <PlayerControls player={player}>
                <Button className="h-11 px-3 sm:h-9 sm:px-4" variant="outline" onClick={restart}>New text</Button>
            </PlayerControls>
            <p className="flex min-h-[7.25rem] flex-wrap content-start gap-1 sm:min-h-[4.75rem]">
                {words.map((word, i) => (
                    <Cell key={`${seed}-${i}`} t={word === END ? -0.5 : i === words.length - 1 && !drawn ? 0.55 : 0} className="animate-pop h-9 px-2.5 text-sm">{word}</Cell>
                ))}
                {drawn && <span className="flex h-9 min-w-12 items-center justify-center rounded-[var(--radius-xs)] border-2 border-dashed border-foreground-subtle px-2.5 font-mono text-foreground">{options[chosen].word}</span>}
            </p>
            <div className={cn("transition-opacity", done && "opacity-60")}>
                <p className="mb-6 text-foreground-muted">What can follow “{ended ? words[words.length - 2] : last}”</p>
                <div className="relative">
                    {/* The random number, on the scale from 0 to 1. */}
                    {drawn && temperature > 0 && (
                        <div key={words.length} aria-hidden className="absolute -top-5 z-10 h-6 w-0.5 animate-pop bg-foreground" style={{ left: `calc(${at * 100}% - 1px)` }}>
                            <span className="absolute -top-0.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-foreground" />
                        </div>
                    )}
                    <div aria-hidden className="flex h-12 gap-0.5 overflow-hidden">
                        {options.map(({ word }, i) => (
                            <div key={word} className="min-w-0 basis-0 transition-[flex-grow] duration-300" style={{ flexGrow: +shares[i].toFixed(4) }}>
                                <Cell t={drawn ? (i === chosen ? 1 : 0) : shares[i]} className="h-12 overflow-hidden text-xs">{shares[i] > 0.13 && word}</Cell>
                            </div>
                        ))}
                    </div>
                    <div aria-hidden className="mt-1 flex justify-between text-xs text-foreground-muted"><span>0</span><span>1</span></div>
                </div>
                <ul className="mt-1 flex min-h-14 flex-wrap content-start gap-x-4 gap-y-1 tabular-nums text-foreground">
                    {options.map(({ word }, i) => (
                        <li key={word} className={cn(drawn && i === chosen && "font-semibold", !shares[i] && "text-foreground-muted line-through")}>{word} {percent(shares[i])}</li>
                    ))}
                </ul>
            </div>
            <div className="min-h-[5.5rem]">
                <p className="text-foreground-muted">Finished texts</p>
                <ol className="mt-1 space-y-1 font-mono text-xs text-foreground">
                    {finished.map((text, i) => <li key={`${finished.length}-${i}`} className="truncate">{text}</li>)}
                </ol>
            </div>
            <p className="text-xs text-foreground-muted">This tiny model counted which word follows which in 13 sentences. A language model looks at the whole text, not only at the last word.</p>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
