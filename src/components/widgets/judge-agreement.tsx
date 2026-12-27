"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { judge } from "@/lib/widgets/maths";
import { Bar, Caption, Cell, Controls, Instruction, percent, Range } from "./parts";

const PASSES = 80;
const FAILS = 20;

export default function JudgeAgreement() {
    const [passed, setPassed] = useState(PASSES);
    const [failed, setFailed] = useState(0);
    const { agreement, onPasses, onFails } = judge(PASSES, FAILS, passed, failed);

    const caption =
        !failed ? `The judge agrees with you on ${percent(agreement)} of the traces and still finds none of the ${FAILS} failures. The overall number hides this.`
            : onFails < 0.7 ? `The judge misses ${FAILS - failed} of the ${FAILS} failures. The overall agreement of ${percent(agreement)} does not show that.`
                : onPasses < 0.7 ? `The judge finds most failures, but it also rejects ${PASSES - passed} good answers.`
                    : `Pass accuracy is ${percent(onPasses)} and fail accuracy ${percent(onFails)}. ${onPasses === 1 && onFails === 1 ? "It agrees with every label." : "Now you know which mistakes it makes."}`;

    return (
        <>
            <Instruction>You labelled {PASSES} passes and {FAILS} fails. Each cell is one of them. Decide how the judge votes.</Instruction>
            <Controls>
                <Range label="Your passes that it passes" min={0} max={PASSES} value={passed} show={(v) => `${v} of ${PASSES}`} onChange={setPassed} />
                <Range label="Your fails that it fails" min={0} max={FAILS} value={failed} show={(v) => `${v} of ${FAILS}`} onChange={setFailed} />
            </Controls>
            <div className="flex flex-wrap gap-2">
                <Button className="h-11 sm:h-9" variant="outline" onClick={() => (setPassed(PASSES), setFailed(0))}>Passes everything</Button>
                <Button className="h-11 sm:h-9" variant="outline" onClick={() => (setPassed(72), setFailed(17))}>A better judge</Button>
            </div>
            <div className="space-y-3">
                {([["You: pass", PASSES, PASSES - passed], ["You: fail", FAILS, failed]] as const).map(([name, total, saysFail]) => (
                    <div key={name}>
                        <p className="mb-1 flex justify-between gap-2 text-foreground">
                            <span>{name}</span>
                            <span className="tabular-nums text-foreground-muted">judge: {total - saysFail} pass, {saysFail} fail</span>
                        </p>
                        <div aria-hidden className="grid grid-cols-20 gap-0.5 sm:gap-1">
                            {Array.from({ length: total }, (_, i) => <Cell key={i} t={i < total - saysFail ? -0.6 : 1} className="aspect-square" />)}
                        </div>
                    </div>
                ))}
                <p aria-hidden className="flex flex-wrap gap-x-5 text-xs text-foreground-muted">
                    <span className="flex items-center gap-1.5"><Cell t={-0.6} className="h-3 w-3" /> the judge says pass</span>
                    <span className="flex items-center gap-1.5"><Cell t={1} className="h-3 w-3" /> the judge says fail</span>
                </p>
            </div>
            <div className="space-y-2">
                {([["Overall agreement", agreement, true], ["Pass accuracy", onPasses, false], ["Fail accuracy", onFails, false]] as const).map(([name, share, muted]) => (
                    <div key={name} className="flex items-center gap-3 text-foreground">
                        <span className="w-36 shrink-0">{name}</span>
                        <Bar share={share} muted={muted} />
                        <span className="w-11 shrink-0 text-right tabular-nums">{percent(share)}</span>
                    </div>
                ))}
            </div>
            <Caption>{caption}</Caption>
        </>
    );
}
