"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { tint } from "@/components/labs/cells";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { useHash } from "@/hooks/use-hash";
import { PAPERS } from "@/lib/content/generated/papers";
import { MODEL_TIMELINE } from "@/lib/content/timeline";
import { cn } from "@/lib/utils";

const ALL = "All topics";
const TAGS = [ALL, ...[...new Set(PAPERS.flatMap((p) => p.tags))].sort()];

const YEARS = Array.from({ length: PAPERS.at(-1)!.year - PAPERS[0].year + 1 }, (_, i) => PAPERS[0].year + i);

/** A cell for each paper above its year. The ones the search leaves out turn neutral. */
function Years({ shown }: { shown: typeof PAPERS }) {
    return (
        <ol aria-label="Papers by year" className="flex max-w-3xl items-end gap-1 overflow-x-auto p-1 sm:gap-2">
            {YEARS.map((year) => (
                <li key={year} className="min-w-11 flex-1">
                    <ul className="flex flex-col-reverse gap-1">
                        {PAPERS.filter((p) => p.year === year).map((p, i) => {
                            const visible = shown.includes(p);
                            const style = { background: tint(visible ? 0.3 + (0.7 * (year - YEARS[0])) / Math.max(1, YEARS.length - 1) : 0), "--i": year - YEARS[0] + i } as React.CSSProperties;
                            const cell = "animate-pop block h-11 rounded-[var(--radius-xs)] sm:h-7";
                            return (
                                <li key={p.id}>
                                    {visible
                                        ? <a href={`#${p.id}`} title={p.title} aria-label={p.title} className={cn(cell, "hover:outline-2 hover:outline-foreground")} style={style} />
                                        : <span className={cell} style={style} />}
                                </li>
                            );
                        })}
                    </ul>
                    <p className="mt-1.5 text-center text-sm tabular-nums text-foreground-muted">{year}</p>
                </li>
            ))}
        </ol>
    );
}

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
        <div className="space-y-8">
            <PageHeader title="Research papers" description={`${PAPERS.length} landmark papers, oldest first, each with the one idea to remember.`} />

            <Years shown={visible} />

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
                <ul className="grid gap-x-12 border-t border-border lg:grid-cols-2">
                    {visible.map((p) => (
                        <li key={p.id} id={p.id} className="grid scroll-mt-4 content-start gap-x-4 gap-y-1 border-b border-border py-5 target:bg-accent/5 sm:grid-cols-[3.5rem_1fr]">
                            <p className="font-display text-lg font-bold leading-7 tabular-nums text-foreground-muted">{p.year}</p>
                            <div className="min-w-0 max-w-[68ch]">
                                <h2 className="text-lg font-bold text-foreground">{p.title}</h2>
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
                <h2 id="models" className="text-2xl font-bold tracking-tight text-foreground">Model timeline</h2>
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
