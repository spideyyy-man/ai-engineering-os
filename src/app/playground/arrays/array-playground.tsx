"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square, Undo2 } from "lucide-react";
import { Grid, Picture } from "@/components/labs/cells";
import { PageHeader } from "@/components/layout/page-header";
import { CodeOutput } from "@/components/shared/code-output";
import { CodeEditor } from "@/components/shared/lazy-code-editor";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import type { ArrayView } from "@/lib/exercise";
import type { OutputLine } from "@/lib/js-runner";
import { python } from "@/lib/python-runner";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { IDEAS, type ArrayExperiment } from "./experiments";
import { IdeaPicture } from "./idea-pictures";

const DRAFT = "playground/arrays";
const BLANK = "import numpy as np\n\n";
const KEPT = 6;

const ideaOf = (experiment?: ArrayExperiment) => IDEAS.find((i) => experiment && i.experiments.includes(experiment));
const byCode = (code: string) =>
    IDEAS.flatMap((i) => i.experiments).find((e) => e.code === code || e.tries.some(([from, to]) => e.code.replace(from, to) === code));

interface Run {
    number: number;
    title: string;
    code: string;
    lines: OutputLine[];
    arrays: ArrayView[];
}

export function ArrayPlayground() {
    /* The code in progress is saved in the browser. */
    const mounted = useMounted();
    return (
        <div className="space-y-6">
            <PageHeader title="Array playground" description="Write NumPy, run it, and see every number as a cell: blue is below zero, orange is above. Change something and run it again." />
            {mounted ? <Playground /> : <Skeleton className="h-96 w-full" />}
        </div>
    );
}

function Playground() {
    const saveDraft = useWorkspaceStore((s) => s.saveDraft);
    const code = useWorkspaceStore((s) => s.drafts[DRAFT]) ?? IDEAS[0].experiments[0].code;
    const log = useLearnerStore((s) => s.log);
    const [experiment, setExperiment] = useState(() => byCode(code));
    const [idea, setIdea] = useState(() => ideaOf(experiment) ?? IDEAS[0]);
    /** The learner's own code that an experiment took the place of. */
    const [replaced, setReplaced] = useState<{ code: string; experiment?: ArrayExperiment }>();
    const [runs, setRuns] = useState<Run[]>([]);
    const [waiting, setWaiting] = useState(0);
    const [starting, setStarting] = useState(false);
    const count = useRef(0);
    const results = useRef<HTMLElement>(null);

    useEffect(() => () => python.leave(), []);

    /** Each run starts clean, so a result depends only on the code beside it. */
    const run = async (source = code, title = experiment?.title ?? "Your own code") => {
        setWaiting((n) => n + 1);
        setStarting(true);
        const { lines, arrays } = await python.runTimed(source, { onReady: () => setStarting(false) });
        const number = ++count.current;
        setRuns((all) => [{ number, title, code: source, lines, arrays }, ...all].slice(0, KEPT));
        setWaiting((n) => n - 1);
        log("lab", "Array playground");
        /* On a phone the result is below the code. */
        if (window.matchMedia("(width < 64rem)").matches) results.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    };

    const load = (source: string, next?: ArrayExperiment) => {
        if (!byCode(code) && code.trim() !== BLANK.trim() && code.trim()) setReplaced({ code, experiment });
        saveDraft(DRAFT, source);
        setExperiment(next);
        if (next) void run(source, next.title);
    };

    return (
        <>
            <section aria-label="Ready experiments" className="space-y-3">
                <div role="group" aria-label="Idea" className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
                    {IDEAS.map((i) => (
                        <button
                            key={i.name}
                            type="button"
                            aria-pressed={i === idea}
                            onClick={() => setIdea(i)}
                            className={cn(
                                "group flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border p-2 text-left text-sm font-medium transition-colors xl:flex-col xl:items-start",
                                i === idea ? "border-accent bg-accent/10 text-accent" : "border-border bg-surface text-foreground hover:border-border-hover"
                            )}
                        >
                            <IdeaPicture name={i.name} />
                            {i.name}
                        </button>
                    ))}
                </div>
                <p className="text-base text-foreground-muted">{idea.about}</p>
                <div role="group" aria-label={`Experiments: ${idea.name}`} className="flex flex-wrap gap-2">
                    {idea.experiments.map((e) => (
                        <Button key={e.title} variant="outline" aria-pressed={e === experiment} onClick={() => load(e.code, e)} className={cn("max-sm:h-11 max-sm:w-full max-sm:justify-start", e === experiment && "border-accent text-accent")}>
                            <Play aria-hidden className="h-3.5 w-3.5 fill-current" /> {e.title}
                        </Button>
                    ))}
                    <Button variant="ghost" className="max-sm:h-11" onClick={() => load(BLANK)}>Start from nothing</Button>
                    {replaced && (
                        <Button
                            variant="ghost"
                            className="max-sm:h-11"
                            onClick={() => {
                                saveDraft(DRAFT, replaced.code);
                                setExperiment(replaced.experiment);
                                setReplaced(undefined);
                            }}
                        >
                            <Undo2 className="h-4 w-4" /> Bring my code back
                        </Button>
                    )}
                </div>
            </section>

            <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-2">
                <section aria-label="Code" className="min-w-0 space-y-5 self-start lg:sticky lg:top-6">
                    <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface" onFocus={() => python.preload(code)}>
                        <CodeEditor bare label="NumPy code" language="python" value={code} onChange={(value) => saveDraft(DRAFT, value)} onRun={() => run()} minHeight="11rem" maxHeight="26rem" />
                        <div className="flex items-center gap-3 border-t border-border bg-background-secondary px-3 py-2.5">
                            {waiting
                                ? <Button size="lg" variant="outline" onClick={() => python.stop()}><Square className="h-4 w-4" /> Stop</Button>
                                : <Button size="lg" onClick={() => run()}><Play className="h-4 w-4 fill-current" /> Run</Button>}
                            <p role="status" className="text-sm text-foreground-muted">
                                {waiting ? (starting ? "Starting Python…" : "Running…") : <span className="max-sm:hidden pointer-coarse:hidden">or Ctrl/⌘ + Enter</span>}
                            </p>
                        </div>
                    </div>
                    {experiment ? (
                        <div className="space-y-3">
                            <h2 className="text-balance text-xl font-bold leading-snug text-foreground">{experiment.question}</h2>
                            <p className="text-sm text-foreground-muted">Change the code yourself, or put one of these in its place:</p>
                            <div className="flex flex-wrap gap-2">
                                {experiment.tries.map(([from, to]) => {
                                    const changed = experiment.code.replace(from, to);
                                    return (
                                        <button
                                            key={to}
                                            type="button"
                                            aria-pressed={changed === code}
                                            onClick={() => load(changed, experiment)}
                                            className={cn(
                                                "min-h-11 max-w-full cursor-pointer rounded-[var(--radius-sm)] border px-3 py-1.5 text-left font-mono text-[0.8125rem] transition-colors [overflow-wrap:anywhere] sm:min-h-9",
                                                changed === code ? "border-accent bg-accent/10 text-accent" : "border-border bg-surface text-foreground hover:border-border-hover"
                                            )}
                                        >
                                            {to.trim()}
                                        </button>
                                    );
                                })}
                            </div>
                            <details key={experiment.title}>
                                <summary className="flex min-h-11 w-fit cursor-pointer items-center text-sm font-medium text-accent underline-offset-4 hover:underline">Compare with an answer</summary>
                                <p className="max-w-[60ch] text-base leading-relaxed text-foreground">{experiment.answer}</p>
                            </details>
                        </div>
                    ) : (
                        <p className="max-w-[60ch] text-base text-foreground-muted">
                            This page is yours. End with a name to draw it, or with several to compare them: <code className="font-mono text-sm text-foreground">a, b, a + b</code>.
                        </p>
                    )}
                </section>

                <section ref={results} aria-label="Results" className="min-w-0 scroll-mt-4 space-y-4">
                    {runs.length === 0 && (
                        <div className="flex h-full min-h-64 flex-col items-center justify-center gap-5 rounded-[var(--radius-lg)] border-2 border-dashed border-border p-6 text-center">
                            <Picture width={150} height={90} className="max-w-52">
                                <Grid rows={[0, 1, 2].map(() => Array(5).fill(0))} labels={[0, 1, 2].map(() => Array(5).fill("?"))} x={4} y={4} size={24} />
                            </Picture>
                            <p className="max-w-[36ch] text-base text-foreground-muted">
                                {waiting ? "Python is starting. This takes a few seconds the first time." : "What do you think this code makes? Decide, then run it. The last few results stay here, so you can compare."}
                            </p>
                        </div>
                    )}
                    {runs.map((r, i) => <Result key={r.number} run={r} before={runs[i + 1]} latest={i === 0} faded={i === 0 && waiting > 0} onReuse={r.code === code ? undefined : () => load(r.code, byCode(r.code))} />)}
                </section>
            </div>
        </>
    );
}

function Result({ run, before, latest, faded, onReuse }: { run: Run; before?: Run; latest: boolean; faded: boolean; onReuse?: () => void }) {
    /* Against the run before, when it tried the same thing: only what is new. */
    const earlier = before?.title === run.title ? before.code.split("\n") : undefined;
    const changed = earlier && run.code.split("\n").filter((line) => line.trim() && !earlier.includes(line));
    const small = run.arrays.every((a) => a.shape.at(-1)! <= 6);
    return (
        <article aria-label={`Run ${run.number}: ${run.title}`} className={cn("rounded-[var(--radius-lg)] border bg-surface transition-opacity", latest ? "animate-rise border-border-hover" : "border-border", faded && "opacity-60")}>
            <header className="flex min-h-12 items-center justify-between gap-3 border-b border-border py-1.5 pl-4 pr-2">
                <h2 className={cn("min-w-0 text-foreground", latest ? "text-lg font-bold" : "text-base font-medium")}>
                    <span className="font-normal tabular-nums text-foreground-muted">{run.number}</span> {run.title}
                </h2>
                {onReuse && <Button size="sm" variant="ghost" className="shrink-0 text-foreground-muted" onClick={onReuse}>Use this code</Button>}
            </header>
            <div className="space-y-4 p-4">
                {!!changed?.length && <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-background-secondary px-3 py-2 font-mono text-[0.8125rem] leading-relaxed text-foreground">{changed.join("\n")}</pre>}
                <div className={cn(latest && small && "sm:[zoom:1.2]")}><CodeOutput lines={run.lines} arrays={run.arrays} code={run.code} /></div>
                {run.lines.length === 0 && <p className="text-base text-foreground-muted">It ran and gave nothing to show. End with a name, such as <code className="font-mono">a</code>, to draw it.</p>}
            </div>
        </article>
    );
}
