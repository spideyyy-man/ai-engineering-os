"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Experiments, type Experiment } from "@/components/labs/experiments";
import { FilterChips } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { Input, Slider } from "@/components/ui/input";
import { useMounted } from "@/hooks/use-mounted";
import { CORPUS } from "@/lib/content/corpus";
import { seededRandom } from "@/lib/labs/tuning";
import { generate, lmTokens, nextCounts, nextTokenDistribution, trainNgram } from "@/lib/ml";
import { useLearnerStore } from "@/stores/learner-store";

const MODELS = [
    { name: "Unigram", order: 1, description: "Ignores your prompt. It only knows how common each word is." },
    { name: "Bigram", order: 2, description: "Looks at the previous word." },
    { name: "Trigram", order: 3, description: "Looks at the previous two words." },
] as const;

const NAMES = MODELS.map((m) => m.name);
const BARS = 8;

export default function ModelPlaygroundPage() {
    const mounted = useMounted();
    const log = useLearnerStore((s) => s.log);
    const [prompt, setPrompt] = useState("The model");
    const [temperature, setTemperature] = useState(0.8);
    const [topP, setTopP] = useState(0.95);
    const [maxTokens, setMaxTokens] = useState(30);
    const [seed, setSeed] = useState(1);
    const [name, setName] = useState<(typeof NAMES)[number]>("Bigram");

    /* Trained once, and only in the browser. */
    const models = useMemo(() => (mounted ? MODELS.map((m) => trainNgram(CORPUS, m.order)) : []), [mounted]);
    /* The same seed for every setting, so a change in the text comes from the setting and not from luck. */
    const texts = models.map((model) => generate(model, prompt, { temperature, topP, maxTokens }, seededRandom(seed)).text);
    const model = models[NAMES.indexOf(name)];
    const choices = model ? nextTokenDistribution(nextCounts(model, lmTokens(prompt)), temperature, topP) : [];

    const experiments: Experiment[] = [
        {
            title: "Turn the temperature down, then up",
            text: "At 0 the model always takes the likeliest word, so it soon repeats itself. At 2 the odds flatten and unlikely words get their turn. Watch the bars as you drag.",
            action: "Set temperature to 0",
            onTry: () => {
                setTemperature(0);
                setTopP(1);
            },
        },
        {
            title: "Cut off the tail",
            text: "Top-p keeps the likeliest words until their odds add up to p, and drops the rest. At high temperature it stops the wildest choices. Raise it back to 1 to see how many words were cut.",
            action: "Set top-p to 0.3",
            onTry: () => {
                setTemperature(1.5);
                setTopP(0.3);
            },
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader title="Language model" description="Three tiny models trained in your browser on this app's lessons. See how they choose the next word." />
            <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="min-w-0 space-y-8">
                    <div className="space-y-5">
                        <label className="block text-sm font-medium text-foreground">
                            Prompt
                            <Input value={prompt} onChange={(e) => setPrompt(e.target.value)} className="mt-2 h-11 text-base" />
                        </label>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                            <Slider label="Temperature" min={0} max={2} step={0.1} value={temperature} onValueChange={setTemperature} />
                            <Slider label="Top-p" min={0.05} max={1} step={0.05} value={topP} onValueChange={setTopP} />
                            <Slider label="Words to write" min={5} max={120} step={5} value={maxTokens} onValueChange={setMaxTokens} />
                        </div>
                    </div>

                    <section aria-labelledby="odds-heading">
                        <h2 id="odds-heading" className="mb-3 text-base font-semibold text-foreground">Odds of the next word</h2>
                        <FilterChips label="Model" options={NAMES} value={name} onChange={setName} />
                        <ul className="mt-4 max-w-xl space-y-1.5 text-sm">
                            {choices.slice(0, BARS).map(({ token, p }) => (
                                <li key={token} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3">
                                    <span className="truncate text-right font-mono text-foreground">{token}</span>
                                    <span aria-hidden className="block h-4 rounded-r-[var(--radius-xs)] bg-accent" style={{ width: `${Math.max(p * 100, 0.5)}%` }} />
                                    <span className="text-right tabular-nums text-foreground">{(p * 100).toFixed(p < 0.0995 ? 1 : 0)}%</span>
                                </li>
                            ))}
                        </ul>
                        <p role="status" className="mt-3 min-h-5 text-sm text-foreground-muted">
                            {choices.length > BARS ? `and ${choices.length - BARS} less likely words` : choices.length > 0 ? `${choices.length} possible ${choices.length === 1 ? "word" : "words"} at these settings` : "Training the models…"}
                        </p>
                    </section>

                    <section aria-labelledby="texts-heading">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 id="texts-heading" className="text-base font-semibold text-foreground">What each model writes</h2>
                            <Button className="h-11" onClick={() => { setSeed(seed + 1); log("lab", "Model Playground"); }}><RefreshCw className="h-4 w-4" /> Write again</Button>
                        </div>
                        <dl className="mt-3 divide-y divide-border border-y border-border">
                            {MODELS.map((m, i) => (
                                <div key={m.name} className="py-4">
                                    <dt className="text-sm text-foreground-muted"><span className="font-medium text-foreground">{m.name}.</span> {m.description}</dt>
                                    <dd className="mt-1.5 min-h-12 max-w-[68ch] break-words text-base leading-relaxed text-foreground"><span className="text-foreground-muted">{prompt}</span> {texts[i]}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-foreground-muted">
                            These are n-gram models, which count what followed each word. They sample the way a large language model does, but often write nonsense. &ldquo;Write again&rdquo; draws new random numbers; changing a slider keeps the old ones, so you see only what the slider does.
                        </p>
                    </section>
                </div>
                <Experiments items={experiments} />
            </div>
        </div>
    );
}
