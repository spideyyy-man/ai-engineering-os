"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Experiments, type Experiment } from "@/components/labs/experiments";
import { Textarea } from "@/components/ui/input";
import { cosine, embed, pca2d } from "@/lib/ml";
import { cn } from "@/lib/utils";

const MAX_SENTENCES = 8;

const EXAMPLE = `Train a neural network
Training neural networks
Neural network training tips
Bake a chocolate cake
A recipe for chocolate cake
The car is fast
The automobile is quick`;

const SIZE = 300;
const PADDING = 30;

export default function EmbeddingPlaygroundPage() {
    const [text, setText] = useState(EXAMPLE);
    const [selected, setSelected] = useState(0);

    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const sentences = lines.slice(0, MAX_SENTENCES);
    const vectors = sentences.map((s) => embed(s));
    const points = pca2d(vectors);
    const extent = Math.max(...points.flat().map(Math.abs), 1e-6);
    const place = (v: number) => SIZE / 2 + (v / extent) * (SIZE / 2 - PADDING);

    const chosen = Math.min(selected, sentences.length - 1);
    const neighbours = sentences
        .map((sentence, i) => ({ sentence, i, similarity: chosen >= 0 ? cosine(vectors[chosen], vectors[i]) : 0 }))
        .filter(({ i }) => i !== chosen)
        .sort((a, b) => b.similarity - a.similarity);

    const experiments: Experiment[] = [
        {
            title: "Same meaning, other words",
            text: "“The car is fast” and “The automobile is quick” mean the same, but score close to 0. These vectors only see shared words and spelling. A trained embedding model learns the link from data.",
            action: "Compare the car sentences",
            onTry: () => {
                setText(EXAMPLE);
                setSelected(5);
            },
        },
        {
            title: "Same words, other meaning",
            text: "Swap who does what and the score stays at 1.00, because these vectors ignore word order. That is a real risk when a search relies on simple embeddings.",
            action: "Try dog bites man",
            onTry: () => {
                setText("The dog bites the man\nThe man bites the dog\nA cat sleeps on the sofa");
                setSelected(0);
            },
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader title="Embeddings" description="Turn sentences into vectors, and measure how close they are." />
            <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="min-w-0 space-y-8">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-foreground">
                                Sentences, one per line, up to {MAX_SENTENCES}
                                <Textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} className="mt-2 text-base leading-relaxed" />
                            </label>
                            {lines.length > MAX_SENTENCES && <p className="mt-2 text-sm text-warning">Only the first {MAX_SENTENCES} lines are used.</p>}
                        </div>
                        <figure>
                            <figcaption className="text-sm font-medium text-foreground">Map: 512 dimensions squeezed into 2 with PCA</figcaption>
                            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Map of the sentences. The table below has the exact similarities." className="mx-auto mt-2 w-full max-w-sm">
                                <path d={`M${SIZE / 2} 0V${SIZE}M0 ${SIZE / 2}H${SIZE}`} className="stroke-border" />
                                {/* The chosen point is drawn last, so nothing covers it. */}
                                {points.map(([x, y], i) => ({ x, y, i })).sort((a, b) => Number(a.i === chosen) - Number(b.i === chosen)).map(({ x, y, i }) => (
                                    <g key={i} onClick={() => setSelected(i)} className="cursor-pointer">
                                        <title>{sentences[i]}</title>
                                        <circle cx={place(x)} cy={place(y)} r={18} fill="transparent" />
                                        <circle cx={place(x)} cy={place(y)} r={11} className={cn("stroke-surface", i === chosen ? "fill-accent" : "fill-foreground-muted")} strokeWidth={2} />
                                        <text x={place(x)} y={place(y) + 4} textAnchor="middle" className={cn("text-[11px] font-semibold", i === chosen ? "fill-accent-foreground" : "fill-background")}>{i + 1}</text>
                                    </g>
                                ))}
                            </svg>
                        </figure>
                    </div>

                    {sentences.length < 2 ? (
                        <p className="text-base text-foreground-muted">Write at least two sentences to compare them.</p>
                    ) : (
                        <>
                            <section aria-labelledby="near-heading">
                                <h2 id="near-heading" className="text-base font-semibold text-foreground">Closest to sentence {chosen + 1}: &ldquo;{sentences[chosen]}&rdquo;</h2>
                                <ol className="mt-2 divide-y divide-border border-y border-border">
                                    {neighbours.map(({ sentence, i, similarity }) => (
                                        <li key={i}>
                                            <button
                                                type="button"
                                                onClick={() => setSelected(i)}
                                                className="grid min-h-11 w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-2 text-left hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[1fr_10rem_auto]"
                                            >
                                                <span className="min-w-0 break-words text-base text-foreground"><span className="tabular-nums text-foreground-muted">{i + 1}</span> {sentence}</span>
                                                <span aria-hidden className="h-2 overflow-hidden rounded-full bg-foreground/8 max-sm:order-last max-sm:col-span-2">
                                                    <span className="block h-full bg-accent" style={{ width: `${similarity * 100}%` }} />
                                                </span>
                                                <span className="w-10 text-right text-sm font-medium tabular-nums text-foreground">{similarity.toFixed(2)}</span>
                                            </button>
                                        </li>
                                    ))}
                                </ol>
                                <p className="mt-2 text-sm text-foreground-muted">Cosine similarity: 1 means the same direction, 0 means nothing in common. Choose a sentence to compare from there.</p>
                            </section>

                            <details>
                                <summary className="cursor-pointer py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Compare every pair</summary>
                                <div tabIndex={0} role="region" aria-label="Cosine similarity table" className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    <table className="w-full min-w-[36rem] border-separate border-spacing-0.5 text-sm">
                                        <thead>
                                            <tr>
                                                <th scope="col" className="text-left font-medium text-foreground-muted">Sentence</th>
                                                {sentences.map((_, i) => <th key={i} scope="col" className="w-12 font-medium text-foreground-muted">{i + 1}</th>)}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sentences.map((sentence, i) => (
                                                <tr key={i}>
                                                    <th scope="row" className="max-w-52 truncate pr-2 text-left font-normal text-foreground" title={sentence}>{i + 1}. {sentence}</th>
                                                    {vectors.map((v, j) => {
                                                        const similarity = cosine(vectors[i], v);
                                                        return (
                                                            <td key={j} className="py-2 text-center tabular-nums text-foreground" style={{ backgroundColor: `hsl(var(--accent) / ${(similarity * 0.4).toFixed(2)})` }}>
                                                                {similarity.toFixed(2)}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        </>
                    )}

                    <section className="max-w-[68ch] space-y-3 text-base leading-relaxed text-foreground">
                        <h2 className="font-semibold">What is an embedding?</h2>
                        <p>An embedding is a list of numbers that stands for a piece of text, arranged so that similar texts end up close together. Search, clustering and RAG are built on it.</p>
                        <p>This page builds vectors by hashing words and three-letter pieces, so it notices shared spelling, not meaning.</p>
                    </section>
                </div>
                <Experiments items={experiments} />
            </div>
        </div>
    );
}
