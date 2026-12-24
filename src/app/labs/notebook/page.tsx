"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Code2, FileText, Play, RotateCcw, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CodeOutput } from "@/components/shared/code-output";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { JsRunner } from "@/lib/js-runner";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore, type Cell } from "@/stores/workspace-store";

export default function NotebookPage() {
    const { cells, addCell, updateCell, moveCell, removeCell } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [runner] = useState(() => new JsRunner());
    const [busy, setBusy] = useState(false);
    const [editing, setEditing] = useState<string | null>(null);

    useEffect(() => () => runner.reset(), [runner]);

    const run = async (targets: Cell[]) => {
        if (busy) return;
        setBusy(true);
        for (const cell of targets) {
            if (cell.type === "code") updateCell(cell.id, { output: await runner.run(cell.source) });
        }
        setBusy(false);
        setEditing(null);
        if (targets.some((c) => c.type === "code")) log("lab", "Notebook");
    };

    const restart = () => {
        runner.reset();
        cells.forEach((c) => updateCell(c.id, { output: [] }));
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Notebook" description="Notes and JavaScript cells that share variables. Shift + Enter runs a cell.">
                <div className="flex gap-2">
                    <Button variant="outline" onClick={restart}><RotateCcw className="h-4 w-4" /> Restart</Button>
                    <Button onClick={() => { runner.reset(); run(cells); }} disabled={busy}><Play className="h-4 w-4" /> Run all</Button>
                </div>
            </PageHeader>

            <div className="space-y-3">
                {cells.map((cell, i) => {
                    const isCode = cell.type === "code";
                    const showEditor = isCode || editing === cell.id || !cell.source;
                    const name = `${isCode ? "Code" : "Text"} cell ${i + 1}`;
                    return (
                        <Card key={cell.id} role="group" aria-label={name} className="space-y-3 p-3">
                            <div className="flex items-center gap-1 text-xs text-foreground-muted">
                                <span className="mr-auto">{name}</span>
                                {isCode ? (
                                    <Button size="icon-sm" variant="ghost" aria-label={`Run cell ${i + 1}`} disabled={busy} onClick={() => run([cell])}><Play className="h-3.5 w-3.5" /></Button>
                                ) : (
                                    <Button size="sm" variant="ghost" onClick={() => setEditing(editing === cell.id ? null : cell.id)}>{editing === cell.id ? "Done" : "Edit"}</Button>
                                )}
                                <Button size="icon-sm" variant="ghost" aria-label={`Move cell ${i + 1} up`} disabled={i === 0} onClick={() => moveCell(cell.id, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
                                <Button size="icon-sm" variant="ghost" aria-label={`Move cell ${i + 1} down`} disabled={i === cells.length - 1} onClick={() => moveCell(cell.id, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
                                <Button
                                    size="icon-sm"
                                    variant="ghost"
                                    aria-label={`Delete cell ${i + 1}`}
                                    onClick={() => {
                                        if (!cell.source || window.confirm(`Delete cell ${i + 1}? This cannot be undone.`)) removeCell(cell.id);
                                    }}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                            {showEditor ? (
                                <Textarea
                                    aria-label={`${name} source`}
                                    spellCheck={!isCode}
                                    rows={Math.max(2, cell.source.split("\n").length)}
                                    wrap={isCode ? "off" : "soft"}
                                    value={cell.source}
                                    onChange={(e) => {
                                        if (!isCode) setEditing(cell.id);
                                        updateCell(cell.id, { source: e.target.value });
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.shiftKey && e.key === "Enter") {
                                            e.preventDefault();
                                            run([cell]);
                                        }
                                    }}
                                    className="font-mono text-xs leading-relaxed"
                                />
                            ) : (
                                <Markdown className="px-1">{cell.source}</Markdown>
                            )}
                            {cell.output.length > 0 && (
                                <div role="status" className="rounded-[var(--radius-md)] bg-background-secondary p-3"><CodeOutput lines={cell.output} /></div>
                            )}
                        </Card>
                    );
                })}
            </div>

            <div className="flex gap-2">
                <Button variant="outline" onClick={() => addCell("code")}><Code2 className="h-4 w-4" /> Add code</Button>
                <Button variant="outline" onClick={() => addCell("markdown")}><FileText className="h-4 w-4" /> Add text</Button>
            </div>
        </div>
    );
}
