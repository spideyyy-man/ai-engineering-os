"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { ArrayView } from "@/components/shared/array-view";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Button } from "@/components/ui/button";
import type { CellRun } from "@/lib/exercise";
import { python } from "@/lib/python-runner";

interface Block {
    code: string;
    /** python.starts when it last ran without an error. */
    ranIn: number;
}

/** The runnable blocks of one text, in order. They share their variables, as the cells of a notebook do. */
const Lesson = createContext<{ session: string; blocks: Block[] } | null>(null);

let texts = 0;

export function LiveLesson({ children }: { children: React.ReactNode }) {
    const [lesson] = useState(() => ({ session: `text-${++texts}`, blocks: [] as Block[] }));
    useEffect(() => () => python.leave(), []);
    return <Lesson value={lesson}>{children}</Lesson>;
}

/** Python from the lesson that the reader can change and run. The blocks above it run first when they have not yet. */
export function LiveCode({ code: original }: { code: string }) {
    const lesson = useContext(Lesson)!;
    const [code, setCode] = useState(original);
    const [state, setState] = useState<"idle" | "starting" | "running">("idle");
    const [run, setRun] = useState<CellRun | null>(null);
    const block = useRef<Block>({ code: original, ranIn: 0 });

    useEffect(() => {
        const own = block.current;
        lesson.blocks.push(own);
        return () => { lesson.blocks.splice(lesson.blocks.indexOf(own), 1); };
    }, [lesson]);

    const start = async () => {
        if (state !== "idle") return;
        setState("starting");
        const own = block.current;
        const runBlock = async (b: Block) => {
            const result = await python.runCell(b.code, lesson.session, () => setState("running"));
            b.ranIn = result.error ? 0 : python.starts;
            return result;
        };
        try {
            for (const earlier of lesson.blocks.slice(0, lesson.blocks.indexOf(own))) {
                if (earlier.ranIn && earlier.ranIn === python.starts) continue;
                const { error } = await runBlock(earlier);
                if (error) throw new Error(`A code block further up stopped with an error, and this one needs it.\n${error}`);
            }
            setRun(await runBlock(own));
        } catch (error) {
            setRun({ output: "", value: null, arrays: [], error: (error as Error).message });
        }
        setState("idle");
    };

    const change = (value: string) => {
        block.current.code = value;
        block.current.ranIn = 0;
        setCode(value);
    };

    return (
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface" onFocus={() => python.preload(code)}>
            <CodeEditor bare label="Code you can change and run" language="python" value={code} onChange={change} onRun={start} minHeight="2.5rem" maxHeight="32rem" />
            <div className="flex items-center gap-2 border-t border-border bg-background-secondary px-3 py-2.5">
                {state === "idle"
                    ? <Button onClick={start}><Play className="h-4 w-4 fill-current" /> Run</Button>
                    : <Button variant="outline" onClick={() => python.stop()}><Square className="h-4 w-4" /> Stop</Button>}
                {code !== original && <Button variant="ghost" onClick={() => change(original)}><RotateCcw className="h-4 w-4" /> Undo my changes</Button>}
                <p role="status" className="ml-auto text-right text-sm text-foreground-muted">
                    {state === "starting" ? "Starting Python…" : state === "running" ? "Running…" : !run ? "Change it and run it" : run.error ? "Stopped with an error" : ""}
                </p>
            </div>
            {run && (
                <div className="space-y-3 border-t border-border p-4 font-mono text-sm leading-relaxed">
                    {run.output && <pre className="max-h-80 overflow-auto whitespace-pre-wrap">{run.output.replace(/\n$/, "")}</pre>}
                    {run.arrays.length > 0 && <div className="flex flex-wrap items-end gap-x-6 gap-y-4">{run.arrays.map((view, i) => <ArrayView key={i} view={view} />)}</div>}
                    {run.value !== null && (run.arrays.length === 0 ? <pre className="max-h-80 overflow-auto whitespace-pre-wrap text-accent">{run.value}</pre> : <pre className="sr-only">{run.value}</pre>)}
                    {run.error && <pre className="whitespace-pre-wrap text-destructive">{run.error}</pre>}
                    {!run.output && run.value === null && !run.error && <p className="font-sans text-foreground-muted">It ran and printed nothing. End with a name, such as <code className="font-mono">x</code>, to see its value.</p>}
                </div>
            )}
        </div>
    );
}
