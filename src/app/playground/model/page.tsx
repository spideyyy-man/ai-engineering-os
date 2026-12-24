"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider, Textarea } from "@/components/ui/input";
import { CORPUS } from "@/lib/content/corpus";
import { generate, trainNgram, type NgramModel } from "@/lib/ml";
import { useLearnerStore } from "@/stores/learner-store";

const MODELS = [
    { name: "Unigram", order: 1, description: "Ignores your prompt and only knows how common each word is." },
    { name: "Bigram", order: 2, description: "Looks at the previous word." },
    { name: "Trigram", order: 3, description: "Looks at the previous two words." },
];

let trained: NgramModel[] | undefined;

interface Result {
    text: string;
    tokens: number;
    ms: number;
}

export default function ModelPlaygroundPage() {
    const log = useLearnerStore((s) => s.log);
    const [prompt, setPrompt] = useState("The model");
    const [temperature, setTemperature] = useState(0.8);
    const [topP, setTopP] = useState(0.95);
    const [maxTokens, setMaxTokens] = useState(40);
    const [results, setResults] = useState<Result[]>([]);

    const run = () => {
        trained ??= MODELS.map((m) => trainNgram(CORPUS, m.order));
        setResults(
            trained.map((model) => {
                const start = performance.now();
                const { text, tokens } = generate(model, prompt, { temperature, topP, maxTokens });
                return { text, tokens, ms: performance.now() - start };
            })
        );
        log("lab", "Model Playground");
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Model Playground" description="Compare three tiny language models on the same prompt." />
            <Card>
                <CardContent className="space-y-4">
                    <label className="block text-xs font-medium text-foreground-muted">
                        Prompt
                        <Textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="mt-2" />
                    </label>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <Slider label="Temperature" min={0} max={2} step={0.1} value={temperature} onValueChange={setTemperature} />
                        <Slider label="Top-p" min={0.05} max={1} step={0.05} value={topP} onValueChange={setTopP} />
                        <Slider label="Max tokens" min={5} max={120} step={5} value={maxTokens} onValueChange={setMaxTokens} />
                    </div>
                    <Button onClick={run}><Play className="h-4 w-4" /> Generate</Button>
                    <p className="text-xs text-foreground-muted">
                        These are real n-gram models trained in your browser on this app&apos;s lessons, not large language models.
                        They sample the same way an LLM does, but they often produce nonsense. A token here is a word or punctuation mark.
                    </p>
                </CardContent>
            </Card>
            <div aria-live="polite" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {MODELS.map((model, i) => (
                    <Card key={model.name}>
                        <CardHeader>
                            <CardTitle>{model.name}</CardTitle>
                            <CardDescription>{model.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {results[i] ? (
                                <>
                                    <p className="text-sm leading-relaxed text-foreground">
                                        <span className="text-foreground-muted">{prompt} </span>{results[i].text}
                                    </p>
                                    <p className="font-mono text-xs text-foreground-muted">{results[i].tokens} tokens · {results[i].ms.toFixed(1)} ms</p>
                                </>
                            ) : (
                                <p className="text-sm text-foreground-muted">Press Generate to see output.</p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
