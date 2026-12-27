"use client";

import { useState } from "react";
import { quantise } from "@/lib/widgets/maths";
import { heat } from "@/lib/heat";
import { Caption, Cell, Controls, format, Instruction, Range } from "./parts";

const OTHERS = [-0.42, 0.2, 0.6, 0.86];

export default function Quantisation() {
    const [bits, setBits] = useState(4);
    const [first, setFirst] = useState(-1);
    const weights = [first, ...OTHERS];
    const { levels, scale, values, worst } = quantise(weights, bits);
    const edge = Math.max(...weights.map(Math.abs));
    const x = (v: number) => 160 + (v / edge) * 148;
    const lost = values.filter((v) => v.weight && !v.stored).length;

    const caption = `${bits} bits give the whole numbers from −${levels} to ${levels}, so ${levels * 2 + 1} levels with ${format(scale, 3)} between them. The largest error is ${format(worst, 3)}. ${lost ? `${lost} of the ${weights.length} weights ${lost === 1 ? "becomes" : "become"} 0.`
        : first < -1 ? "The one large weight stretches the scale, so the others are stored less exactly."
            : "One more bit roughly halves the distance between levels."}`;

    return (
        <>
            <Instruction>Store five weights with fewer bits, then make one of them very large.</Instruction>
            <Controls className="grid-cols-2">
                <Range label="Bits per weight" min={2} max={8} value={bits} onChange={setBits} />
                {/* Moves to the right as the weight grows, although the weight is negative. */}
                <Range label="First weight" min={1} max={8} step={0.5} value={-first} show={(v) => format(-v)} onChange={(v) => setFirst(-v)} />
            </Controls>
            <svg viewBox="0 0 320 104" className="w-full max-w-lg" role="img" aria-label="Each weight moves to the nearest level. The table below has the numbers.">
                <text x="0" y="10" className="fill-foreground-muted text-[11px]">original</text>
                <text x="0" y="101" className="fill-foreground-muted text-[11px]">restored, always on a level</text>
                <line x1="12" x2="308" y1="26" y2="26" className="stroke-border-hover" />
                <line x1="12" x2="308" y1="76" y2="76" className="stroke-border-hover" />
                {/* More levels than this would only draw a solid block. */}
                {levels <= 31 && Array.from({ length: levels * 2 + 1 }, (_, i) => x((i - levels) * scale)).map((at) => <line key={at} x1={at} x2={at} y1="70" y2="82" className="stroke-foreground-subtle" />)}
                {values.map((v, i) => (
                    <g key={i} style={{ fill: heat(v.weight / edge) }}>
                        <path d={`M${x(v.weight)} 26L${x(v.restored)} 76`} style={{ d: `path("M${x(v.weight)} 26L${x(v.restored)} 76")` } as React.CSSProperties} strokeWidth="2" className="stroke-foreground-subtle transition-[d] duration-300" />
                        <rect x="-6" y="20" width="12" height="12" rx="3" strokeWidth="1.5" className="stroke-foreground transition-transform duration-300" style={{ transform: `translateX(${x(v.weight)}px)` }} />
                        <rect x="-6" y="70" width="12" height="12" rx="3" strokeWidth="1.5" className="stroke-foreground transition-transform duration-300" style={{ transform: `translateX(${x(v.restored)}px)` }} />
                    </g>
                ))}
            </svg>
            <table className="w-full max-w-lg table-fixed text-center tabular-nums">
                <thead className="text-xs text-foreground-muted">
                    <tr>{["Weight", "Stored", "Restored", "Error"].map((h) => <th key={h} scope="col" className="py-1 font-normal">{h}</th>)}</tr>
                </thead>
                <tbody>
                    {values.map((v, i) => (
                        <tr key={i} className="text-foreground">
                            <td className="p-0.5"><Cell t={v.weight / edge} className="h-8">{format(v.weight)}</Cell></td>
                            <td>{format(v.stored)}</td>
                            <td className="p-0.5"><Cell t={v.restored / edge} className="h-8">{format(v.restored, 3)}</Cell></td>
                            <td>{format(v.error, 3)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Caption>{caption}</Caption>
        </>
    );
}
