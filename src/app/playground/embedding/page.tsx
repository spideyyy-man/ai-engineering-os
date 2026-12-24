"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { cosine, embed, pca2d } from "@/lib/ml";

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

    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const sentences = lines.slice(0, MAX_SENTENCES);
    const vectors = sentences.map((s) => embed(s));
    const points = pca2d(vectors);
    const extent = Math.max(...points.flat().map(Math.abs), 1e-6);
    const place = (v: number) => SIZE / 2 + (v / extent) * (SIZE / 2 - PADDING);

    return (
        <div className="space-y-6">
            <PageHeader title="Embedding Playground" description="See text as vectors, and measure how close two sentences are." />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Sentences</CardTitle>
                        <CardDescription>One per line, up to {MAX_SENTENCES}.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Textarea aria-label="Sentences, one per line" rows={9} value={text} onChange={(e) => setText(e.target.value)} />
                        {lines.length > MAX_SENTENCES && (
                            <p className="text-xs text-warning">Only the first {MAX_SENTENCES} lines are used.</p>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Map</CardTitle>
                        <CardDescription>512 dimensions squeezed into 2 with PCA. Numbers match the lines.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Map of the sentences. The table below has the exact similarities." className="mx-auto w-full max-w-sm">
                            <path d={`M${SIZE / 2} 0V${SIZE}M0 ${SIZE / 2}H${SIZE}`} className="stroke-border" />
                            {points.map(([x, y], i) => (
                                <g key={i}>
                                    <title>{sentences[i]}</title>
                                    <circle cx={place(x)} cy={place(y)} r={10} className="fill-accent" fillOpacity={0.85} />
                                    <text x={place(x)} y={place(y) + 4} textAnchor="middle" className="fill-accent-foreground text-[11px] font-semibold">{i + 1}</text>
                                </g>
                            ))}
                        </svg>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Cosine similarity</CardTitle>
                    <CardDescription>1 means the same direction, 0 means nothing in common.</CardDescription>
                </CardHeader>
                <CardContent tabIndex={0} role="region" aria-label="Cosine similarity table" className="overflow-x-auto">
                    <table className="w-full min-w-[36rem] border-separate border-spacing-1 text-xs">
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
                                            <td
                                                key={j}
                                                className="rounded-[var(--radius-xs)] py-2 text-center font-mono text-foreground"
                                                style={{ backgroundColor: `hsl(var(--accent) / ${(similarity * 0.5).toFixed(2)})` }}
                                            >
                                                {similarity.toFixed(2)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>What is an embedding?</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm text-foreground-muted">
                    <p>An embedding is a list of numbers that stands for a piece of text, arranged so that similar texts end up close together. Search, clustering and RAG are built on it.</p>
                    <p>
                        This page builds vectors by hashing words and three-letter pieces, so it notices shared <em>spelling</em>, not meaning.
                        Compare &ldquo;The car is fast&rdquo; with &ldquo;The automobile is quick&rdquo;: they mean the same but score close to 0. A trained embedding model learns that link from data.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
