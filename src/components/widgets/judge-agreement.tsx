"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { judge } from "@/lib/widgets/maths";
import { Bar, Caption, Controls, Instruction, percent, Range } from "./parts";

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
                    : `The judge is right on ${percent(onPasses)} of your passes and ${percent(onFails)} of your fails. ${onPasses === 1 && onFails === 1 ? "It agrees with every label." : "Now you know which mistakes it makes."}`;

    return (
        <>
            <Instruction>You labelled {PASSES} passes and {FAILS} fails. Decide how the judge votes.</Instruction>
            <Controls>
                <Range label="Your passes that it passes" min={0} max={PASSES} value={passed} show={(v) => `${v} of ${PASSES}`} onChange={setPassed} />
                <Range label="Your fails that it fails" min={0} max={FAILS} value={failed} show={(v) => `${v} of ${FAILS}`} onChange={setFailed} />
            </Controls>
            <div className="flex flex-wrap gap-2">
                <Button className="h-11 sm:h-9" variant="outline" onClick={() => (setPassed(PASSES), setFailed(0))}>Passes everything</Button>
                <Button className="h-11 sm:h-9" variant="outline" onClick={() => (setPassed(72), setFailed(17))}>A better judge</Button>
            </div>
            <table className="w-full max-w-lg table-fixed text-center tabular-nums">
                <thead className="text-xs text-foreground-muted">
                    <tr><td className="w-24" />{["Judge: pass", "Judge: fail"].map((h) => <th key={h} scope="col" className="py-1 font-normal">{h}</th>)}</tr>
                </thead>
                <tbody>
                    {([["You: pass", passed, PASSES - passed, true], ["You: fail", FAILS - failed, failed, false]] as const).map(([name, pass, fail, passIsRight]) => (
                        <tr key={name}>
                            <th scope="row" className="text-left font-normal text-foreground-muted">{name}</th>
                            {[{ count: pass, right: passIsRight }, { count: fail, right: !passIsRight }].map(({ count, right }) => (
                                <td key={String(right)} className="p-px">
                                    <span className={`flex h-12 flex-col items-center justify-center rounded-[3px] leading-tight text-foreground ${right ? "bg-accent/20" : "bg-foreground/5"}`}>
                                        <span className="font-medium">{count}</span>
                                        <span className="text-xs text-foreground-muted">{right ? "agree" : "wrong"}</span>
                                    </span>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="space-y-2">
                {([["Overall agreement", agreement, true], ["Right on your passes", onPasses, false], ["Right on your fails", onFails, false]] as const).map(([name, share, muted]) => (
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
