/* What the interactive explanations compute. Pure functions, tested in widgets.test.ts. */

/* ---------- Broadcasting ---------- */

export interface BroadcastAxis {
    /** null when the array has no such axis. It then counts as 1. */
    a: number | null;
    b: number | null;
    /** null when the sizes do not match. */
    out: number | null;
}

/** Lines two shapes up from the right, as NumPy does. */
export function broadcastAxes(a: number[], b: number[]): BroadcastAxis[] {
    const n = Math.max(a.length, b.length);
    return Array.from({ length: n }, (_, i) => {
        const x = a[a.length - n + i] ?? null;
        const y = b[b.length - n + i] ?? null;
        const [p, q] = [x ?? 1, y ?? 1];
        return { a: x, b: y, out: p === q || q === 1 ? p : p === 1 ? q : null };
    });
}

export function broadcastShape(a: number[], b: number[]): number[] | null {
    const sizes = broadcastAxes(a, b).map((axis) => axis.out);
    return sizes.includes(null) ? null : (sizes as number[]);
}

/* ---------- Gradient descent on (w - 3)² ---------- */

export const lossAt = (w: number) => (w - 3) ** 2;

/** Every value of w, from the start to the last step. */
export function descend(start: number, rate: number, steps: number): number[] {
    const path = [start];
    for (let i = 0; i < steps; i++) path.push(path[i] - rate * 2 * (path[i] - 3));
    return path;
}

/* ---------- Softmax, temperature and top-p ---------- */

export function softmax(scores: number[]): number[] {
    const max = Math.max(...scores);
    const exps = scores.map((s) => Math.exp(s - max));
    const total = exps.reduce((a, b) => a + b, 0);
    return exps.map((e) => e / total);
}

/** The chance of each token after temperature, then top-p. `probs` must be sorted from high to low. 0 means cut. */
export function sampling(probs: number[], temperature: number, topP: number): number[] {
    const heated = temperature === 0 ? probs.map((_, i) => (i ? 0 : 1)) : softmax(probs.map((p) => Math.log(p) / temperature));
    let mass = 0;
    const kept = heated.map((p) => {
        if (mass >= topP - 1e-9) return 0;
        mass += p;
        return p;
    });
    return kept.map((p) => p / mass);
}

/* ---------- Self-attention ---------- */

export const dot = (a: number[], b: number[]) => a.reduce((sum, v, i) => sum + v * b[i], 0);

export interface AttentionCell {
    /** q · k */
    score: number;
    /** After dividing by √d_k, and minus infinity when masked. */
    scaled: number;
    weight: number;
}

export function attention(queries: number[][], keys: number[][], causal: boolean): AttentionCell[][] {
    return queries.map((q, row) => {
        const scores = keys.map((k) => dot(q, k));
        const scaled = scores.map((s, i) => (causal && i > row ? -Infinity : s / Math.sqrt(q.length)));
        const weights = softmax(scaled);
        return scores.map((score, i) => ({ score, scaled: scaled[i], weight: weights[i] }));
    });
}

/* ---------- Byte-pair encoding ---------- */

export interface BpeStep {
    words: string[][];
    /** The most frequent neighbours in `words`, most frequent first. Ties keep the order of the text. */
    pairs: { pair: [string, string]; count: number }[];
}

/** The state before the first merge and after each merge, until no pair appears twice. */
export function bpeSteps(text: string): BpeStep[] {
    let words = (text.match(/\S+/g) ?? []).map((word) => Array.from(word));
    const steps: BpeStep[] = [];
    while (true) {
        const counts = new Map<string, { pair: [string, string]; count: number }>();
        for (const word of words) {
            for (let i = 0; i + 1 < word.length; i++) {
                const key = `${word[i]} ${word[i + 1]}`;
                const entry = counts.get(key) ?? { pair: [word[i], word[i + 1]], count: 0 };
                entry.count++;
                counts.set(key, entry);
            }
        }
        const pairs = [...counts.values()].sort((a, b) => b.count - a.count);
        steps.push({ words, pairs });
        if (!pairs.length || pairs[0].count < 2) return steps;
        const [left, right] = pairs[0].pair;
        words = words.map((word) => {
            const merged: string[] = [];
            for (let i = 0; i < word.length; i++) {
                if (word[i] === left && word[i + 1] === right) merged.push(left + word[++i]);
                else merged.push(word[i]);
            }
            return merged;
        });
    }
}

/* ---------- Vectors ---------- */

/** null when one of the vectors has no length, because then it has no direction. */
export function cosineOf(a: number[], b: number[]): number | null {
    const lengths = Math.hypot(...a) * Math.hypot(...b);
    return lengths ? dot(a, b) / lengths : null;
}

/* ---------- LoRA ---------- */

export function lora(dIn: number, dOut: number, rank: number) {
    const full = dIn * dOut;
    const trained = dIn * rank + rank * dOut;
    return { full, trained, share: trained / full };
}

/* ---------- Memory ---------- */

export interface MemorySettings {
    /** In billions. */
    parameters: number;
    weightBits: number;
    layers: number;
    kvHeads: number;
    tokens: number;
    conversations: number;
}

export const HEAD_SIZE = 128;
const CACHE_BYTES = 2;

/** In GB of a billion bytes. The cache keeps 2 bytes per number, whatever the precision of the weights. */
export function memory({ parameters, weightBits, layers, kvHeads, tokens, conversations }: MemorySettings) {
    const bytesPerToken = 2 * layers * kvHeads * HEAD_SIZE * CACHE_BYTES;
    const weights = (parameters * weightBits) / 8;
    const perConversation = (bytesPerToken * tokens) / 1e9;
    return { bytesPerToken, weights, perConversation, cache: perConversation * conversations, total: weights + perConversation * conversations };
}

/* ---------- Chunking ---------- */

/** Where each chunk starts and ends (not included), in words. */
export function chunkRanges(length: number, size: number, overlap: number): [start: number, end: number][] {
    const ranges: [number, number][] = [];
    for (let start = 0; start < length; start += size - overlap) {
        ranges.push([start, Math.min(start + size, length)]);
        if (start + size >= length) break;
    }
    return ranges;
}

/* ---------- Quantisation ---------- */

/** Symmetric quantisation with one scale: 4 bits use the whole numbers from -7 to 7. */
export function quantise(weights: number[], bits: number) {
    const levels = 2 ** (bits - 1) - 1;
    const scale = Math.max(...weights.map(Math.abs)) / levels;
    const values = weights.map((weight) => {
        /* Adding 0 turns -0 into 0. */
        const stored = (scale && Math.round(weight / scale)) + 0;
        const restored = stored * scale;
        return { weight, stored, restored, error: Math.abs(weight - restored) };
    });
    return { levels, scale, values, worst: Math.max(...values.map((v) => v.error)) };
}

/* ---------- Judge ---------- */

/** `passed` of your `passes` were passed by the judge, and `failed` of your `fails` were failed by it. */
export function judge(passes: number, fails: number, passed: number, failed: number) {
    return { agreement: (passed + failed) / (passes + fails), onPasses: passed / passes, onFails: failed / fails };
}
