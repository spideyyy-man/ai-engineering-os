"use client";

import { useEffect, useState } from "react";
import { Play, Plus, Square, X } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CodeOutput } from "@/components/shared/code-output";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JsRunner, type OutputLine } from "@/lib/js-runner";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

export default function CodeLabPage() {
    const { files, saveFile, removeFile } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [runner] = useState(() => new JsRunner());
    const [selected, setSelected] = useState("");
    const [output, setOutput] = useState<OutputLine[] | null>(null);
    const [running, setRunning] = useState(false);

    useEffect(() => () => runner.reset(), [runner]);

    const active = files.find((f) => f.name === selected) ?? files[0];

    const run = async () => {
        if (!active || running) return;
        setRunning(true);
        runner.reset(); // each run starts clean
        setOutput(await runner.run(active.content));
        setRunning(false);
        log("lab", "Code Lab");
    };

    const addFile = () => {
        let n = 1;
        while (files.some((f) => f.name === `untitled-${n}.js`)) n++;
        saveFile(`untitled-${n}.js`, "");
        setSelected(`untitled-${n}.js`);
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Code Lab" description="Write JavaScript and run it in your browser. Files are saved on this device.">
                {running ? (
                    <Button variant="destructive" onClick={() => runner.reset()}><Square className="h-4 w-4" /> Stop</Button>
                ) : (
                    <Button onClick={run} disabled={!active}><Play className="h-4 w-4" /> Run</Button>
                )}
            </PageHeader>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                <Card className="overflow-hidden lg:col-span-3">
                    <div className="flex items-center overflow-x-auto border-b border-border bg-background-secondary">
                        {files.map((file) => (
                            <div key={file.name} className={cn("flex shrink-0 items-center border-r border-border", file.name === active?.name && "bg-surface")}>
                                <button
                                    type="button"
                                    aria-pressed={file.name === active?.name}
                                    onClick={() => setSelected(file.name)}
                                    className="cursor-pointer py-2 pl-3 pr-1 font-mono text-xs text-foreground"
                                >
                                    {file.name}
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Delete ${file.name}`}
                                    onClick={() => {
                                        if (!file.content || window.confirm(`Delete ${file.name}? This cannot be undone.`)) removeFile(file.name);
                                    }}
                                    className="cursor-pointer p-1.5 text-foreground-subtle hover:text-destructive"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                        <button type="button" aria-label="New file" onClick={addFile} className="cursor-pointer p-2 text-foreground-muted hover:text-foreground">
                            <Plus className="h-4 w-4" />
                        </button>
                    </div>
                    {active ? (
                        <textarea
                            aria-label={`Code in ${active.name}`}
                            aria-keyshortcuts="Control+Enter"
                            spellCheck={false}
                            value={active.content}
                            onChange={(e) => saveFile(active.name, e.target.value)}
                            onKeyDown={(e) => {
                                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                                    e.preventDefault();
                                    run();
                                }
                            }}
                            wrap="off"
                            className="block h-96 w-full resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:h-[32rem]"
                        />
                    ) : (
                        <p className="p-6 text-sm text-foreground-muted">No files. Add one with the + button.</p>
                    )}
                </Card>

                <Card className="flex flex-col overflow-hidden lg:col-span-2">
                    <p className="border-b border-border bg-background-secondary px-4 py-2 text-xs font-medium text-foreground-muted">Console</p>
                    <div role="status" className="max-h-[32rem] flex-1 overflow-y-auto p-4">
                        {running ? (
                            <p className="text-sm text-foreground-muted">Running…</p>
                        ) : output?.length ? (
                            <CodeOutput lines={output} />
                        ) : (
                            <p className="text-sm text-foreground-muted">
                                {output ? "Finished with no output." : "Press Run or Ctrl/⌘ + Enter. Runs stop after 3 seconds."}
                            </p>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}
