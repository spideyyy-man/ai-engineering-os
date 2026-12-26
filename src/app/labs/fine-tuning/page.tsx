"use client";

import { useCallback, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { FilterChips } from "@/components/shared/filter-chips";
import { BoundaryMap } from "@/components/labs/boundary-map";
import { Experiments, ExperimentsLink, type Experiment } from "@/components/labs/experiments";
import { LineChart } from "@/components/labs/line-chart";
import { useTuning } from "@/components/labs/use-tuning";
import { Button } from "@/components/ui/button";
import { BASE_STEPS, TUNE_STEPS, WIDTH, type Scores, type Settings } from "@/lib/labs/tuning";
import { useLearnerStore } from "@/stores/learner-store";

const TASKS = { "Same rule, new place": "moved", "New rule, same place": "corners" } as const;
const RANKS = ["1", "2", "4", "8"] as const;
const REPLAY = { None: 0, "A quarter": 0.25, Half: 0.5 } as const;
const SHOWN = ["Task A", "Task B", "Both"] as const;

const FULL_PARAMETERS = 2 * WIDTH + WIDTH + 2 * (WIDTH * WIDTH + WIDTH) + WIDTH + 1;
/** Two adapters, each with a matrix down to the rank and one back up. */
const loraParameters = (rank: number) => 2 * 2 * WIDTH * rank;

const percent = (v: number) => `${Math.round(v * 100)}%`;
const keyOf = <T extends string, V>(options: Record<T, V>, value: V) => (Object.keys(options) as T[]).find((key) => options[key] === value)!;

function Setting({ name, help, children }: { name: string; help: string; children: React.ReactNode }) {
    return (
        <div>
            <p className="text-sm font-medium text-foreground">{name}</p>
            <p className="mb-2 mt-0.5 text-sm text-foreground-muted">{help}</p>
            {children}
        </div>
    );
}

function Results({ parameters, scores }: { parameters: string; scores: Scores | null }) {
    const rows = [
        ["Parameters trained", parameters],
        ["Correct on task A", scores ? percent(scores.a.accuracy) : "–"],
        ["Correct on task B", scores ? percent(scores.b.accuracy) : "–"],
    ];
    return (
        <dl className="mt-2 text-sm">
            {rows.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-2 py-0.5">
                    <dt className="text-foreground-muted">{name}</dt>
                    <dd className="font-medium tabular-nums text-foreground">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export default function FineTuningLabPage() {
    const log = useLearnerStore((s) => s.log);
    const [settings, setSettings] = useState<Settings>({ task: "moved", rank: 4, replay: 0 });
    const [seed, setSeed] = useState(3);
    const [shown, setShown] = useState<(typeof SHOWN)[number]>("Both");
    const [adapterOn, setAdapterOn] = useState(true);
    const onDone = useCallback(() => log("lab", "Fine-Tuning Lab"), [log]);
    const { view, running, setRunning, start, reset } = useTuning(settings, seed, onDone);

    const phase = view?.phase ?? "base";
    const last = view?.history.at(-1);
    const base = view && { a: view.base.a, b: view.base.b };
    const showAdapter = adapterOn && view?.lora;

    const change = (patch: Partial<Settings>) => {
        const next = { ...settings, ...patch };
        setSettings(next);
        if (patch.task) setShown(patch.task === "moved" ? "Both" : "Task B");
        reset(next.task);
    };

    const run = (next: Settings) => {
        setSettings(next);
        setShown(next.task === "moved" ? "Both" : "Task B");
        setAdapterOn(true);
        start(next);
        if (window.innerWidth < 1024) document.getElementById("maps")?.scrollIntoView();
    };

    const newSeed = () => {
        setSeed(seed + 1);
        setRunning(true);
    };

    const points = view ? [...(shown !== "Task B" ? view.testA : []), ...(shown !== "Task A" ? view.testB : [])] : [];

    const status = {
        base: `Training the base model on task A: step ${view?.step ?? 0} of ${BASE_STEPS}.`,
        ready: "The base model knows task A. Now teach it task B.",
        tuning: `${running ? "Fine-tuning" : "Paused"}: step ${view?.step ?? 0} of ${TUNE_STEPS}.`,
        done: `Finished ${TUNE_STEPS} steps. Compare how each model does on both tasks.`,
    }[phase];

    const experiments: Experiment[] = [
        {
            title: "Watch it forget",
            text: "Train on task B alone. Both methods learn it, and both drop to about 50% on task A, which is no better than guessing. Then switch the adapter off: task A comes back at once, because LoRA never changed the base weights.",
            action: "Train on task B only",
            onTry: () => run({ task: "moved", rank: 4, replay: 0 }),
        },
        {
            title: "Remind it of the old task",
            text: "Fill half of every batch with task A examples. Now both tasks stay above 90%. Mixing in old data is a common, simple cure for forgetting.",
            action: "Mix in half old examples",
            onTry: () => run({ task: "moved", rank: 4, replay: 0.5 }),
        },
        {
            title: "Ask for the impossible",
            text: "The new rule gives other answers for the same points. With half old examples, neither method gets both tasks right: no training setting can fix data that disagrees with itself.",
            action: "Mix two rules that disagree",
            onTry: () => run({ task: "corners", rank: 4, replay: 0.5 }),
        },
        {
            title: "Shrink the adapter",
            text: `Rank 1 trains only ${loraParameters(1)} numbers. Watch the first 100 steps of the loss, then try rank 8. The small adapter starts more slowly, but on a problem this easy it still gets there.`,
            action: "Try rank 1",
            onTry: () => run({ task: "corners", rank: 1, replay: 0 }),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader title="Fine-tuning lab" description="Teach a trained network something new in two ways, and see what it costs. The training is real and runs in your browser." />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
                    <section aria-label="Settings" className="space-y-5">
                        <ExperimentsLink />
                        <Setting name="Task B" help="What the model has to learn next.">
                            <FilterChips label="Task B" options={Object.keys(TASKS) as (keyof typeof TASKS)[]} value={keyOf(TASKS, settings.task)} onChange={(name) => change({ task: TASKS[name] })} />
                        </Setting>
                        <Setting name="LoRA rank" help="A higher rank gives the adapter more parameters.">
                            <FilterChips label="LoRA rank" options={RANKS} value={String(settings.rank) as (typeof RANKS)[number]} onChange={(rank) => change({ rank: Number(rank) })} />
                        </Setting>
                        <Setting name="Old examples in each batch" help="How much task A data to mix in.">
                            <FilterChips label="Old examples in each batch" options={Object.keys(REPLAY) as (keyof typeof REPLAY)[]} value={keyOf(REPLAY, settings.replay)} onChange={(name) => change({ replay: REPLAY[name] })} />
                        </Setting>
                        <div className="flex flex-wrap gap-2">
                            {phase === "tuning" ? (
                                <Button className="h-11" onClick={() => setRunning(!running)}>
                                    {running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Continue</>}
                                </Button>
                            ) : (
                                <Button className="h-11" disabled={phase === "base"} onClick={() => run(settings)}>
                                    <Play className="h-4 w-4" /> {phase === "done" ? "Train again" : "Train on task B"}
                                </Button>
                            )}
                            <Button variant="outline" className="h-11" disabled={phase === "base" || phase === "ready"} onClick={() => reset(settings.task)}>
                                <RotateCcw className="h-4 w-4" /> Reset
                            </Button>
                        </div>
                        <p className="text-sm text-foreground-muted">
                            Seed {seed}: the same seed and settings always give the same result.{" "}
                            <button type="button" onClick={newSeed} className="min-h-11 cursor-pointer text-accent underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-0">
                                Start over with new data
                            </button>
                        </p>
                    </section>

                <div className="min-w-0 space-y-8 lg:row-span-2">
                    <section id="maps" aria-label="Models" className="scroll-mt-4">
                        <p role="status" className="text-base text-foreground">{status}</p>
                        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-foreground-muted">
                            <FilterChips label="Points shown" options={SHOWN} value={shown} onChange={setShown} />
                            <span>● class 1, on green &ensp; ◇ class 0, on plain</span>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
                            <div className="max-sm:col-span-2 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-4">
                                <h2 className="mb-2 text-sm font-semibold text-foreground max-sm:col-span-2">Base model</h2>
                                <BoundaryMap grid={view?.base.grid ?? null} points={points} label="Predictions of the base model, with the test points on top" />
                                <Results parameters="–" scores={base} />
                            </div>
                            <div>
                                <h2 className="mb-2 text-sm font-semibold text-foreground">Full fine-tuning</h2>
                                <BoundaryMap grid={view?.full?.grid ?? view?.base.grid ?? null} points={points} label="Predictions after full fine-tuning, with the test points on top" />
                                <Results parameters={FULL_PARAMETERS.toLocaleString("en-GB")} scores={last?.full ?? base} />
                            </div>
                            <div>
                                <h2 className="mb-2 text-sm font-semibold text-foreground">LoRA, rank {settings.rank}</h2>
                                <BoundaryMap grid={(showAdapter && showAdapter.grid) || (view?.base.grid ?? null)} points={points} label={`Predictions of the LoRA model with its adapter ${adapterOn ? "on" : "off"}, with the test points on top`} />
                                <Results parameters={loraParameters(settings.rank).toLocaleString("en-GB")} scores={(showAdapter && last?.lora) || base} />
                                <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
                                    <input type="checkbox" checked={adapterOn} disabled={!view?.lora} onChange={(e) => setAdapterOn(e.target.checked)} className="h-4 w-4 accent-accent" />
                                    Use the adapter
                                </label>
                            </div>
                        </div>
                    </section>

                    <section aria-label="Training curves" className="grid grid-cols-1 gap-8 xl:grid-cols-2">
                        <LineChart
                            title="Loss on task B (log scale, lower is better)"
                            xLabel="Step"
                            xs={view?.history.map((h) => h.step) ?? []}
                            xMax={TUNE_STEPS}
                            ticks={[0.001, 0.01, 0.1, 1, 10]}
                            log
                            format={(v) => (v < 0.01 ? v.toFixed(3) : v < 1 ? v.toFixed(2) : v.toFixed(v < 10 ? 1 : 0))}
                            series={[
                                { name: "LoRA", color: 1, values: view?.history.map((h) => h.lora.b.loss) ?? [] },
                                { name: "Full", color: 2, values: view?.history.map((h) => h.full.b.loss) ?? [] },
                            ]}
                        />
                        <LineChart
                            title="Correct on task A (what it still remembers)"
                            xLabel="Step"
                            xs={view?.history.map((h) => h.step) ?? []}
                            xMax={TUNE_STEPS}
                            ticks={[0, 0.25, 0.5, 0.75, 1]}
                            format={percent}
                            series={[
                                { name: "LoRA", color: 1, values: view?.history.map((h) => h.lora.a.accuracy) ?? [] },
                                { name: "Full", color: 2, values: view?.history.map((h) => h.full.a.accuracy) ?? [] },
                            ]}
                        />
                    </section>

                    <details className="text-sm">
                        <summary className="flex min-h-11 cursor-pointer items-center text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Show the curves as a table</summary>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[30rem] text-right tabular-nums">
                                <thead className="text-foreground-muted">
                                    <tr>
                                        {["Step", "Loss B, LoRA", "Loss B, full", "Task A, LoRA", "Task A, full"].map((h) => <th key={h} scope="col" className="py-1.5 pl-3 font-medium">{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {view?.history.filter((h) => h.step % 50 === 0).map((h) => (
                                        <tr key={h.step} className="border-t border-border">
                                            <th scope="row" className="py-1.5 pl-3 font-normal">{h.step}</th>
                                            <td className="pl-3">{h.lora.b.loss.toFixed(3)}</td>
                                            <td className="pl-3">{h.full.b.loss.toFixed(3)}</td>
                                            <td className="pl-3">{percent(h.lora.a.accuracy)}</td>
                                            <td className="pl-3">{percent(h.full.a.accuracy)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </details>

                    <section className="max-w-[68ch] space-y-3 text-base leading-relaxed text-foreground">
                        <h2 className="font-semibold">What is going on</h2>
                        <p>The network takes a point&apos;s two coordinates and says which class it belongs to. It has three hidden layers of {WIDTH} units. Task A is a ring on the left half of the square.</p>
                        <p>
                            Full fine-tuning changes every weight. LoRA freezes them all and adds a small correction to each of the two {WIDTH} × {WIDTH} matrices: a matrix down to the rank times a matrix back up. It trains {percent(loraParameters(settings.rank) / FULL_PARAMETERS)} as many parameters at rank {settings.rank}. In a large model the matrices are thousands wide, so the same idea trains a far smaller share.
                        </p>
                        <p>Both copies see the same batches with the same learning rate. The percentages come from 200 test points per task that were never used in training.</p>
                    </section>
                </div>

                <Experiments items={experiments} disabled={phase === "base"} />
            </div>
        </div>
    );
}
