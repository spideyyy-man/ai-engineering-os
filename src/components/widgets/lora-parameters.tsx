"use client";

import { useId, useState } from "react";
import { lora } from "@/lib/widgets/maths";
import { Bar, Caption, Controls, format, Instruction, percent, Range } from "./parts";

const SIZES = [256, 512, 1000, 2048, 4096, 8192];
const RANKS = [1, 2, 4, 8, 16, 32, 64];
const BOX = 108;

export default function LoraParameters() {
    const [dIn, setIn] = useState(1000);
    const [dOut, setOut] = useState(1000);
    const [rank, setRank] = useState(4);
    const cells = useId();
    const { full, trained, share } = lora(dIn, dOut, rank);
    /* The matrices are drawn to scale. A rank that would be thinner than a pixel is drawn one pixel wide. */
    const scale = BOX / Math.max(dIn, dOut);
    const [height, width, thin] = [dIn * scale, dOut * scale, Math.max(1, rank * scale)];
    const label = "fill-foreground text-[12px]";
    const small = "fill-foreground-muted text-[11px]";

    return (
        <>
            <Instruction>Change the rank and the size of the matrix. The picture is drawn to scale.</Instruction>
            <Controls className="sm:grid-cols-3">
                <Range label="Rank" values={RANKS} value={rank} onChange={setRank} />
                <Range label="Input size (rows)" values={SIZES} value={dIn} onChange={setIn} />
                <Range label="Output size (columns)" values={SIZES} value={dOut} onChange={setOut} />
            </Controls>
            <svg viewBox="0 0 320 150" className="w-full max-w-lg" role="img" aria-label={`W is ${dIn} by ${dOut}. A is ${dIn} by ${rank}. B is ${rank} by ${dOut}.`}>
                <pattern id={cells} width="9" height="9" patternUnits="userSpaceOnUse" x="1" y="18"><rect width="7.5" height="7.5" rx="1.5" className="fill-foreground-subtle/45" /></pattern>
                <rect x="1" y="18" width={width} height={height} fill={`url(#${cells})`} className="transition-[width,height] duration-300" />
                <text x="1" y="11" className={label}>W <tspan className={small}>frozen</tspan></text>
                <text x="128" y={23 + height / 2} textAnchor="middle" className="fill-foreground-muted text-[16px]">+</text>
                <rect x="150" y="18" width={thin} height={height} className="fill-stage transition-[x,width,height] duration-300" />
                <text x="150" y="11" className={label}>A</text>
                <rect x={166 + thin} y="18" width={width} height={thin} className="fill-stage transition-[x,width,height] duration-300" />
                <text x={166 + thin} y="11" className={label}>B</text>
                <text x="1" y="144" className={small}>{format(dIn)} × {format(dOut)}</text>
                <text x="150" y="144" className={small}>{format(dIn)} × {rank} and {rank} × {format(dOut)}</text>
            </svg>
            <div className="space-y-2">
                {[["Full matrix", full, 1], ["LoRA", trained, share]].map(([name, count, part]) => (
                    <div key={name} className="flex items-center gap-3 text-foreground">
                        <span className="w-20 shrink-0">{name}</span>
                        <Bar share={part as number} muted={name !== "LoRA"} />
                        <span className="w-24 shrink-0 text-right tabular-nums">{format(count as number)}</span>
                    </div>
                ))}
            </div>
            <Caption>{`LoRA trains ${format(trained)} numbers instead of ${format(full)}, or ${percent(share, share < 0.01 ? 2 : 1)}. ${share > 0.2 ? "For a small matrix, a high rank saves much less." : "Twice the rank means twice as many."}`}</Caption>
        </>
    );
}
