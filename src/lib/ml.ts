/* Small, dependency-free versions of the algorithms the playgrounds demonstrate. */

/* ---------- Tokenizers ---------- */

export type Merge = [string, string];

/** Splits text into words that keep their leading space, so joining the parts gives the text back. */
const splitWords = (text: string) => text.match(/ ?\S+|\s/g) ?? [];

function applyMerge(symbols: string[], [left, right]: Merge) {
    const out: string[] = [];
    for (let i = 0; i < symbols.length; i++) {
        if (symbols[i] === left && symbols[i + 1] === right) {
            out.push(left + right);
            i++;
        } else {
            out.push(symbols[i]);
        }
    }
    return out;
}

export function trainBpe(corpus: string, mergeCount: number): Merge[] {
    const wordCounts = new Map<string, number>();
    for (const word of splitWords(corpus)) wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
    const words = [...wordCounts].map(([word, count]) => ({ symbols: Array.from(word), count }));

    const pairs = new Map<string, { pair: Merge; count: number }>();
    const countPairs = ({ symbols, count }: (typeof words)[number], sign: 1 | -1) => {
        for (let i = 0; i < symbols.length - 1; i++) {
            const key = `${symbols[i]}\u0000${symbols[i + 1]}`;
            const entry = pairs.get(key) ?? { pair: [symbols[i], symbols[i + 1]] as Merge, count: 0 };
            entry.count += sign * count;
            if (entry.count) pairs.set(key, entry);
            else pairs.delete(key);
        }
    };
    words.forEach((word) => countPairs(word, 1));

    const merges: Merge[] = [];
    while (merges.length < mergeCount) {
        let best: { pair: Merge; count: number } | undefined;
        for (const entry of pairs.values()) if (!best || entry.count > best.count) best = entry;
        if (!best || best.count < 2) break;
        const { pair } = best;
        merges.push(pair);
        for (const word of words) {
            if (!word.symbols.some((symbol, i) => symbol === pair[0] && word.symbols[i + 1] === pair[1])) continue;
            countPairs(word, -1);
            word.symbols = applyMerge(word.symbols, pair);
            countPairs(word, 1);
        }
    }
    return merges;
}

export function encodeBpe(text: string, merges: Merge[]): string[] {
    return splitWords(text).flatMap((word) => merges.reduce(applyMerge, Array.from(word)));
}

/** WordPiece-style vocabulary: pieces that start a word, and "##" pieces that continue one. */
export function wordPieceVocab(merges: Merge[]): Set<string> {
    const vocab = new Set<string>();
    for (const char of "abcdefghijklmnopqrstuvwxyz0123456789") vocab.add(char).add(`##${char}`);
    for (const pair of merges) {
        const piece = pair.join("").toLowerCase();
        if (/^ [a-z0-9]+$/.test(piece)) vocab.add(piece.slice(1));
        else if (/^[a-z0-9]+$/.test(piece)) vocab.add(`##${piece}`);
    }
    return vocab;
}

export function encodeWordPiece(text: string, vocab: Set<string>): string[] {
    const words = text.toLowerCase().match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) ?? [];
    return words.flatMap((word) => {
        if (!/[\p{L}\p{N}]/u.test(word)) return [word];
        const pieces: string[] = [];
        let start = 0;
        while (start < word.length) {
            let end = word.length;
            const prefix = start ? "##" : "";
            while (end > start && !vocab.has(prefix + word.slice(start, end))) end--;
            if (end === start) return ["[UNK]"];
            pieces.push(prefix + word.slice(start, end));
            start = end;
        }
        return pieces;
    });
}

/* ---------- N-gram language model ---------- */

export type NgramModel = { order: number; next: Map<string, Map<string, number>> };

export const lmTokens = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}'-]+|[.,;:?!]/gu) ?? [];

export function trainNgram(corpus: string, order: number): NgramModel {
    const tokens = lmTokens(corpus);
    const next = new Map<string, Map<string, number>>();
    tokens.forEach((token, i) => {
        for (let n = 0; n < order && n <= i; n++) {
            const context = tokens.slice(i - n, i).join(" ");
            const counts = next.get(context) ?? new Map<string, number>();
            counts.set(token, (counts.get(token) ?? 0) + 1);
            next.set(context, counts);
        }
    });
    return { order, next };
}

export interface SamplingOptions {
    temperature: number;
    topP: number;
    maxTokens: number;
}

/** Probabilities after temperature and top-p, most likely first. Temperature 0 is greedy. */
export function nextTokenDistribution(counts: Map<string, number>, temperature: number, topP: number) {
    const sorted = [...counts].sort((a, b) => b[1] - a[1]);
    if (!sorted.length) return [];
    if (temperature === 0) return [{ token: sorted[0][0], p: 1 }];
    const max = sorted[0][1];
    const weights = sorted.map(([, count]) => (count / max) ** (1 / temperature));
    const total = weights.reduce((a, b) => a + b, 0);
    const kept: { token: string; p: number }[] = [];
    let mass = 0;
    for (let i = 0; i < sorted.length && (i === 0 || mass < topP); i++) {
        const p = weights[i] / total;
        kept.push({ token: sorted[i][0], p });
        mass += p;
    }
    return kept.map(({ token, p }) => ({ token, p: p / mass }));
}

/** How often each word followed the end of the prompt in training. Backs off to a shorter context until one was seen. */
export function nextCounts(model: NgramModel, history: string[]): Map<string, number> {
    for (let n = Math.min(model.order - 1, history.length); n >= 0; n--) {
        const counts = model.next.get(history.slice(history.length - n).join(" "));
        if (counts) return counts;
    }
    return new Map();
}

export function generate(model: NgramModel, prompt: string, options: SamplingOptions, random = Math.random) {
    const history = lmTokens(prompt);
    const output: string[] = [];
    while (output.length < options.maxTokens) {
        const options_ = nextTokenDistribution(nextCounts(model, history), options.temperature, options.topP);
        if (!options_.length) break;
        let r = random();
        const pick = options_.find(({ p }) => (r -= p) < 0) ?? options_[options_.length - 1];
        history.push(pick.token);
        output.push(pick.token);
    }
    return { text: output.join(" ").replace(/ ([.,;:?!])/g, "$1"), tokens: output.length };
}

/* ---------- Embeddings ---------- */

const STOPWORDS = new Set(
    "a an and are as at be by can do does for from how i in is it me my of on or that the this to was what when which why with you your explain tell about who write mean between vs versus please".split(" ")
);

export const contentWords = (text: string) =>
    (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
        .filter((word) => !STOPWORDS.has(word))
        .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word));

function hash(text: string) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
}

/** Unit vector built by hashing words and character trigrams: it captures spelling, not meaning. */
export function embed(text: string, dimensions = 512): number[] {
    const vector = new Array<number>(dimensions).fill(0);
    for (const word of contentWords(text)) {
        vector[hash(word) % dimensions] += 1;
        const padded = `<${word}>`;
        for (let i = 0; i + 3 <= padded.length; i++) vector[hash(padded.slice(i, i + 3)) % dimensions] += 0.4;
    }
    const norm = Math.hypot(...vector);
    return norm ? vector.map((v) => v / norm) : vector;
}

/** Cosine similarity of two unit vectors. */
export const cosine = (a: number[], b: number[]) => a.reduce((sum, v, i) => sum + v * b[i], 0);

/** Projects vectors onto their top two principal components, using power iteration on the Gram matrix. */
export function pca2d(vectors: number[][]): [number, number][] {
    const n = vectors.length;
    if (!n) return [];
    const mean = vectors[0].map((_, d) => vectors.reduce((sum, v) => sum + v[d], 0) / n);
    const centered = vectors.map((v) => v.map((x, d) => x - mean[d]));
    const gram = centered.map((a) => centered.map((b) => cosine(a, b)));
    const axes = [0, 1].map(() => {
        let v = gram.map((_, i) => Math.sin(i + 1));
        let eigenvalue = 0;
        for (let step = 0; step < 200; step++) {
            const product = gram.map((row) => cosine(row, v));
            eigenvalue = Math.hypot(...product);
            if (eigenvalue < 1e-9) return gram.map(() => 0);
            v = product.map((x) => x / eigenvalue);
        }
        gram.forEach((row, i) => row.forEach((_, j) => (row[j] -= eigenvalue * v[i] * v[j])));
        return v.map((x) => x * Math.sqrt(eigenvalue));
    });
    return vectors.map((_, i) => [axes[0][i], axes[1][i]]);
}

/* ---------- Search ---------- */

export interface SearchDoc {
    title: string;
    /** Other words people use for this topic; they count like title words. */
    keywords?: string;
    body: string;
}

/**
 * Ranks documents by TF-IDF style overlap with the query; title words count three times.
 * A document must cover most of the query by weight, so one shared word is not enough.
 */
export function rank<T extends SearchDoc>(query: string, docs: T[]): { doc: T; score: number }[] {
    const terms = [...new Set(contentWords(query))];
    const indexed = docs.map((doc) => ({ doc, title: contentWords(`${doc.title} ${doc.keywords ?? ""}`), body: contentWords(doc.body) }));
    const count = (words: string[], term: string) => words.filter((word) => word === term).length;
    const scores = indexed.map(() => 0);
    const covered = indexed.map(() => 0);
    let total = 0;
    for (const term of terms) {
        const tf = indexed.map(({ title, body }) => 3 * count(title, term) + count(body, term));
        const idf = Math.log(1 + docs.length / (1 + tf.filter(Boolean).length));
        total += idf;
        tf.forEach((f, i) => {
            scores[i] += (idf * f) / (f + 1.5);
            if (f) covered[i] += idf;
        });
    }
    return indexed
        .map(({ doc }, i) => ({ doc, score: covered[i] > total / 2 ? scores[i] : 0 }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score);
}

/** The documents that match, best first. */
export const search = <T extends SearchDoc>(query: string, docs: T[]): T[] => rank(query, docs).map(({ doc }) => doc);
