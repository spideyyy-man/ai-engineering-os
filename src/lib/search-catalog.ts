/* Ranking for the search dialog. */

export interface SearchEntry {
    kind: "Pages" | "Courses" | "Lessons";
    title: string;
    href: string;
    detail?: string;
    /** Other words that should find it. */
    words?: string;
}

const SHOWN_PER_KIND = 8;

/** Lower-case words without a plural s, so "embeddings" also finds "embedding". */
const wordsOf = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));

/** Zero unless every word of the query is found. A match in the title counts more than one in the other words. */
function score(query: string[], entry: SearchEntry) {
    const title = wordsOf(entry.title);
    const other = wordsOf(`${entry.words ?? ""} ${entry.detail ?? ""}`);
    let total = 0;
    for (const q of query) {
        const best = title.includes(q) ? 6
            : title.some((w) => w.startsWith(q)) ? 4
            : other.includes(q) ? 2
            : other.some((w) => w.startsWith(q)) ? 1
            : 0;
        if (!best) return 0;
        total += best;
    }
    const startsTitle = title.join(" ").startsWith(query.join(" "));
    /* Of two equal matches, the shorter title is the closer one. */
    return total / query.length + (startsTitle ? 3 : 0) + 1 / (1 + title.length);
}

/** The best matches by kind. The kind with the best match comes first. */
export function searchCatalog(query: string, entries: SearchEntry[]) {
    const words = wordsOf(query);
    if (!words.length) return [];
    const found = entries
        .map((entry) => ({ entry, score: score(words, entry) }))
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score);
    const kinds = [...new Set(found.map((r) => r.entry.kind))];
    return kinds.map((kind) => ({ kind, entries: found.filter((r) => r.entry.kind === kind).slice(0, SHOWN_PER_KIND).map((r) => r.entry) }));
}
