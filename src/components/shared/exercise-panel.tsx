"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Play, RotateCcw, XCircle } from "lucide-react";
import { CodeOutput } from "@/components/shared/code-output";
import { Markdown } from "@/components/shared/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import type { Exercise } from "@/lib/content/exercises";
import { gradedProgram, readResults, type CheckResult } from "@/lib/exercise";
import { JsRunner, type OutputLine } from "@/lib/js-runner";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

/** A coding exercise that is checked in the browser. */
export function ExercisePanel({ title, exercise }: { title: string; exercise: Exercise }) {
    const solved = useLearnerStore((s) => s.solved.includes(title));
    const solve = useLearnerStore((s) => s.solve);
    const draft = useWorkspaceStore((s) => s.drafts[title]);
    const saveDraft = useWorkspaceStore((s) => s.saveDraft);
    const [runner] = useState(() => new JsRunner());
    const [running, setRunning] = useState(false);
    const [output, setOutput] = useState<OutputLine[]>([]);
    const [results, setResults] = useState<CheckResult[] | null>(null);
    const [showSolution, setShowSolution] = useState(false);

    useEffect(() => () => runner.reset(), [runner]);

    const code = draft ?? exercise.starter;

    const check = async () => {
        if (running) return;
        setRunning(true);
        runner.reset(); // each run starts clean
        const lines = await runner.run(gradedProgram(code, exercise.checks));
        const last = lines.at(-1);
        const graded = last?.level === "result" ? readResults(last.text) : null;
        setOutput(graded ? lines.slice(0, -1) : lines);
        setResults(graded);
        setRunning(false);
        if (graded?.every((r) => r.pass)) solve(title);
    };

    const passed = results?.filter((r) => r.pass).length ?? 0;

    return (
        <section aria-label="Exercise" className="space-y-3 rounded-[var(--radius-lg)] border border-border bg-background-secondary p-4">
            <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">Exercise</h3>
                <Badge variant={solved ? "success" : "secondary"}>{solved ? "Solved" : "JavaScript"}</Badge>
            </div>
            <Markdown>{exercise.task}</Markdown>
            <Textarea
                aria-label="Your code"
                spellCheck={false}
                wrap="off"
                rows={Math.max(6, code.split("\n").length + 1)}
                value={code}
                onChange={(e) => {
                    saveDraft(title, e.target.value);
                    setResults(null);
                }}
                onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                        e.preventDefault();
                        check();
                    }
                }}
                className="font-mono text-xs leading-relaxed"
            />
            <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={check} disabled={running}><Play className="h-3.5 w-3.5" /> {running ? "Checking…" : "Check code"}</Button>
                <Button
                    size="sm"
                    variant="outline"
                    disabled={code === exercise.starter}
                    onClick={() => {
                        saveDraft(title, exercise.starter);
                        setResults(null);
                        setOutput([]);
                    }}
                >
                    <RotateCcw className="h-3.5 w-3.5" /> Start over
                </Button>
                <Button size="sm" variant="ghost" aria-expanded={showSolution} onClick={() => setShowSolution(!showSolution)}>
                    {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {showSolution ? "Hide solution" : "Show solution"}
                </Button>
            </div>
            <div role="status" className="space-y-3">
                {output.length > 0 && <CodeOutput lines={output} />}
                {results && (
                    <>
                        <p className="text-sm font-medium text-foreground">
                            {passed === results.length ? "All checks passed. Well done!" : `${passed} of ${results.length} checks passed.`}
                        </p>
                        <ul className="space-y-2">
                            {results.map((r) => (
                                <li key={r.call} className="flex gap-2 font-mono text-xs text-foreground">
                                    {r.pass ? (
                                        <CheckCircle2 aria-label="Passed" className="h-4 w-4 shrink-0 text-success" />
                                    ) : (
                                        <XCircle aria-label="Failed" className="h-4 w-4 shrink-0 text-destructive" />
                                    )}
                                    <span className="min-w-0 break-words">
                                        {r.call}
                                        {!r.pass && <span className="block text-foreground-muted">expected {r.expected}, got {r.actual}</span>}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
            {showSolution && <Markdown>{`\`\`\`js\n${exercise.solution}\n\`\`\``}</Markdown>}
        </section>
    );
}
