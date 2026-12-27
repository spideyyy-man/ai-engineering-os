"use client";

import { useEffect, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { ArrayView } from "@/components/shared/array-view";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Button } from "@/components/ui/button";
import type { ArrayView as View, CellRun } from "@/lib/exercise";
import { python } from "@/lib/python-runner";
import { cn } from "@/lib/utils";

const N = 9;
const CODE = `import numpy as np

n = ${N}
x = np.linspace(-1, 1, n)
y = x.reshape(n, 1)
x * y`;

const setNumbers = (code: string, n: number) => code.replace(/^n = .*$/m, `n = ${n}`);
const setResult = (code: string, result: string) => code.trimEnd().replace(/.*$/, result);
const CHANGES = [
    { label: "Add instead of multiply", edit: (code: string) => setResult(code, "x + y") },
    { label: "Use 17 numbers", edit: (code: string) => setNumbers(code, 17) },
    { label: "Draw rings", edit: (code: string) => setResult(setNumbers(code, 21), "np.cos(6 * (x**2 + y**2))") },
];

/* What the picture shows before the first run: the code above, one line at a time. */
const STEPS = [
    { name: "x", code: "np.linspace(-1, 1, 9)", text: "Nine numbers from -1 to 1, in a row." },
    { name: "y", code: "x.reshape(9, 1)", text: "The same nine numbers, stood up as a column." },
    { name: "Stretch", code: "x * y", text: "To combine them, NumPy repeats the row for every value of y." },
    { name: "Multiply", code: "x * y", text: "Then each row is multiplied by its y. No loop needed." },
];
const LAST = STEPS.length - 1;

const X = Array.from({ length: N }, (_, i) => -1 + (2 * i) / (N - 1));
const SIZE = 412;
const CELL = 36;
const PITCH = 40;
/** The first cell of the grid, right of y and below x. */
const START = SIZE - N * PITCH;

const colour = (t: number) => `color-mix(in oklab, hsl(var(${t < 0 ? "--cell-low" : "--cell-high"})) ${Math.round(Math.abs(t) * 90)}%, hsl(var(--cell-zero)))`;
const short = (x: number | null) => (x === null ? "nan" : String(+x.toFixed(2)));

function Cell({ x, y, size = CELL, value, shade, hidden, delay = 0, text = true, onPoint }: {
    x: number;
    y: number;
    size?: number;
    value: number | null;
    /** -1 to 1 */
    shade: number;
    hidden?: boolean;
    /** Place in the wave, so that a group moves one after another. */
    delay?: number;
    text?: boolean;
    onPoint?: () => void;
}) {
    return (
        <g
            onPointerEnter={onPoint}
            className="transition-[transform,opacity] duration-500 ease-out"
            style={{ transform: `translate(${x}px, ${y}px) scale(${size / CELL})`, opacity: hidden ? 0 : 1, transitionDelay: `${delay * 40}ms` }}
        >
            <g className="animate-pop origin-center [transform-box:fill-box]" style={{ "--i": delay } as React.CSSProperties}>
                <rect width={CELL} height={CELL} rx={6} className="transition-[fill] duration-500" style={{ fill: colour(shade), transitionDelay: `${delay * 40}ms` }} />
                {text && <text x={CELL / 2} y={CELL / 2} dy="0.35em" textAnchor="middle" className={cn("hidden fill-foreground font-mono text-[10px] sm:block", Math.abs(shade) > 0.8 && "dark:fill-background")}>{short(value)}</text>}
            </g>
        </g>
    );
}

/** The array a run gave, when it fits as cells that can be read. */
const drawable = (arrays: View[]) => (arrays.length === 1 && arrays[0].shape.length < 3 && Math.max(...arrays[0].shape) <= 24 ? arrays[0] : null);

/** The steps of the explanation, or the array of the last run. The cells move from one to the other. */
function Board({ step, array, waiting, onPoint }: { step: number; array: View | null; waiting: boolean; onPoint: (text: string) => void }) {
    const [rows, columns] = array ? [array.shape.length === 2 ? array.shape[0] : 1, array.shape.at(-1)!] : [N, N];
    const pitch = array ? Math.min(SIZE / Math.max(rows, columns), 64) : PITCH;
    const [left, top] = array ? [(SIZE - columns * pitch) / 2, (SIZE - rows * pitch) / 2] : [START, START];
    const most = Math.max(1e-12, ...(array?.data ?? []).map((v) => Math.abs(v ?? 0)));
    return (
        <svg aria-hidden viewBox={`0 0 ${SIZE} ${SIZE}`} className={cn("mx-auto block w-full max-w-[500px] transition-opacity duration-300", waiting && "opacity-40")}>
            {!array && step < 2 && Array.from({ length: N * N }, (_, i) => (
                <rect key={`empty${i}`} x={START + (i % N) * PITCH} y={START + Math.floor(i / N) * PITCH} width={CELL} height={CELL} rx={6} className="fill-none stroke-border" />
            ))}
            {Array.from({ length: rows * columns }, (_, i) => {
                const [r, c] = [Math.floor(i / columns), i % columns];
                const value = array ? array.data[i] : step < LAST ? X[c] : X[r] * X[c];
                const isOut = array !== null || step >= 2;
                return (
                    <Cell
                        key={i}
                        x={left + c * pitch}
                        y={isOut ? top + r * pitch : 0}
                        size={pitch * (CELL / PITCH)}
                        value={value}
                        shade={(value ?? 0) / most * (array ? 1 : most)}
                        hidden={!isOut}
                        delay={array ? (r + c) / 2 : step >= 2 ? r * 1.5 : 0}
                        text={pitch >= PITCH}
                        onPoint={() => isOut && onPoint(`${array?.shape.length === 1 ? `[${c}]` : `[${r}, ${c}]`} = ${short(value)}`)}
                    />
                );
            })}
            {X.map((value, i) => <Cell key={`y${i}`} x={step >= 1 ? 0 : START + i * PITCH} y={step >= 1 ? START + i * PITCH : 0} value={value} shade={value} hidden={array !== null || step < 1} delay={array ? 0 : i} />)}
            {X.map((value, i) => <Cell key={`x${i}`} x={START + i * PITCH} y={0} value={value} shade={value} hidden={array !== null} delay={array ? 0 : i} />)}
        </svg>
    );
}

/** A first lesson on the page itself: a few lines of NumPy to change and run, and the array they make. Python is loaded on the first touch. */
export function LiveArray({ children }: { children: React.ReactNode }) {
    const [step, setStep] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [code, setCode] = useState(CODE);
    const [state, setState] = useState<"idle" | "starting" | "running">("idle");
    const [run, setRun] = useState<CellRun | null>(null);
    const [point, setPoint] = useState("");

    useEffect(() => () => python.leave(), []);

    useEffect(() => {
        if (!playing) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const timer = setTimeout(() => {
            setStep(still ? LAST : step + 1);
            if (still || step + 1 === LAST) setPlaying(false);
        }, still ? 0 : 1300);
        return () => clearTimeout(timer);
    }, [playing, step]);

    const explain = (n: number, play: boolean) => {
        setRun(null);
        setPoint("");
        setStep(n);
        setPlaying(play);
    };

    const start = async (source: string) => {
        if (state !== "idle") return;
        setPlaying(false);
        setCode(source);
        setState("starting");
        try {
            setRun(await python.runCell(source, "home", () => setState("running")));
        } catch (error) {
            setRun({ output: "", value: null, arrays: [], error: (error as Error).message });
        }
        setPoint("");
        setState("idle");
    };

    const array = run && drawable(run.arrays);
    const text = run && [run.output.trimEnd(), run.arrays.length === 0 && run.value].filter(Boolean).join("\n");

    return (
        <section aria-label="Try it" className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-rows-[auto_1fr]">
            {children}

            <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1" onPointerLeave={() => setPoint("")}>
                {run && !array && run.arrays.length > 0
                    ? <div className="mx-auto flex aspect-square w-full max-w-[500px] flex-wrap content-center items-end justify-center gap-6 overflow-auto">{run.arrays.map((view, i) => <ArrayView key={i} view={view} />)}</div>
                    : <Board step={step} array={array} waiting={state !== "idle"} onPoint={setPoint} />}
                <div className="mx-auto mt-4 flex min-h-24 w-full max-w-[500px] flex-col gap-2 sm:min-h-20 sm:flex-row sm:items-start sm:justify-between sm:gap-6 lg:min-h-28 lg:flex-col lg:gap-2 xl:min-h-20 xl:flex-row xl:gap-6">
                    <p className="text-pretty text-foreground-muted">
                        <code className="block font-mono text-sm text-foreground">{point || (run ? array ? `shape (${array.shape.join(", ")}${array.shape.length === 1 ? "," : ""})` : "Your result" : STEPS[step].code)}</code>
                        {!run ? STEPS[step].text
                            : run.error ? "The code stopped with an error, shown under it."
                            : run.arrays.length ? "Blue is below zero, orange is above."
                            : "There is nothing to draw. End with a name, such as x."}
                    </p>
                    {run
                        ? <Button variant="ghost" onClick={() => explain(0, true)} className="shrink-0 self-start"><RotateCcw className="h-4 w-4" aria-hidden /> How it works</Button>
                        : (
                            <div role="group" aria-label="Steps" className="flex shrink-0 gap-1">
                                {STEPS.map(({ name }, i) => (
                                    <button
                                        key={name}
                                        type="button"
                                        aria-pressed={i === step}
                                        onClick={() => explain(i, false)}
                                        className={cn("h-9 min-w-9 cursor-pointer rounded-[var(--radius-sm)] px-2.5 text-sm font-medium transition-colors pointer-coarse:h-11 pointer-coarse:min-w-11", i === step ? "bg-foreground text-background" : "bg-foreground/5 text-foreground-muted hover:bg-foreground/10")}
                                    >
                                        {name}
                                    </button>
                                ))}
                            </div>
                        )}
                </div>
            </div>

            <div className="min-w-0">
                <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border-hover bg-surface" onFocus={() => python.preload(code)}>
                    <div className="min-h-[136px]"><CodeEditor bare label="NumPy code you can change and run" language="python" value={code} onChange={setCode} onRun={() => start(code)} minHeight="136px" maxHeight="16rem" /></div>
                    <div className="flex items-center gap-2 border-t border-border bg-background-secondary px-3 py-2.5">
                        {state === "idle"
                            ? <Button onClick={() => start(code)}><Play className="h-4 w-4 fill-current" aria-hidden /> Run</Button>
                            : <Button variant="outline" onClick={() => python.stop()}><Square className="h-4 w-4" aria-hidden /> Stop</Button>}
                        {code !== CODE && state === "idle" && <Button variant="ghost" onClick={() => start(CODE)}><RotateCcw className="h-4 w-4" aria-hidden /> Start again</Button>}
                        <p role="status" className="ml-auto text-right text-sm text-foreground-muted">
                            {state === "starting" ? "Getting Python ready…" : state === "running" ? "Running…" : !run ? "Real Python, in your browser" : run.error ? "Stopped with an error" : "Done"}
                        </p>
                    </div>
                    {run && (text || run.error) && (
                        <pre className={cn("max-h-40 overflow-auto whitespace-pre-wrap border-t border-border p-3 font-mono text-sm", run.error && "text-destructive")}>{[text, run.error].filter(Boolean).join("\n")}</pre>
                    )}
                    {array && run.value && <pre className="sr-only">{run.value}</pre>}
                </div>
                <h2 className="mt-5 font-sans text-sm font-medium">Try a change</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                    {CHANGES.map(({ label, edit }) => <Button key={label} variant="outline" disabled={state !== "idle"} onClick={() => start(edit(/^n = /m.test(code) ? code : CODE))}>{label}</Button>)}
                </div>
            </div>
        </section>
    );
}
