"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Lightbulb, Play, RotateCcw, Undo2, XCircle } from "lucide-react";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import type { Exercise } from "@/lib/content/types";
import type { CheckResult, PythonRun } from "@/lib/exercise";
import { python } from "@/lib/python-runner";
import { cn } from "@/lib/utils";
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
    const [state, setState] = useState<"idle" | "starting" | "checking">("idle");
    const running = state !== "idle";
    const [run, setRun] = useState<PythonRun | null>(null);
    const [edited, setEdited] = useState(false);
    const [erased, setErased] = useState<string | null>(null);
    const [hints, setHints] = useState(0);
    const [solution, setSolution] = useState<"hidden" | "asking" | "shown">("hidden");

    useEffect(() => () => python.leave(), []);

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
            const result = await python.run(code, exercise.checks, () => setState("checking"));
            setRun(result);
            if (result.results?.every((r) => r.pass)) solve(lessonId, title);
        } catch (error) {
            setRun({ output: "", error: (error as Error).message, results: null });
        }
        setState("idle");
    };

    return (
        /* Whoever goes to the editor will want Python soon. A failed download is reported when the code is checked. */
        <section aria-labelledby="lesson-exercise" className="overflow-hidden rounded-[var(--radius-xl)] border-2 border-stage bg-surface" onFocus={() => python.preload(code)}>
            <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-stage/15 px-4 py-4 sm:px-6">
                <h2 id="lesson-exercise" className="scroll-mt-20 text-[1.75rem] font-bold leading-tight tracking-tight text-foreground">Your turn</h2>
                <div className="flex items-center gap-3 text-sm font-medium text-foreground">
                    <span>{solved ? "Solved" : `${exercise.checks.length} checks`}</span>
                    <CheckCells total={exercise.checks.length} results={run?.results} solved={solved && !run} />
                </div>
            </header>
            <Markdown size="lesson" className="px-4 py-5 sm:px-6">{exercise.task}</Markdown>
            <div className="border-y border-border bg-background [&_.cm-gutters]:bg-background!">
                <CodeEditor bare label="Your code" language="python" value={code} onRun={check} onChange={replaceCode} minHeight="12rem" maxHeight="32rem" />
            </div>
            <div className="space-y-5 p-4 sm:px-6 sm:py-5">
                <div className="flex flex-wrap items-center gap-2">
                    <Button onClick={check} disabled={running} className="h-11 min-w-40 px-5 max-sm:w-full"><Play className="h-4 w-4 fill-current" /> {state === "starting" ? "Starting Python…" : state === "checking" ? "Checking…" : "Check code"}</Button>
                    {exercise.hints.length > 0 && (
                        <Button
                            variant="outline"
                            className="h-11 max-sm:flex-1 aria-disabled:cursor-default aria-disabled:opacity-60"
                            aria-disabled={hints === exercise.hints.length}
                            onClick={() => setHints(Math.min(hints + 1, exercise.hints.length))}
                        >
                            <Lightbulb className="h-4 w-4" />
                            {hints === 0 ? "Show a hint" : hints < exercise.hints.length ? `Next hint (${exercise.hints.length - hints} left)` : "No more hints"}
                        </Button>
                    )}
                    <Button
                        variant={exercise.hints.length > 0 ? "ghost" : "outline"}
                        className="h-11 max-sm:flex-1"
                        aria-expanded={solution !== "hidden"}
                        onClick={() => setSolution(solution !== "hidden" ? "hidden" : tried ? "shown" : "asking")}
                    >
                        {solution === "shown" ? "Hide solution" : solved ? "See a solution" : "Show solution"}
                    </Button>
                    {erased !== null ? (
                        <Button variant="ghost" className="h-11" onClick={() => replaceCode(erased)}><Undo2 className="h-4 w-4" /> Bring my code back</Button>
                    ) : code !== exercise.starter && (
                        <Button
                            variant="ghost"
                            className="h-11"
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

                <div role="status" className="empty:mb-0">{run && <RunSummary run={run} edited={edited} />}</div>
                {run?.results && <Results results={run.results} />}

                <ol aria-live="polite" aria-label="Hints" className="space-y-3 empty:hidden">
                    {exercise.hints.slice(0, hints).map((hint, i) => (
                        <li key={i} className="animate-rise rounded-[var(--radius-md)] bg-stage/10 px-4 py-3">
                            <p className="font-display font-semibold text-foreground">Hint {i + 1}</p>
                            <Markdown className="text-base text-foreground/90">{hint}</Markdown>
                        </li>
                    ))}
                </ol>

                {solution === "asking" && (
                    <div className="space-y-3 rounded-[var(--radius-md)] bg-background-secondary p-4">
                        <p className="text-[0.9375rem] text-foreground">Try it once first. An attempt that fails still helps you remember the answer.</p>
                        <div className="flex flex-wrap gap-2">
                            <Button variant="outline" className="h-11" onClick={() => setSolution("hidden")}>Keep trying</Button>
                            <Button variant="ghost" className="h-11" onClick={() => setSolution("shown")}>Show it anyway</Button>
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
        </section>
    );
}

/** One cell for each check: empty, passed or failed. */
function CheckCells({ total, results, solved }: { total: number; results?: CheckResult[] | null; solved: boolean }) {
    return (
        <span aria-hidden className="flex flex-wrap gap-1">
            {Array.from({ length: total }, (_, i) => {
                const pass = results ? results[i].pass : solved || undefined;
                return <span key={`${i}-${pass}`} className={cn("h-5 w-5 rounded-[var(--radius-xs)]", pass === undefined ? "border-2 border-stage/60" : cn("animate-pop", pass ? "bg-success" : "bg-destructive"))} style={{ "--i": i * 4 } as React.CSSProperties} />;
            })}
        </span>
    );
}

function RunSummary({ run: { output, error, results }, edited }: { run: PythonRun; edited: boolean }) {
    const passed = results?.filter((r) => r.pass).length;
    const success = !!results && passed === results.length;
    const noReturn = results?.some((r) => r.actual === "None" && r.expected !== "None");
    return (
        <div className="space-y-3">
            <p className="flex items-start gap-2 text-lg font-semibold text-foreground">
                {success ? <CheckCircle2 className="animate-pop mt-1 h-5 w-5 shrink-0 text-success" /> : <XCircle className="mt-1 h-5 w-5 shrink-0 text-destructive" />}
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
