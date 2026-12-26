"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { sampling } from "@/lib/widgets/maths";
import { Bar, Caption, Controls, format, Instruction, percent, Range } from "./parts";

const WORDS = ["blue", "clear", "grey", "falling"];
const PROBS = [0.5, 0.3, 0.15, 0.05];

export default function SoftmaxTemperature() {
    const [temperature, setTemperature] = useState(1);
    const [topP, setTopP] = useState(0.8);
    const result = sampling(PROBS, temperature, topP);
    const cut = WORDS.filter((_, i) => !result[i]);
    const kept = WORDS.length - cut.length;

    const shape =
        temperature === 0 ? "At temperature 0 the model always takes the most likely word."
            : temperature < 1 ? `A temperature of ${format(temperature)} sharpens the choice.`
                : temperature > 1 ? `A temperature of ${format(temperature)} flattens the choice, so unlikely words get a better chance.`
                    : "A temperature of 1 leaves the model's probabilities as they are.";
    const tail =
        temperature === 0 ? ""
            : cut.length ? ` Top-p then cuts ${new Intl.ListFormat("en-GB").format(cut.map((w) => `“${w}”`))} and shares out what is left${kept === 1 ? ", so only one word is possible" : ""}.`
                : " Top-p cuts nothing here.";

    return (
        <>
            <Instruction>The sky is … Change the settings and see which word can come next.</Instruction>
            <Controls className="grid-cols-2">
                <Range label="Temperature" min={0} max={2} step={0.1} value={temperature} onChange={setTemperature} />
                <Range label="Top-p" min={0.1} max={1} step={0.05} value={topP} onChange={setTopP} />
            </Controls>
            <div className="space-y-2">
                {WORDS.map((word, i) => (
                    <div key={word} className={cn("flex items-center gap-3", result[i] ? "text-foreground" : "text-foreground-muted")}>
                        <span className={cn("w-14 shrink-0", !result[i] && "line-through")}>{word}</span>
                        <Bar share={result[i]} ghost={PROBS[i]} />
                        <span className="w-14 shrink-0 text-right tabular-nums">{result[i] ? percent(result[i], 1) : "cut"}</span>
                    </div>
                ))}
                <p className="text-xs text-foreground-muted">The dark line is the model&apos;s own probability: 50%, 30%, 15% and 5%.</p>
            </div>
            <Caption>{shape + tail}</Caption>
        </>
    );
}
