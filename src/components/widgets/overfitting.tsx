"use client";

import { useId, useState } from "react";
import { fitPolynomial, noisySamples, typicalError } from "@/lib/widgets/learning";
import { heat } from "@/lib/heat";
import { Caption, Choice, Controls, format, Instruction, PlayerControls, Range, usePlayer } from "./parts";

const MOST = 9;
const NEW = noisySamples(40, 99);
/* For each number of training points: the points, and the curve of every degree with its two errors. */
const FITS = Object.fromEntries(
    [10, 20, 60].map((count) => {
        const train = noisySamples(count, 3);
        return [count, { train, fits: Array.from({ length: MOST + 1 }, (_, degree) => {
            const curve = fitPolynomial(train, degree);
            return { curve, train: typicalError(curve, train), validation: typicalError(curve, NEW) };
        }) }];
    })
);

const x = (v: number) => 160 + v * 154;
const y = (v: number) => 100 - v * 50;
const HIGHEST = 1.2;
const errorX = (degree: number) => 34 + degree * 30.5;
const errorY = (error: number) => 170 - Math.min(HIGHEST, error) * 130;

export default function Overfitting() {
    const [count, setCount] = useState(10);
    const [degree, setDegree] = useState(1);
    const clip = useId();
    const player = usePlayer({ every: 1200, done: degree === MOST, onStep: () => setDegree((d) => Math.min(MOST, d + 1)), onRestart: () => setDegree(0) });
    const { train, fits } = FITS[count];
    const now = fits[degree];
    const best = fits.reduce((top, fit, i) => (fit.validation < fits[top].validation ? i : top), 0);
    const path = `M${Array.from({ length: 121 }, (_, i) => -1 + i / 60).map((v) => `${x(v).toFixed(1)} ${Math.max(-400, Math.min(600, y(now.curve(v)))).toFixed(1)}`).join("L")}`;

    const errors = `Degree ${degree}: the error is ${format(now.train)} on the training points and ${format(now.validation)} on new ones.`;
    const caption =
        degree < 3 ? `${errors} Both are high: the curve is too stiff for the pattern. That is underfitting.`
            : now.validation > 1.25 * fits[best].validation ? `${errors} The curve bends to hit its own points, noise included, and misses the new ones. That is overfitting.`
                : count === 60 && degree > 6 ? `${errors} With 60 points there is not enough freedom to follow the noise, so even this degree does well.`
                    : `${errors} The curve follows the pattern and not the noise. ${degree === best ? "No other degree does better on new points." : ""}`.trim();

    return (
        <>
            <Instruction>Give the curve more freedom. Watch the points it learned from, and the new ones.</Instruction>
            <Controls>
                <Range label="Degree of the polynomial" min={0} max={MOST} value={degree} onChange={setDegree} />
                <Choice label="Training points" value={count} options={[10, 20, 60].map((n) => ({ value: n, label: String(n) }))} onChange={setCount} />
            </Controls>
            <PlayerControls player={player} />
            <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <svg viewBox="0 0 320 200" className="w-full" role="img" aria-label={`A curve through ${count} training points. ${errors}`}>
                    <clipPath id={clip}><rect width="320" height="200" rx="10" /></clipPath>
                    <rect width="320" height="200" rx="10" className="fill-foreground/5" />
                    <g clipPath={`url(#${clip})`}>
                        {NEW.map(([px, py], i) => <circle key={i} cx={x(px)} cy={y(py)} r="3.5" fill="none" strokeWidth="1.5" className="stroke-foreground-subtle" />)}
                        {/* Browsers that can animate a path use the style, the others the attribute. */}
                        <path d={path} style={{ d: `path("${path}")` } as React.CSSProperties} fill="none" strokeWidth="3" className="stroke-foreground transition-[d] duration-500" />
                        {train.map(([px, py], i) => <rect key={`${count}-${i}`} x={x(px) - 5} y={y(py) - 5} width="10" height="10" rx="2.5" strokeWidth="1.5" className="stroke-surface" style={{ fill: heat(1) }} />)}
                    </g>
                </svg>
                <svg viewBox="0 0 320 200" className="w-full" role="img" aria-label={`The error by degree. ${errors} Degree ${best} is best on new points.`}>
                    {[0, 0.5, 1].map((v) => (
                        <g key={v}>
                            <line x1="30" x2="316" y1={errorY(v)} y2={errorY(v)} className="stroke-border" />
                            <text x="24" y={errorY(v) + 4} textAnchor="end" className="fill-foreground-muted text-[12px]">{v}</text>
                        </g>
                    ))}
                    <rect x={-13} y="10" width="26" height="164" rx="6" className="fill-foreground/10 transition-transform duration-300" style={{ transform: `translateX(${errorX(degree)}px)` }} />
                    {fits.map((_, d) => <text key={d} x={errorX(d)} y="190" textAnchor="middle" className="fill-foreground-muted text-[12px]">{d}</text>)}
                    <polyline points={fits.map((f, d) => `${errorX(d)},${errorY(f.validation)}`).join(" ")} fill="none" strokeWidth="2" strokeDasharray="5 4" className="stroke-foreground-subtle" />
                    <polyline points={fits.map((f, d) => `${errorX(d)},${errorY(f.train)}`).join(" ")} fill="none" strokeWidth="2.5" style={{ stroke: heat(1) }} />
                    {fits.map((f, d) => (
                        <g key={d}>
                            {f.validation < HIGHEST && <circle cx={errorX(d)} cy={errorY(f.validation)} r="4" strokeWidth="2" className="fill-surface stroke-foreground-subtle" />}
                            <rect x={errorX(d) - 4} y={errorY(f.train) - 4} width="8" height="8" rx="2" style={{ fill: heat(1) }} />
                        </g>
                    ))}
                    <text x="38" y="14" className="fill-foreground-muted text-[12px]">error</text>
                </svg>
            </div>
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-foreground-muted">
                <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px]" style={{ background: heat(1) }} /> training points</span>
                <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full border-2 border-foreground-subtle" /> new points, for validation</span>
            </p>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
