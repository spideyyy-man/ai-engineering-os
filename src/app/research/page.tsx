"use client";

import { useState } from "react";
import { ExternalLink, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterChips } from "@/components/shared/filter-chips";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PAPERS } from "@/lib/content/generated/papers";
import { MODEL_TIMELINE } from "@/lib/content/timeline";
import { cn } from "@/lib/utils";

const TAGS = ["All", ...new Set(PAPERS.flatMap((p) => p.tags))];

export default function ResearchPage() {
    const [query, setQuery] = useState("");
    const [tag, setTag] = useState("All");
    const [selectedId, setSelectedId] = useState(PAPERS[1].id);

    const visible = PAPERS.filter(
        (p) =>
            (tag === "All" || p.tags.includes(tag)) &&
            `${p.title} ${p.authors} ${p.year} ${p.keywords ?? ""} ${p.summary}`.toLowerCase().includes(query.trim().toLowerCase())
    );
    const selected = visible.find((p) => p.id === selectedId) ?? visible[0];

    return (
        <div className="space-y-6">
            <PageHeader title="Research Library" description="Landmark papers, each with a short summary and the idea to remember." />
            <div className="space-y-3">
                <Input type="search" aria-label="Search papers" placeholder="Search by title, author, year or topic" value={query} onChange={(e) => setQuery(e.target.value)} className="sm:max-w-sm" />
                <FilterChips label="Topic" options={TAGS} value={tag} onChange={setTag} />
            </div>

            {!selected ? (
                <EmptyState icon={FileText} title="No papers match" description="Try another word or choose All." />
            ) : (
                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
                    <ul className="space-y-2 lg:col-span-2 lg:max-h-[32rem] lg:overflow-y-auto lg:p-0.5">
                        {visible.map((p) => (
                            <li key={p.id}>
                                <button
                                    type="button"
                                    aria-pressed={p.id === selected.id}
                                    onClick={() => setSelectedId(p.id)}
                                    className={cn(
                                        "w-full cursor-pointer rounded-[var(--radius-md)] border bg-surface p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        p.id === selected.id ? "border-accent" : "border-border hover:border-border-hover"
                                    )}
                                >
                                    <span className="block text-sm font-medium text-foreground">{p.title}</span>
                                    <span className="mt-1 block text-xs text-foreground-muted">{p.authors} · {p.year}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                    <Card className="lg:col-span-3" aria-live="polite">
                        <CardContent className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold leading-snug text-foreground">{selected.title}</h2>
                                <p className="mt-1 text-sm text-foreground-muted">{selected.authors} · {selected.year}</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">{selected.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
                            <p className="text-sm leading-relaxed text-foreground-muted">{selected.summary}</p>
                            <p className="rounded-[var(--radius-md)] bg-accent/5 p-3 text-sm text-foreground"><span className="font-semibold">Remember:</span> {selected.takeaway}</p>
                            <Button asChild variant="outline" size="sm">
                                <a href={`https://arxiv.org/abs/${selected.id}`} target="_blank" rel="noopener noreferrer">Read on arXiv <ExternalLink className="h-3.5 w-3.5" /></a>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Model timeline</CardTitle>
                    <CardDescription>Selected models with published sizes. The largest version of each is shown.</CardDescription>
                </CardHeader>
                <CardContent tabIndex={0} role="region" aria-label="Model timeline table" className="overflow-x-auto">
                    <table className="w-full min-w-[36rem] text-left text-sm">
                        <thead className="text-xs text-foreground-muted">
                            <tr>{["Year", "Model", "Maker", "Parameters", "Context (tokens)", "Known for"].map((h) => <th key={h} scope="col" className="pb-2 pr-4 font-medium">{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {MODEL_TIMELINE.map((m) => (
                                <tr key={m.name} className="border-t border-border text-foreground-muted">
                                    <td className="border-l-2 border-l-accent py-2.5 pl-3 pr-4 font-mono text-xs">{m.year}</td>
                                    <th scope="row" className="pr-4 font-medium text-foreground">{m.name}</th>
                                    <td className="pr-4">{m.maker}</td>
                                    <td className="pr-4 font-mono text-xs">{m.parameters}</td>
                                    <td className="pr-4 font-mono text-xs">{m.context}</td>
                                    <td>{m.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </CardContent>
            </Card>
        </div>
    );
}
