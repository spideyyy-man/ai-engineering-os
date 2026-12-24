import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { COURSES } from "./content/courses.ts";
import { EXERCISES } from "./content/exercises.ts";
import { REFERENCES } from "./content/references.ts";
import { gradedProgram, readResults } from "./exercise.ts";
import { cosine, embed, encodeBpe, encodeWordPiece, generate, nextTokenDistribution, pca2d, search, trainBpe, trainNgram, wordPieceVocab } from "./ml.ts";
import { courseStatus, dailyCounts, daysUntilRevision, levelFor, nodeState, streak, totalXp, weeklyMinutes, type Activity } from "./progress.ts";

const corpus = "the token model reads the token. the model writes the next token. tokens make the model work.";

test("BPE is lossless and more merges never give more tokens", () => {
    const merges = trainBpe(corpus, 40);
    const text = "the  token\nmodel 🙂 tokenises";
    assert.equal(encodeBpe(text, merges).join(""), text);
    assert.ok(encodeBpe(text, merges).length < encodeBpe(text, merges.slice(0, 5)).length);
    assert.deepEqual(encodeBpe("", merges), []);
});

test("WordPiece marks continuations and unknown words", () => {
    const vocab = wordPieceVocab(trainBpe(corpus, 40));
    assert.equal(encodeWordPiece("tokenx!", vocab).join("").replaceAll("##", ""), "tokenx!");
    assert.deepEqual(encodeWordPiece("日本", vocab), ["[UNK]"]);
});

test("sampling respects temperature, top-p and length", () => {
    const counts = new Map([["a", 6], ["b", 3], ["c", 1]]);
    assert.deepEqual(nextTokenDistribution(counts, 0, 1), [{ token: "a", p: 1 }]);
    assert.equal(nextTokenDistribution(counts, 1, 0.5).length, 1);
    assert.equal(nextTokenDistribution(counts, 1, 1).length, 3);
    assert.ok(nextTokenDistribution(counts, 0.2, 1)[0].p > nextTokenDistribution(counts, 2, 1)[0].p);
    const model = trainNgram(corpus, 3);
    const options = { temperature: 0, topP: 1, maxTokens: 6 };
    assert.equal(generate(model, "the next", options).text.split(" ")[0], "token.");
    assert.equal(generate(model, "unseen words", options).tokens, 6);
    assert.equal(generate(trainNgram("", 2), "x", options).tokens, 0);
});

test("embeddings, PCA and search", () => {
    const [a, b, c] = ["train a neural network", "training neural networks", "chocolate cake recipe"].map((t) => embed(t));
    assert.ok(Math.abs(cosine(a, a) - 1) < 1e-9);
    assert.ok(cosine(a, b) > cosine(a, c));
    const points = pca2d([a, b, c]);
    const distance = (i: number, j: number) => Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
    assert.ok(distance(0, 1) < distance(0, 2));
    assert.deepEqual(pca2d([a, a]), [[0, 0], [0, 0]]);
    const docs = [{ title: "Self-attention", body: "queries and keys" }, { title: "Cakes", body: "attention to detail" }];
    assert.equal(search("Explain attention", docs)[0].title, "Self-attention");
    assert.deepEqual(search("zebra", docs), []);
    assert.deepEqual(search("zebra crossing attention", docs), []);
});

test("progress rules", () => {
    const now = new Date(2026, 2, 11, 15).getTime();
    const at = (day: number): Activity => ({ at: new Date(2026, 2, day, 23, 30).getTime(), kind: "lesson", label: `d${day}`, minutes: 10 });
    assert.equal(streak([], now), 0);
    assert.equal(streak([at(10), at(9), at(7)], now), 2);
    assert.equal(streak([at(11), at(10)], now), 2);
    const days = dailyCounts([at(10)], now, 2);
    assert.equal(days.length, 11);
    assert.deepEqual(days.at(-2), { day: "2026-03-10", count: 1 });
    assert.deepEqual(weeklyMinutes([at(7), at(8), at(10)], now, 2).map((w) => w.minutes), [10, 20]);
    assert.equal(daysUntilRevision(at(10).at, now), 6);
    assert.equal(daysUntilRevision(at(1).at, now), -3);
    assert.equal(totalXp([at(1), at(1)]), 20);
    assert.deepEqual(levelFor(50), { level: 2, next: 200, percent: 0 });

    const failed = { lessons: [0, 1], scores: [{ at: 1, score: 33 }], lastAt: 1 };
    assert.equal(courseStatus(2, undefined), "new");
    assert.equal(courseStatus(2, failed), "started");
    assert.equal(courseStatus(2, { ...failed, scores: [{ at: 1, score: 67 }] }), "completed");

    const nodes = [{ id: "a", requires: [] }, { id: "b", requires: ["a"], course: "x" }];
    assert.equal(nodeState(nodes[1], [], () => "new", nodes), "locked");
    assert.equal(nodeState(nodes[1], ["a"], () => "new", nodes), "available");
    assert.equal(nodeState(nodes[1], [], () => "completed", nodes), "done");
});

test("every lesson has a video and something to read", () => {
    assert.deepEqual(Object.keys(REFERENCES), COURSES.flatMap((c) => c.lessons.map((l) => l.title)));
    for (const [title, references] of Object.entries(REFERENCES)) {
        assert.deepEqual(new Set(references.map((r) => r.kind)), new Set(["video", "read"]), title);
        assert.ok(references.every((r) => r.url.startsWith("https://")), title);
    }
});

test("every lesson has an exercise that its solution passes and its starter fails", () => {
    const titles = COURSES.flatMap((c) => c.lessons.map((l) => l.title));
    assert.deepEqual(Object.keys(EXERCISES), titles);
    for (const [title, { starter, solution, checks }] of Object.entries(EXERCISES)) {
        const run = (code: string) => readResults(runInNewContext(gradedProgram(code, checks)));
        assert.deepEqual(run(solution).filter((r) => !r.pass), [], title);
        assert.ok(run(starter).some((r) => !r.pass), `${title}: the starter already passes`);
    }
});
