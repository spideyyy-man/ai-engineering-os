import { contentWords, cosine, embed } from "../ml.ts";

/* The retrieval half of RAG: chunking, three ways to rank chunks, and how to score them. */

export interface Chunk {
    index: number;
    /** Where the chunk is in the document, in characters. */
    start: number;
    end: number;
    text: string;
    words: number;
}

export type Method = "vector" | "keyword" | "hybrid";
export const METHODS: Method[] = ["vector", "keyword", "hybrid"];

/** Cuts text into chunks of `size` words. Each chunk repeats the last `overlap` words of the one before. */
export function chunkText(text: string, size: number, overlap: number): Chunk[] {
    const words = [...text.matchAll(/\S+/g)];
    const step = Math.max(1, size - overlap);
    const chunks: Chunk[] = [];
    for (let from = 0; from < words.length; from += step) {
        const part = words.slice(from, from + size);
        const start = part[0].index;
        const last = part[part.length - 1];
        const end = last.index + last[0].length;
        chunks.push({ index: chunks.length, start, end, text: text.slice(start, end), words: part.length });
        if (from + size >= words.length) break;
    }
    return chunks;
}

/* ---------- Ranking ---------- */

export interface Index {
    chunks: Chunk[];
    vectors: number[][];
    terms: string[][];
}

export const buildIndex = (chunks: Chunk[]): Index => ({
    chunks,
    vectors: chunks.map((c) => embed(c.text)),
    terms: chunks.map((c) => contentWords(c.text)),
});

/** BM25 score of each document for the query. k1 limits what repeating a word adds; b corrects for length. */
export function bm25(query: string[], documents: string[][], k1 = 1.2, b = 0.75): number[] {
    const averageLength = documents.reduce((sum, d) => sum + d.length, 0) / documents.length || 1;
    const scores = documents.map(() => 0);
    for (const term of new Set(query)) {
        const counts = documents.map((d) => d.filter((word) => word === term).length);
        const containing = counts.filter(Boolean).length;
        const idf = Math.log(1 + (documents.length - containing + 0.5) / (containing + 0.5));
        counts.forEach((count, i) => {
            scores[i] += (idf * count * (k1 + 1)) / (count + k1 * (1 - b + (b * documents[i].length) / averageLength));
        });
    }
    return scores;
}

/** Position of each item when sorted by score, from 1. Items that score nothing are not ranked. */
export function ranks(scores: number[]): (number | null)[] {
    const order = scores.map((_, i) => i).filter((i) => scores[i] > 1e-9).sort((a, b) => scores[b] - scores[a] || a - b);
    const result: (number | null)[] = scores.map(() => null);
    order.forEach((item, position) => (result[item] = position + 1));
    return result;
}

/** Reciprocal rank fusion: 1 / (k + rank), added over the rankings. It needs no common scale for the scores. */
export const fuse = (rankings: (number | null)[][], k = 60): number[] =>
    rankings[0].map((_, i) => rankings.reduce((sum, ranking) => sum + (ranking[i] ? 1 / (k + ranking[i]) : 0), 0));

export interface Ranking {
    scores: Record<Method, number[]>;
    ranks: Record<Method, (number | null)[]>;
}

export function rankChunks(index: Index, question: string): Ranking {
    const query = embed(question);
    const vector = index.vectors.map((v) => cosine(query, v));
    const keyword = bm25(contentWords(question), index.terms);
    const vectorRanks = ranks(vector);
    const keywordRanks = ranks(keyword);
    const hybrid = fuse([vectorRanks, keywordRanks]);
    return { scores: { vector, keyword, hybrid }, ranks: { vector: vectorRanks, keyword: keywordRanks, hybrid: ranks(hybrid) } };
}

/** The best chunks, best first. */
export const topChunks = (index: Index, ranking: Ranking, method: Method, k: number): Chunk[] =>
    index.chunks
        .filter((c) => (ranking.ranks[method][c.index] ?? Infinity) <= k)
        .sort((a, b) => ranking.ranks[method][a.index]! - ranking.ranks[method][b.index]!);

/* ---------- Prompt ---------- */

export const buildPrompt = (question: string, chunks: Chunk[]) =>
    `Answer the question using only the sources below. Cite them like [1]. If they do not contain the answer, say "I don't know".

${chunks.map((c, i) => `[${i + 1}] ${c.text}`).join("\n\n") || "(no sources found)"}

Question: ${question}
Answer:`;

export const countWords = (text: string) => text.match(/\S+/g)?.length ?? 0;

/* ---------- Evaluation ---------- */

export interface TestQuestion {
    question: string;
    /** Text copied from the document. A chunk is correct when it holds all of it. */
    answer: string;
}

/** For each question, the rank of the first correct chunk, or null if no ranked chunk holds the answer. */
export function firstCorrectRanks(index: Index, document: string, questions: TestQuestion[]): Record<Method, (number | null)[]> {
    const found = questions.map(({ question, answer }) => {
        const start = document.indexOf(answer);
        const end = start + answer.length;
        const correct = start < 0 ? [] : index.chunks.filter((c) => c.start <= start && c.end >= end);
        const ranking = rankChunks(index, question);
        return (method: Method) => {
            const best = Math.min(...correct.map((c) => ranking.ranks[method][c.index] ?? Infinity));
            return Number.isFinite(best) ? best : null;
        };
    });
    return { vector: found.map((f) => f("vector")), keyword: found.map((f) => f("keyword")), hybrid: found.map((f) => f("hybrid")) };
}

/** Share of questions with a correct chunk in the first k. */
export const recallAt = (firstRanks: (number | null)[], k: number) =>
    firstRanks.length ? firstRanks.filter((r) => r !== null && r <= k).length / firstRanks.length : 0;

/** Mean reciprocal rank: 1 when the first chunk is always correct, 1/2 when it is always the second. */
export const meanReciprocalRank = (firstRanks: (number | null)[]) =>
    firstRanks.length ? firstRanks.reduce<number>((sum, r) => sum + (r ? 1 / r : 0), 0) / firstRanks.length : 0;
