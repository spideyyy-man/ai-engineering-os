"use client";

import { useCallback, useEffect, useState } from "react";
import { Play, Plus, Square, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CodeOutput } from "@/components/shared/code-output";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Button } from "@/components/ui/button";
import { JsRunner, type OutputLine } from "@/lib/js-runner";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

interface Result {
    file: string;
    /** The code that ran, to tell when the output is out of date. */
    code: string;
    lines: OutputLine[];
    ms: number;
    failed: boolean;
}

export default function CodeLabPage() {
    const { files, saveFile, removeFile } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [runner] = useState(() => new JsRunner());
    const [selected, setSelected] = useState("");
    const [result, setResult] = useState<Result | null>(null);
    const [running, setRunning] = useState(false);

    useEffect(() => () => runner.reset(), [runner]);

    const active = files.find((f) => f.name === selected) ?? files[0];
    const activeName = active?.name;

    const run = useCallback(async () => {
        const file = useWorkspaceStore.getState().files.find((f) => f.name === activeName);
        if (!file || running) return;
        setRunning(true);
        runner.reset(); // each run starts clean
        const run = await runner.runTimed(file.content);
        setResult({ file: file.name, code: file.content, ...run });
        setRunning(false);
        log("lab", "Code Lab");
    }, [activeName, running, runner, log]);

    const addFile = () => {
        let n = 1;
        while (files.some((f) => f.name === `untitled-${n}.js`)) n++;
        saveFile(`untitled-${n}.js`, "");
        setSelected(`untitled-${n}.js`);
    };

    const failed = result?.failed;
    const status = running
        ? "Running…"
        : !result
            ? "Not run yet"
            : `${result.file} ${failed ? "stopped with an error" : "finished"} after ${Math.round(result.ms)} ms`;
    const outdated = !running && result && (result.file !== activeName || result.code !== active?.content);

    return (
        <div className="space-y-6">
            <PageHeader title="Code lab" description="Write JavaScript and run it in your browser. Files are saved on this device." />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                <section aria-label="Editor" className="min-w-0 space-y-3 lg:col-span-3">
                    <div className="flex items-center gap-1 overflow-x-auto p-0.5">
                        {files.map((file) => (
                            <button
                                key={file.name}
                                type="button"
                                aria-pressed={file.name === activeName}
                                onClick={() => setSelected(file.name)}
                                className={cn(
                                    "h-11 shrink-0 cursor-pointer rounded-[var(--radius-md)] px-3 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9",
                                    file.name === activeName ? "bg-foreground/8 text-foreground" : "text-foreground-muted hover:text-foreground"
                                )}
                            >
                                {file.name}
                            </button>
                        ))}
                        <Button variant="ghost" size="icon" aria-label="New file" onClick={addFile} className="h-11 w-11 shrink-0 sm:h-9 sm:w-9"><Plus className="h-4 w-4" /></Button>
                    </div>
                    {active ? (
                        <>
                            {/* One editor per file, so undo never brings back another file's text. */}
                            <CodeEditor key={active.name} label={`Code in ${active.name}`} value={active.content} onChange={(value) => saveFile(active.name, value)} onRun={run} minHeight="22rem" />
                            <div className="flex flex-wrap items-center gap-2">
                                {running ? (
                                    <Button variant="outline" className="h-11" onClick={() => runner.reset()}><Square className="h-4 w-4" /> Stop</Button>
                                ) : (
                                    <Button className="h-11" onClick={run}><Play className="h-4 w-4" /> Run</Button>
                                )}
                                <span className="text-sm text-foreground-muted max-sm:hidden">or Ctrl/⌘ + Enter</span>
                                <Button
                                    variant="ghost"
                                    className="ml-auto h-11 text-foreground-muted"
                                    onClick={() => {
                                        if (!active.content || window.confirm(`Delete ${active.name}? This cannot be undone.`)) removeFile(active.name);
                                    }}
                                >
                                    <Trash2 className="h-4 w-4" /> Delete file
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="py-12 text-center">
                            <p className="text-base text-foreground">You have no files.</p>
                            <Button className="mt-4 h-11" onClick={addFile}><Plus className="h-4 w-4" /> New file</Button>
                        </div>
                    )}
                </section>

                <section aria-label="Output" className="min-w-0 lg:col-span-2">
                    <div className="flex h-11 flex-wrap items-center justify-between gap-x-3 sm:h-10">
                        <h2 className="text-sm font-semibold text-foreground">Output</h2>
                        <p role="status" className={cn("text-sm", failed && !running ? "text-destructive" : "text-foreground-muted")}>{status}</p>
                    </div>
                    <div className={cn("mt-3 max-h-[32rem] min-h-40 overflow-y-auto rounded-[var(--radius-md)] bg-background-secondary p-4", running && "opacity-60")}>
                        {result?.lines.length ? (
                            <CodeOutput lines={result.lines} />
                        ) : (
                            <p className="text-sm text-foreground-muted">
                                {result ? "The code ran and printed nothing. Use console.log to see a value." : "What your code prints appears here. A run is stopped after 3 seconds, so an endless loop is safe."}
                            </p>
                        )}
                    </div>
                    {outdated && <p className="mt-2 text-sm text-foreground-muted">The code has changed since this output. Run it again to update.</p>}
                </section>
            </div>
        </div>
    );
}
