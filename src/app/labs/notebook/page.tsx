"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Code2, FileText, Play, Plus, RotateCcw, Square, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { NOTEBOOK_EXAMPLES } from "@/components/labs/starters";
import { CodeOutput } from "@/components/shared/code-output";
import { EmptyState } from "@/components/shared/empty-state";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { JsRunner } from "@/lib/js-runner";
import { python } from "@/lib/python-runner";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore, type Cell } from "@/stores/workspace-store";

/** A finished run in this visit. Its number shows the order, because cells share variables. */
interface Run {
    order: number;
    source: string;
    ms: number;
    failed: boolean;
}

export default function NotebookPage() {
    const { cells, addCell, addExample, updateCell, moveCell, removeCell } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [js] = useState(() => new JsRunner());
    const [session, setSession] = useState(1);
    const [running, setRunning] = useState<string | null>(null);
    const [starting, setStarting] = useState(false);
    const [runs, setRuns] = useState<Record<string, Run>>({});
    const [editing, setEditing] = useState<string | null>(null);
    const list = useRef<HTMLDivElement>(null);
    const order = useRef(0);

    useEffect(() => () => {
        js.reset();
        python.leave();
    }, [js]);

    /** Runs the cells in order and stops at the first error. */
    const run = async (ids: string[]) => {
        if (running) return;
        for (const id of ids) {
            const cell = useWorkspaceStore.getState().cells.find((c) => c.id === id);
            if (cell?.type !== "code") continue;
            setRunning(id);
            setStarting(cell.language === "python");
            const { lines, ms, failed, arrays } = cell.language === "python"
                ? await python.runTimed(cell.source, { session: `notebook-${session}`, onReady: () => setStarting(false) })
                : { ...(await js.runTimed(cell.source)), arrays: undefined };
            const finished = { order: ++order.current, source: cell.source, ms, failed };
            updateCell(id, { output: lines, arrays });
            setRuns((all) => ({ ...all, [id]: finished }));
            log("lab", "Notebook");
            if (failed) break;
        }
        setRunning(null);
    };

    /** Only the language that is running: the other one keeps its variables. */
    const stop = () => (cells.find((c) => c.id === running)?.language === "python" ? python.stop() : js.reset());

    const restart = () => {
        js.reset();
        setSession(session + 1);
        order.current = 0;
        setRuns({});
        cells.forEach((c) => updateCell(c.id, { output: [], arrays: undefined }));
    };

    const runAll = () => {
        restart();
        run(cells.map((c) => c.id));
    };

    /** Shift + Enter: run this cell, then move to the next editor. */
    const runAndMoveOn = (cell: Cell, index: number) => {
        if (cell.type === "code") run([cell.id]);
        else setEditing(null);
        const editors = [...(list.current?.children ?? [])].slice(index + 1).map((el) => el.querySelector<HTMLElement>(".cm-content, textarea"));
        editors.find(Boolean)?.focus();
    };

    const status = (cell: Cell) => {
        const last = runs[cell.id];
        if (running === cell.id) return starting ? "Starting Python…" : "Running…";
        if (!last) return cell.output.length ? "Output from an earlier visit" : "Not run yet";
        if (last.source !== cell.source) return "Changed since it ran";
        return `Run ${last.order}: ${last.failed ? "stopped with an error" : "finished"} after ${Math.round(last.ms)} ms`;
    };

    const button = "h-11 w-11 shrink-0 text-foreground-muted sm:h-8 sm:w-8";

    return (
        <div className="max-w-4xl space-y-6">
            <PageHeader title="Notebook" description="Notes and Python cells that share variables, saved in this browser. NumPy arrays are drawn.">
                <div className="flex gap-2">
                    {running ? (
                        <Button variant="outline" className="h-11" onClick={stop}><Square className="h-4 w-4" /> Stop</Button>
                    ) : (
                        <Button className="h-11" onClick={runAll} disabled={!cells.some((c) => c.type === "code")}><Play className="h-4 w-4" /> Run all</Button>
                    )}
                    <Button variant="outline" className="h-11" onClick={restart} disabled={!!running}><RotateCcw className="h-4 w-4" /> Clear and restart</Button>
                </div>
            </PageHeader>

            {cells.length === 0 && <EmptyState title="This notebook is empty" description="Add a code cell, or start from one of the examples below." />}

            <div ref={list} className="space-y-6">
                {cells.map((cell, i) => {
                    const isCode = cell.type === "code";
                    const showEditor = isCode || editing === cell.id || !cell.source;
                    const name = `${isCode ? "Code" : "Text"} cell ${i + 1}`;
                    return (
                        <div
                            key={cell.id}
                            role="group"
                            aria-label={name}
                            className={cn(isCode && "overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface", running === cell.id && "border-accent")}
                            /* Capture: this must see the key before the editor turns it into a new line. */
                            onKeyDownCapture={(e) => {
                                if (!e.shiftKey || e.key !== "Enter" || !(e.target as HTMLElement).closest(".cm-content, textarea")) return;
                                e.preventDefault();
                                e.stopPropagation();
                                runAndMoveOn(cell, i);
                            }}
                        >
                            <div className={cn("flex items-center gap-x-1 text-sm text-foreground-muted", isCode ? "border-b border-border bg-background-secondary px-2 py-1" : "mb-1")}>
                                {isCode && (
                                    <Button size="icon" variant="ghost" className={cn(button, "text-foreground")} aria-label={`Run cell ${i + 1}`} disabled={!!running} onClick={() => run([cell.id])}><Play className="h-4 w-4 fill-current" /></Button>
                                )}
                                <span role={isCode ? "status" : undefined} className={cn("mr-auto min-w-0", runs[cell.id]?.failed && running !== cell.id && "text-destructive")}>{isCode ? status(cell) : "Text"}</span>
                                {isCode && !cell.language && <span className="mr-2 text-xs">JavaScript</span>}
                                {!isCode && cell.source && (
                                    <Button variant="ghost" className="h-11 text-foreground-muted sm:h-8" onClick={() => setEditing(editing === cell.id ? null : cell.id)}>{editing === cell.id ? "Done" : "Edit"}</Button>
                                )}
                                <Button size="icon" variant="ghost" className={button} aria-label={`Move cell ${i + 1} up`} disabled={i === 0} onClick={() => moveCell(cell.id, -1)}><ArrowUp className="h-4 w-4" /></Button>
                                <Button size="icon" variant="ghost" className={button} aria-label={`Move cell ${i + 1} down`} disabled={i === cells.length - 1} onClick={() => moveCell(cell.id, 1)}><ArrowDown className="h-4 w-4" /></Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className={button}
                                    aria-label={`Delete cell ${i + 1}`}
                                    disabled={running === cell.id}
                                    onClick={() => {
                                        if (!cell.source || window.confirm(`Delete cell ${i + 1}? This cannot be undone.`)) removeCell(cell.id);
                                    }}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                            {isCode ? (
                                <CodeEditor label={`${name} source`} language={cell.language ?? "javascript"} value={cell.source} onChange={(source) => updateCell(cell.id, { source })} onRun={() => run([cell.id])} minHeight="3rem" bare />
                            ) : showEditor ? (
                                <Textarea
                                    aria-label={`${name} source`}
                                    rows={Math.max(3, cell.source.split("\n").length)}
                                    value={cell.source}
                                    placeholder="Write a note. Markdown works."
                                    onChange={(e) => {
                                        setEditing(cell.id);
                                        updateCell(cell.id, { source: e.target.value });
                                    }}
                                    className="text-base leading-relaxed"
                                />
                            ) : (
                                <Markdown>{cell.source}</Markdown>
                            )}
                            {cell.output.length > 0 ? (
                                <div className={cn("max-h-[36rem] overflow-y-auto border-t border-border p-4", running === cell.id && "opacity-60")}><CodeOutput lines={cell.output} arrays={cell.arrays} code={runs[cell.id]?.source ?? cell.source} /></div>
                            ) : (
                                runs[cell.id] && running !== cell.id && <p className="border-t border-border p-4 text-sm text-foreground-muted">No output. End the cell with a value or use {cell.language ? "print" : "console.log"} to see something.</p>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="h-11" onClick={() => addCell("code")}><Code2 className="h-4 w-4" /> Add code</Button>
                <Button variant="outline" className="h-11" onClick={() => addCell("markdown")}><FileText className="h-4 w-4" /> Add text</Button>
            </div>
            <section aria-labelledby="examples">
                <h2 id="examples" className="text-lg font-semibold text-foreground">Add a NumPy example</h2>
                <p className="mt-0.5 text-base text-foreground-muted">Its cells go below yours, ready to run and change.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {NOTEBOOK_EXAMPLES.map((example) => <Button key={example.title} variant="outline" className="h-11" onClick={() => addExample(example)}><Plus className="h-4 w-4" /> {example.title}</Button>)}
                </div>
            </section>
            <p className="max-w-[68ch] text-sm leading-relaxed text-foreground-muted">
                Shift + Enter runs a cell and moves to the next one. Ctrl/⌘ + Enter runs it and stays. Variables last until you leave the page, stop a run or restart.{cells.some((c) => c.type === "code" && !c.language) && " Python and JavaScript cells do not share variables."} Outputs are saved, so after a new visit run the cells again before you build on them.
            </p>
        </div>
    );
}
