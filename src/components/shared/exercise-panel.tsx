"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Lightbulb, Play, RotateCcw, Undo2, XCircle } from "lucide-react";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import type { Exercise } from "@/lib/content/types";
import type { CheckResult, PythonRun } from "@/lib/exercise";
import { PythonRunner } from "@/lib/python-runner";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

/** A coding exercise that is checked in the browser. */
export function ExercisePanel({ lessonId, title, exercise }: { lessonId: string; title: string; exercise: Exercise }) {
    const mounted = useMounted();
    const solved = useLearnerStore((s) => s.solved.includes(lessonId)) && mounted;
    const solve = useLearnerStore((s) => s.solve);
    /* Drafts under the plain ID are JavaScript, from before the exercises used Python. */
    const draftId = `${lessonId}.py`;
    const draft = useWorkspaceStore((s) => s.drafts[draftId]);
    const saveDraft = useWorkspaceStore((s) => s.saveDraft);
    const [runner] = useState(() => new PythonRunner());
    const [state, setState] = useState<"idle" | "starting" | "checking">("idle");
    const running = state !== "idle";
    const [run, setRun] = useState<PythonRun | null>(null);
    const [edited, setEdited] = useState(false);
    const [erased, setErased] = useState<string | null>(null);
    const [hints, setHints] = useState(0);
    const [solution, setSolution] = useState<"hidden" | "asking" | "shown">("hidden");

    useEffect(() => () => runner.stop(), [runner]);

    const code = (mounted ? draft : undefined) ?? exercise.starter;
    const tried = run !== null || solved;

    const replaceCode = (value: string) => {
        saveDraft(draftId, value);
        setErased(null);
        setEdited(true);
    };

    const check = async () => {
        if (running) return;
        setState("starting");
        setEdited(false);
        try {
            await runner.load();
            setState("checking");
            const result = await runner.run(code, exercise.checks);
            setRun(result);
            if (result.results?.every((r) => r.pass)) solve(lessonId, title);
        } catch (error) {
            setRun({ output: "", error: (error as Error).message, results: null });
        }
        setState("idle");
    };

    return (
        /* Whoever goes to the editor will want Python soon. A failed download is reported when the code is checked. */
        <div className="space-y-4" onFocus={() => void runner.load().catch(() => {})}>
            <Markdown size="lesson">{exercise.task}</Markdown>
            <CodeEditor label="Your code" language="python" value={code} onRun={check} onChange={replaceCode} minHeight="12rem" maxHeight="32rem" />
            <div className="flex flex-wrap items-center gap-2">
                <Button onClick={check} disabled={running} className="max-sm:h-11 max-sm:w-full"><Play className="h-4 w-4" /> {state === "starting" ? "Starting Python…" : state === "checking" ? "Checking…" : "Check code"}</Button>
                {exercise.hints.length > 0 && (
                    <Button
                        variant="outline"
                        className="max-sm:h-11 max-sm:flex-1 aria-disabled:cursor-default aria-disabled:opacity-60"
                        aria-disabled={hints === exercise.hints.length}
                        onClick={() => setHints(Math.min(hints + 1, exercise.hints.length))}
                    >
                        <Lightbulb className="h-4 w-4" />
                        {hints === 0 ? "Show a hint" : hints < exercise.hints.length ? `Next hint (${exercise.hints.length - hints} left)` : "No more hints"}
                    </Button>
                )}
                <Button
                    variant={exercise.hints.length > 0 ? "ghost" : "outline"}
                    className="max-sm:h-11 max-sm:flex-1"
                    aria-expanded={solution !== "hidden"}
                    onClick={() => setSolution(solution !== "hidden" ? "hidden" : tried ? "shown" : "asking")}
                >
                    {solution === "shown" ? "Hide solution" : solved ? "See a solution" : "Show solution"}
                </Button>
                {erased !== null ? (
                    <Button variant="ghost" className="max-sm:h-11" onClick={() => replaceCode(erased)}><Undo2 className="h-4 w-4" /> Bring my code back</Button>
                ) : code !== exercise.starter && (
                    <Button
                        variant="ghost"
                        className="max-sm:h-11"
                        onClick={() => {
                            replaceCode(exercise.starter);
                            setErased(code);
                            setRun(null);
                        }}
                    >
                        <RotateCcw className="h-4 w-4" /> Start over
                    </Button>
                )}
            </div>

            <div role="status">{run && <RunSummary run={run} edited={edited} />}</div>
            {run?.results && <Results results={run.results} />}

            <ol aria-live="polite" aria-label="Hints" className="space-y-3 empty:hidden">
                {exercise.hints.slice(0, hints).map((hint, i) => (
                    <li key={i} className="border-l-2 border-border-hover pl-4">
                        <p className="text-sm font-medium text-foreground">Hint {i + 1}</p>
                        <Markdown className="text-[0.9375rem]">{hint}</Markdown>
                    </li>
                ))}
            </ol>

            {solution === "asking" && (
                <div className="space-y-3 border-l-2 border-border-hover pl-4">
                    <p className="text-[0.9375rem] text-foreground">Try it once first. An attempt that fails still helps you remember the answer.</p>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" className="max-sm:h-11" onClick={() => setSolution("hidden")}>Keep trying</Button>
                        <Button variant="ghost" className="max-sm:h-11" onClick={() => setSolution("shown")}>Show it anyway</Button>
                    </div>
                </div>
            )}
            {solution === "shown" && (
                <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">One possible solution</p>
                    <Markdown>{`\`\`\`python\n${exercise.solution}\n\`\`\``}</Markdown>
                </div>
            )}
        </div>
    );
}

function RunSummary({ run: { output, error, results }, edited }: { run: PythonRun; edited: boolean }) {
    const passed = results?.filter((r) => r.pass).length;
    const success = !!results && passed === results.length;
    const noReturn = results?.some((r) => r.actual === "None" && r.expected !== "None");
    return (
        <div className="space-y-3">
            <p className="flex items-start gap-2 font-medium text-foreground">
                {success ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />}
                <span>
                    {!results ? "Your code stopped before the checks could run." : success ? `Solved. All ${results.length} checks pass.` : `${passed} of ${results.length} checks pass.`}
                    {noReturn && <span className="block text-sm font-normal text-foreground-muted">Your code gave <code className="font-mono">None</code>. Is a <code className="font-mono">return</code> missing?</span>}
                    {edited && <span className="block text-sm font-normal text-foreground-muted">You have changed the code since. Check it again.</span>}
                </span>
            </p>
            {error && <pre className="overflow-x-auto whitespace-pre-wrap rounded-[var(--radius-md)] bg-background-secondary p-3 font-mono text-[0.8125rem] text-destructive">{error}</pre>}
            {output && (
                <div className="rounded-[var(--radius-md)] bg-background-secondary p-3">
                    <p className="mb-1 text-xs text-foreground-muted">Printed by your code</p>
                    <pre className="max-h-64 overflow-auto whitespace-pre-wrap font-mono text-[0.8125rem] text-foreground">{output}</pre>
                </div>
            )}
        </div>
    );
}

function Results({ results }: { results: CheckResult[] }) {
    return (
        <ul className="divide-y divide-border border-y border-border font-mono text-[0.8125rem] text-foreground">
            {results.map((r, i) => (
                <li key={i} className="flex gap-3 py-2.5">
                    {r.pass ? (
                        <CheckCircle2 aria-label="Passes" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    ) : (
                        <XCircle aria-label="Fails" className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                    )}
                    <div className="min-w-0 flex-1 space-y-1.5 [overflow-wrap:anywhere]">
                        <p>{r.call}</p>
                        {!r.pass && (
                            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                                <dt className="font-sans text-foreground-muted">Expected</dt>
                                <dd className="text-success">{r.expected}</dd>
                                <dt className="font-sans text-foreground-muted">Your code gave</dt>
                                <dd className="text-destructive">{r.actual}</dd>
                            </dl>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}
