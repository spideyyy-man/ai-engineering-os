import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { WORKER_SOURCE } from "../js-runner.ts";
import { bm25, buildIndex, buildPrompt, chunkText, firstCorrectRanks, fuse, meanReciprocalRank, METHODS, ranks, rankChunks, recallAt, topChunks } from "./rag.ts";
import { SAMPLE_DOCUMENTS } from "./rag-documents.ts";
import { addLora, advance, BASE_STEPS, copyNetwork, countParameters, createNetwork, createSession, evaluate, gradients, probabilityGrid, samplePoints, startTuning, trainable, TUNE_STEPS, WIDTH, withoutAdapters, type Settings } from "./tuning.ts";

/* ---------- RAG ---------- */

test("chunks cover every word, repeat the overlap and keep their place in the text", () => {
    const text = "  one two three\n\nfour five six seven eight ";
    const chunks = chunkText(text, 4, 1);
    assert.deepEqual(chunks.map((c) => c.text), ["one two three\n\nfour", "four five six seven", "seven eight"]);
    for (const c of chunks) assert.equal(text.slice(c.start, c.end), c.text);
    assert.deepEqual(chunkText(" ", 4, 1), []);
    assert.equal(chunkText("a b c d", 4, 2).length, 1);
    assert.equal(chunkText("a b c", 2, 5).length, 2);
});

test("BM25 matches a score worked out by hand", () => {
    const scores = bm25(["cat"], [["cat", "sat"], ["dog", "sat"]]);
    /* idf = ln(1 + (2 - 1 + 0.5) / (1 + 0.5)) = ln 2. The document has average length, so tf = 2.2 / 2.2 = 1. */
    assert.ok(Math.abs(scores[0] - Math.log(2)) < 1e-12);
    assert.equal(scores[1], 0);
    const [short, long] = bm25(["cat"], [["cat"], ["cat", "a", "b", "c"]]);
    assert.ok(short > long);
});

test("ranks and reciprocal rank fusion", () => {
    assert.deepEqual(ranks([0.2, 0, 0.9]), [2, null, 1]);
    assert.deepEqual(fuse([[1, 2, null], [3, null, null]]), [1 / 61 + 1 / 63, 1 / 62, 0]);
});

test("recall@k and MRR", () => {
    const first = [1, 4, null, 2];
    assert.equal(recallAt(first, 1), 0.25);
    assert.equal(recallAt(first, 4), 0.75);
    assert.equal(meanReciprocalRank(first), (1 + 1 / 4 + 1 / 2) / 4);
    assert.equal(recallAt([], 3), 0);
});

test("every sample answer is in its document once, and recall never falls as k grows", () => {
    for (const { text, questions } of SAMPLE_DOCUMENTS) {
        for (const { answer } of questions) assert.equal(text.split(answer).length, 2, answer);
        const first = firstCorrectRanks(buildIndex(chunkText(text, 60, 0)), text, questions);
        for (const m of METHODS) for (let k = 1; k < 10; k++) assert.ok(recallAt(first[m], k + 1) >= recallAt(first[m], k));
    }
});

test("the RAG lab's experiments show what they say", () => {
    const { text, questions } = SAMPLE_DOCUMENTS[0];
    const measure = (size: number, overlap: number) => firstCorrectRanks(buildIndex(chunkText(text, size, overlap)), text, questions);
    assert.ok(recallAt(measure(30, 10).vector, 5) > recallAt(measure(30, 0).vector, 5));
    assert.equal(recallAt(measure(200, 0).hybrid, 3), 1);
    const forgotten = questions.findIndex((q) => q.question.includes("forgotten"));
    for (const m of METHODS) assert.ok((measure(60, 0)[m][forgotten] ?? 99) > 5);
});

test("the prompt holds the retrieved chunks, best first", () => {
    const index = buildIndex(chunkText("red apples grow here blue whales swim there", 4, 0));
    const top = topChunks(index, rankChunks(index, "whales"), "hybrid", 1);
    assert.deepEqual(top.map((c) => c.index), [1]);
    assert.match(buildPrompt("whales", top), /\[1\] blue whales swim there/);
});

/* ---------- Fine-tuning ---------- */

const settings: Settings = { task: "moved", rank: 4, replay: 0 };

function trained(seed: number, options: Settings, stepsPerCall = 50) {
    const session = createSession(seed);
    while (session.phase === "base") advance(session, stepsPerCall);
    startTuning(session, options);
    while (session.phase === "tuning") advance(session, stepsPerCall);
    return session;
}

test("gradients match finite differences, with and without LoRA", () => {
    const points = samplePoints("corners", 12, 5);
    const lora = addLora(createNetwork(1), 2, 2);
    lora.adapters.forEach((a) => a?.up.forEach((_, i) => (a.up[i] = Math.sin(i + 1) * 0.3)));
    for (const net of [createNetwork(1), lora]) {
        const exact = gradients(net, points);
        trainable(net).forEach((values, p) => {
            for (let i = 0; i < values.length; i += 7) {
                const before = values[i];
                const at = (v: number) => ((values[i] = v), evaluate(net, points).loss);
                const estimate = (at(before + 1e-6) - at(before - 1e-6)) / 2e-6;
                values[i] = before;
                assert.ok(Math.abs(estimate - exact[p][i]) < 1e-6, `array ${p}, value ${i}: ${estimate} and ${exact[p][i]}`);
            }
        });
    }
});

test("parameter counts", () => {
    const net = createNetwork(1);
    assert.equal(countParameters(trainable(net)), 2 * WIDTH + WIDTH + 2 * (WIDTH * WIDTH + WIDTH) + WIDTH + 1);
    for (const rank of [1, 2, 4, 8]) assert.equal(countParameters(trainable(addLora(net, rank, 1))), 2 * rank * (WIDTH + WIDTH));
});

test("a new adapter changes nothing, and training one leaves the base weights alone", () => {
    const net = createNetwork(1);
    assert.deepEqual(probabilityGrid(addLora(net, 4, 9), 8), probabilityGrid(net, 8));
    const session = trained(3, settings);
    assert.deepEqual(session.lora!.net.layers, session.base.net.layers);
    assert.deepEqual(probabilityGrid(withoutAdapters(session.lora!.net), 8), probabilityGrid(session.base.net, 8));
    assert.notDeepEqual(copyNetwork(session.full!.net).layers, session.base.net.layers);
});

test("the same seed gives the same result, however the steps are split", () => {
    const [a, b] = [trained(2, settings, 5), trained(2, settings, 64)];
    assert.deepEqual(a.history, b.history);
    assert.notDeepEqual(a.history, trained(4, settings).history);
});

test("training converges for several seeds, and the fine-tuning lab's experiments show what they say", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
        const alone = trained(seed, settings);
        assert.equal(alone.base.step, BASE_STEPS);
        assert.ok(evaluate(alone.base.net, alone.testA).accuracy > 0.95);
        const [first, last] = [alone.history[0], alone.history.at(-1)!];
        assert.equal(last.step, TUNE_STEPS);
        const mixed = trained(seed, { ...settings, replay: 0.5 }).history.at(-1)!;
        const clash = trained(seed, { task: "corners", rank: 4, replay: 0.5 }).history.at(-1)!;
        for (const method of ["full", "lora"] as const) {
            assert.ok(last[method].b.loss < first[method].b.loss / 5, `seed ${seed}, ${method}: the loss falls`);
            assert.ok(last[method].b.accuracy > 0.9 && last[method].a.accuracy < 0.7, `seed ${seed}, ${method}: learns B, forgets A`);
            assert.ok(mixed[method].a.accuracy > 0.9 && mixed[method].b.accuracy > 0.9, `seed ${seed}, ${method}: keeps both`);
            assert.ok(Math.min(clash[method].a.accuracy, clash[method].b.accuracy) < 0.92, `seed ${seed}, ${method}: cannot keep both`);
        }
    }
});

/* ---------- Code runner ---------- */

test("the code runner prints numbers that JSON cannot hold", async () => {
    const sent: { text?: string }[] = [];
    let listener: (event: { data: string }) => Promise<void> = async () => {};
    runInNewContext(WORKER_SOURCE, { console: {}, postMessage: (m: { text?: string }) => sent.push(m), addEventListener: (_: string, f: typeof listener) => (listener = f) });
    await listener({ data: "console.log(NaN, [1, -Infinity], new Map([['a', 1]]), new Set([2]), new Float32Array([0.5]), 'x')" });
    assert.equal(sent[0].text, 'NaN [1,-Infinity] {"a":1} [2] [0.5] x');
});
