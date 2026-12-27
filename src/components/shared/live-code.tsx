"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { ArrayView } from "@/components/shared/array-view";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Button } from "@/components/ui/button";
import type { CellRun } from "@/lib/exercise";
import { python } from "@/lib/python-runner";
import { cn } from "@/lib/utils";

interface Block {
    code: string;
    /** python.starts when it last ran without an error. */
    ranIn: number;
}

/** The runnable blocks of one text, in order. They share their variables, as the cells of a notebook do. */
const Lesson = createContext<{ session: string; blocks: Block[] } | null>(null);

/** Whether the drawn arrays are all there is in the value. Not so for `a, a.sum()`, or with more arrays than fit. */
const isAllDrawn = ({ value, arrays }: CellRun) => {
    const rest = value!.replace(/array\((?:[^()]|\([^()]*\))*\)/g, "@").replace(/[\s(),]/g, "");
    return rest === "@".repeat(arrays.length);
};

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
    /** The code that gave `run`. */
    const [ran, setRan] = useState("");
    const block = useRef<Block>({ code: original, ranIn: 0 });
    /** The latest press of Run. It can be stopped while Python still loads. */
    const attempt = useRef({ stopped: false });

    useEffect(() => {
        const own = block.current;
        lesson.blocks.push(own);
        return () => { lesson.blocks.splice(lesson.blocks.indexOf(own), 1); };
    }, [lesson]);

    const start = async () => {
        if (state !== "idle") return;
        setState("starting");
        const mine = { stopped: false };
        attempt.current = mine;
        const own = block.current;
        setRan(own.code);
        const runBlock = async (b: Block) => {
            const result = await python.runCell(b.code, lesson.session, () => {
                if (mine.stopped) throw new Error("Stopped.");
                setState("running");
            });
            b.ranIn = result.error ? 0 : python.starts;
            return result;
        };
        try {
            for (const earlier of lesson.blocks.slice(0, lesson.blocks.indexOf(own))) {
                /* A block that is meant to fail gives nothing to the ones after it. */
                if ((earlier.ranIn && earlier.ranIn === python.starts) || earlier.code.includes("# raises ")) continue;
                const { error } = await runBlock(earlier);
                if (error) throw new Error(`A code block further up stopped with an error, and this one needs it.\n${error}`);
            }
            setRun(await runBlock(own));
        } catch (error) {
            if (mine.stopped) return;
            setRun({ output: "", value: null, arrays: [], error: (error as Error).message });
        }
        setState("idle");
    };

    const stop = () => {
        if (state === "running") return python.stop();
        attempt.current.stopped = true;
        setState("idle");
    };

    const change = (value: string) => {
        block.current.code = value;
        block.current.ranIn = 0;
        setCode(value);
    };

    const status = {
        idle: !run ? "Change it and run it" : code !== ran ? "Changed since the last run" : run.error ? "Stopped with an error" : "Done",
        starting: "Starting Python…",
        running: "Running…",
    }[state];

    return (
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border-hover bg-surface [&_.cm-gutters]:bg-surface!" onFocus={() => python.preload(code)}>
            <CodeEditor bare label="Code you can change and run" language="python" value={code} onChange={change} onRun={start} minHeight="2.5rem" maxHeight="32rem" />
            <div className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 border-t border-border bg-background-secondary px-3 py-2">
                {state === "idle"
                    ? <Button className="w-24" onClick={start}><Play className="h-4 w-4 fill-current" /> Run</Button>
                    : <Button className="w-24" variant="outline" onClick={stop}><Square className="h-3.5 w-3.5 fill-current" /> Stop</Button>}
                {code !== original && <Button variant="ghost" onClick={() => change(original)}><RotateCcw className="h-4 w-4" /> Undo my changes</Button>}
                <p role="status" className={cn("ml-auto text-right text-sm", state === "idle" && run?.error && code === ran ? "text-destructive" : "text-foreground-muted")}>{status}</p>
            </div>
            {run && (
                <div className={cn("space-y-4 border-t border-border p-4 font-mono text-sm leading-relaxed transition-opacity", state !== "idle" && "opacity-60")}>
                    {run.output && <pre className="max-h-80 overflow-auto whitespace-pre-wrap text-foreground">{run.output.replace(/\n$/, "")}</pre>}
                    {run.arrays.length > 0 && <div className="flex flex-wrap items-end gap-x-8 gap-y-5">{run.arrays.map((view, i) => <ArrayView key={i} view={view} />)}</div>}
                    {run.value !== null && <pre className={run.arrays.length > 0 && isAllDrawn(run) ? "sr-only" : "max-h-80 overflow-auto whitespace-pre-wrap text-foreground"}>{run.value}</pre>}
                    {run.error && <pre className="whitespace-pre-wrap text-destructive [overflow-wrap:anywhere]">{run.error}</pre>}
                    {!run.output && run.value === null && !run.error && <p className="font-sans text-foreground-muted">It ran and printed nothing. End with a name, such as <code className="font-mono">x</code>, to see its value.</p>}
                </div>
            )}
        </div>
    );
}
