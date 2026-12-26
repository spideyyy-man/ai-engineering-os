"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { useHash } from "@/hooks/use-hash";
import { PAPERS } from "@/lib/content/generated/papers";
import { MODEL_TIMELINE } from "@/lib/content/timeline";

const ALL = "All topics";
const TAGS = [ALL, ...[...new Set(PAPERS.flatMap((p) => p.tags))].sort()];

export function Research() {
    const [query, setQuery] = useState("");
    const [tag, setTag] = useState(ALL);
    /* /research#2106.09685 opens one paper. */
    const linked = useHash();
    useEffect(() => {
        if (linked) document.getElementById(linked)?.scrollIntoView();
    }, [linked]);

    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const visible = PAPERS.filter((p) => {
        const text = `${p.title} ${p.authors} ${p.year} ${p.tags.join(" ")} ${p.keywords ?? ""} ${p.summary}`.toLowerCase();
        return (tag === ALL || p.tags.includes(tag)) && words.every((w) => text.includes(w));
    });

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            <PageHeader title="Research papers" description={`${PAPERS.length} landmark papers, oldest first, each with the one idea to remember.`} />

            <div className="flex flex-col gap-3 sm:flex-row">
                <Input type="search" aria-label="Search papers" placeholder="Search by title, author, year or topic" value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 text-base sm:h-10 sm:max-w-md sm:text-sm" />
                <Select aria-label="Topic" value={tag} onChange={(e) => setTag(e.target.value)} className="h-11 text-base sm:h-10 sm:w-44 sm:text-sm">
                    {TAGS.map((t) => <option key={t}>{t}</option>)}
                </Select>
                <p role="status" className="sr-only">{visible.length} papers shown</p>
            </div>

            {visible.length === 0 ? (
                <EmptyState
                    title="No papers match"
                    description="Try another word, or remove the filters."
                    action={<Button variant="outline" onClick={() => { setQuery(""); setTag(ALL); }}>Show all papers</Button>}
                />
            ) : (
                <ul className="divide-y divide-border border-y border-border">
                    {visible.map((p) => (
                        <li key={p.id} id={p.id} className="grid scroll-mt-4 gap-x-6 gap-y-1 py-5 sm:grid-cols-[4rem_1fr]">
                            <p className="text-sm leading-6 tabular-nums text-foreground-muted">{p.year}</p>
                            <div className="min-w-0 max-w-[68ch]">
                                <h2 className="text-base font-medium text-foreground">{p.title}</h2>
                                <p className="mt-0.5 text-sm text-foreground-muted">{p.authors} · {p.tags.join(", ")}</p>
                                <p className="mt-2 text-base text-foreground">{p.takeaway}</p>
                                <details open={p.id === linked || undefined}>
                                    <summary className="flex min-h-11 w-fit cursor-pointer items-center rounded-[var(--radius-sm)] text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                        Summary<span className="sr-only"> of {p.title}</span>
                                    </summary>
                                    <p className="text-base leading-relaxed text-foreground-muted">{p.summary}</p>
                                    <a href={`https://arxiv.org/abs/${p.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm text-accent underline-offset-4 hover:underline">
                                        Read on arXiv <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                                    </a>
                                </details>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <section aria-labelledby="models">
                <h2 id="models" className="text-lg font-semibold text-foreground">Model timeline</h2>
                <p className="mt-1 text-sm text-foreground-muted">Selected models with published sizes. The largest version of each is shown.</p>
                <div tabIndex={0} role="region" aria-label="Model timeline table" className="mt-3 overflow-x-auto rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <table className="w-full min-w-[40rem] text-left text-sm">
                        <thead className="text-foreground-muted">
                            <tr>{["Year", "Model", "Maker", "Parameters", "Context (tokens)", "Known for"].map((h) => <th key={h} scope="col" className="pb-2 pr-4 font-medium">{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {MODEL_TIMELINE.map((m) => (
                                <tr key={m.name} className="border-t border-border text-foreground-muted">
                                    <td className="py-2.5 pr-4 tabular-nums">{m.year}</td>
                                    <th scope="row" className="pr-4 font-medium text-foreground">{m.name}</th>
                                    <td className="pr-4">{m.maker}</td>
                                    <td className="pr-4 tabular-nums">{m.parameters}</td>
                                    <td className="pr-4 tabular-nums">{m.context}</td>
                                    <td>{m.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
