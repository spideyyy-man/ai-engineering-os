"use client";

import { useRef, useState } from "react";
import { cosineOf, dot } from "@/lib/widgets/maths";
import { heat } from "@/lib/heat";
import { Caption, Cell, format, Instruction } from "./parts";

const EDGE = 4;
const UNIT = 30;
const MIDDLE = 135;
const px = (v: number) => MIDDLE + v * UNIT;
const py = (v: number) => MIDDLE - v * UNIT;
const snap = (v: number) => Math.round(Math.max(-EDGE, Math.min(EDGE, v)) * 10) / 10;
const MOVES: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

const write = ([x, y]: number[]) => `[${format(x, 1)}, ${format(y, 1)}]`;

/** The angle between two vectors, as a slice of a circle. */
function wedge(a: number[], b: number[]) {
    const radius = 1.2;
    const [from, to] = [a, b].map(([x, y]) => [px((x / Math.hypot(x, y)) * radius), py((y / Math.hypot(x, y)) * radius)]);
    const left = a[0] * b[1] - a[1] * b[0] > 0;
    return `M${MIDDLE} ${MIDDLE}L${from}A${radius * UNIT} ${radius * UNIT} 0 0 ${left ? 0 : 1} ${to}Z`;
}

function Vector({ name, value, onMove, tone }: { name: string; value: number[]; onMove: (value: number[]) => void; tone: "query" | "document" }) {
    const dragging = useRef(false);
    const [x, y] = [px(value[0]), py(value[1])];
    const fill = tone === "query" ? "fill-foreground" : "fill-stage";
    const move = (e: React.PointerEvent<SVGGElement>) => {
        const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
        const scale = (MIDDLE * 2) / box.width;
        onMove([snap(((e.clientX - box.left) * scale - MIDDLE) / UNIT), snap((MIDDLE - (e.clientY - box.top) * scale) / UNIT)]);
    };
    return (
        <>
            <line x1={MIDDLE} y1={MIDDLE} x2={x} y2={y} strokeWidth="3.5" strokeLinecap="round" className={tone === "query" ? "stroke-foreground" : "stroke-stage"} />
            <g
                role="button"
                tabIndex={0}
                aria-label={`${name}, at ${write(value)}. Move it with the arrow keys.`}
                className="group cursor-grab touch-none outline-none active:cursor-grabbing"
                onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragging.current = true;
                }}
                onPointerMove={(e) => dragging.current && move(e)}
                onLostPointerCapture={() => (dragging.current = false)}
                onKeyDown={(e) => {
                    const by = MOVES[e.key];
                    if (!by) return;
                    e.preventDefault();
                    const step = e.shiftKey ? 0.1 : 0.5;
                    onMove([snap(value[0] + by[0] * step), snap(value[1] + by[1] * step)]);
                }}
            >
                <circle cx={x} cy={y} r="22" fill="transparent" />
                <circle cx={x} cy={y} r="12" fill="none" strokeWidth="2" className="stroke-transparent group-focus-visible:stroke-ring" />
                <circle cx={x} cy={y} r="8" strokeWidth="2" className={`${fill} stroke-surface`} />
            </g>
            <text x={Math.max(26, Math.min(MIDDLE * 2 - 34, x))} y={y > MIDDLE ? Math.min(y + 24, 266) : Math.max(y - 14, 11)} textAnchor="middle" className="pointer-events-none fill-foreground text-[12px]">{name}</text>
        </>
    );
}

export default function CosineSimilarity() {
    const [query, setQuery] = useState([1, 0]);
    const [doc, setDoc] = useState([3, 3]);
    const cosine = cosineOf(query, doc);
    const angle = cosine === null ? 0 : Math.round((Math.acos(Math.max(-1, Math.min(1, cosine))) * 180) / Math.PI);

    const caption =
        cosine === null ? "A vector of length 0 has no direction, so the cosine is not defined."
            : `The angle is ${angle}°, so the cosine is ${format(cosine)}: ${cosine > 0.95 ? "almost the same direction"
                : cosine > 0.05 ? "partly the same direction"
                    : cosine >= -0.05 ? "at right angles, nothing in common"
                        : cosine > -0.95 ? "partly opposite directions"
                            : "almost opposite directions"}. Making a vector longer changes the dot product, not the cosine.`;

    return (
        <>
            <Instruction>Drag the two points, or select one and use the arrow keys (with Shift for small steps).</Instruction>
            <div className="flex flex-col items-center gap-x-8 gap-y-3 sm:flex-row">
                <svg viewBox="0 0 270 270" className="w-full max-w-[270px] shrink-0">
                    {Array.from({ length: EDGE * 2 + 1 }, (_, i) => i - EDGE).map((v) => (
                        <g key={v} className={v ? "stroke-border" : "stroke-foreground-subtle"}>
                            <line x1={px(v)} x2={px(v)} y1={py(EDGE)} y2={py(-EDGE)} />
                            <line x1={px(-EDGE)} x2={px(EDGE)} y1={py(v)} y2={py(v)} />
                        </g>
                    ))}
                    {cosine !== null && <path d={wedge(query, doc)} className="opacity-60" style={{ fill: heat(cosine) }} />}
                    <Vector name="document" tone="document" value={doc} onMove={setDoc} />
                    <Vector name="query" tone="query" value={query} onMove={setQuery} />
                </svg>
                <dl className="grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 tabular-nums">
                    {[
                        ["Query", write(query)],
                        ["Document", write(doc)],
                        ["Dot product", format(dot(query, doc))],
                        ["Length of the query", format(Math.hypot(...query))],
                        ["Length of the document", format(Math.hypot(...doc))],
                    ].map(([label, value]) => (
                        <div key={label} className="contents">
                            <dt className="text-foreground-muted">{label}</dt>
                            <dd className="text-right text-foreground">{value}</dd>
                        </div>
                    ))}
                    <dt className="flex items-center border-t border-border pt-2 font-medium text-foreground">Cosine</dt>
                    <dd className="border-t border-border pt-2"><Cell t={cosine ?? 0} className="h-11 w-20 text-lg font-semibold">{cosine === null ? "–" : format(cosine)}</Cell></dd>
                </dl>
            </div>
            <Caption>{caption}</Caption>
        </>
    );
}
