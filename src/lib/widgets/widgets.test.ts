/* The numbers come from the worked examples in the lessons, so a widget never disagrees with its lesson. */
import assert from "node:assert/strict";
import test from "node:test";
import { nextNumber, parseLesson, problemLine, ContentError } from "../content/parse.ts";
import { lessonTemplate } from "../content/templates.ts";
import { pick as pickCells, reduceAxis, writeShape } from "./arrays.ts";
import { addNoise, generatePicture, guessPicture, NEXT_WORDS, noiseFor, pick } from "./generating.ts";
import { backprop, fitPolynomial, netLoss, noisySamples, runNet, startNet, trainNet, typicalError, type Net, type Point, type Sample } from "./learning.ts";
import { retrieve, runAgent, schedule } from "./serving.ts";
import { attention, bpeSteps, broadcastShape, chunkRanges, cosineOf, descend, judge, lora, memory, quantise, sampling } from "./maths.ts";

const near = (actual: number, expected: number, tolerance = 0.005) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not close to ${expected}`);

test("broadcasting lines shapes up from the right", () => {
    assert.deepEqual(broadcastShape([4, 3], [4, 1]), [4, 3]);
    assert.deepEqual(broadcastShape([4, 3], [3]), [4, 3]);
    assert.equal(broadcastShape([4, 3], [4]), null);
    assert.deepEqual(broadcastShape([3], [3, 1]), [3, 3]);
    assert.deepEqual(broadcastShape([8, 1, 6], [7, 1]), [8, 7, 6]);
});

test("an index or a slice picks what NumPy picks", () => {
    const picks = (text: string, size = 5) => pickCells(text, size, 0);
    assert.deepEqual(picks("-1"), { picks: [4], keeps: false });
    assert.deepEqual(picks(" 1 : 3 "), { picks: [1, 2], keeps: true });
    assert.deepEqual(picks("::2"), { picks: [0, 2, 4], keeps: true });
    assert.deepEqual(picks("::-1"), { picks: [4, 3, 2, 1, 0], keeps: true });
    assert.deepEqual(picks("-2:"), { picks: [3, 4], keeps: true });
    assert.deepEqual(picks("1:99"), { picks: [1, 2, 3, 4], keeps: true });
    assert.deepEqual(picks("99::-2"), { picks: [4, 2, 0], keeps: true });
    assert.deepEqual(picks("3:1"), { picks: [], keeps: true });
    assert.deepEqual(picks("3:-9:-1"), { picks: [3, 2, 1, 0], keeps: true });
    assert.deepEqual(picks("5"), { error: "IndexError: index 5 is out of bounds for axis 0 with size 5" });
    assert.deepEqual(picks("::0"), { error: "ValueError: slice step cannot be zero" });
    for (const text of ["", "a", "1:2:3:4", "1 2", "1.5"]) assert.ok("error" in picks(text), text);
});

test("a reduction collapses one axis", () => {
    const a = [[1, 2, 3], [4, 5, 6]];
    const values = (axis: 0 | 1 | null, name: "sum" | "mean" | "max") => reduceAxis(a, axis, name).map((r) => r.value);
    assert.deepEqual(values(0, "sum"), [5, 7, 9]);
    assert.deepEqual(values(1, "mean"), [2, 5]);
    assert.deepEqual(values(null, "max"), [6]);
    assert.deepEqual(reduceAxis(a, 1, "sum")[1].cells, [[1, 0], [1, 1], [1, 2]]);
    assert.deepEqual([[3], [3, 1]].map(writeShape), ["(3,)", "(3, 1)"]);
});

test("gradient descent converges, or diverges when the rate is too high", () => {
    const path = descend(0, 0.1, 3);
    [0, 0.6, 1.08, 1.464].forEach((w, i) => near(path[i], w, 1e-9));
    assert.equal(descend(0, 0.5, 1)[1], 3);
    near(Math.abs(descend(0, 1.1, 1)[1] - 3), 3.6, 1e-9);
});

test("temperature, then top-p", () => {
    const probs = [0.5, 0.3, 0.15, 0.05];
    assert.deepEqual(sampling(probs, 0, 1), [1, 0, 0, 0]);
    sampling(probs, 1, 1).forEach((p, i) => near(p, probs[i], 1e-9));
    const topP = sampling(probs, 1, 0.8);
    near(topP[0], 0.625, 1e-9);
    near(topP[1], 0.375, 1e-9);
    assert.deepEqual(topP.slice(2), [0, 0]);
    near(sampling(probs, 0.5, 1)[0], 0.68);
});

test("attention weights add up to 1, and the mask hides later tokens", () => {
    const [row] = attention([[1, 0]], [[1, 0], [0, 1]], false);
    near(row[0].scaled, 0.71);
    near(row[0].weight, 0.67);
    const vectors = [[1, 0], [0, 1], [1, 1]];
    const masked = attention(vectors, vectors, true);
    assert.deepEqual(masked[0].map((c) => c.weight), [1, 0, 0]);
    masked.forEach((r) => near(r.reduce((sum, c) => sum + c.weight, 0), 1, 1e-9));
});

test("byte-pair encoding merges the most frequent pair and then stops", () => {
    const steps = bpeSteps("low low lower");
    assert.equal(steps.length, 3);
    assert.deepEqual(steps[0].pairs[0], { pair: ["l", "o"], count: 3 });
    assert.deepEqual(steps[1].pairs[0], { pair: ["lo", "w"], count: 3 });
    assert.deepEqual(steps[2].words, [["low"], ["low"], ["low", "e", "r"]]);
    assert.deepEqual(bpeSteps("  ")[0], { words: [], pairs: [] });
    assert.deepEqual(bpeSteps("aaa aaa")[1].words, [["aa", "a"], ["aa", "a"]]);
});

test("cosine compares direction, not length", () => {
    near(cosineOf([1, 0], [3, 3])!, 0.71);
    near(cosineOf([1, 0], [0.9, 0.1])!, 0.99);
    near(cosineOf([1, 0], [-2, 0])!, -1, 1e-9);
    assert.equal(cosineOf([0, 0], [1, 1]), null);
});

test("LoRA and memory match the lessons", () => {
    assert.deepEqual(lora(1000, 1000, 4), { full: 1_000_000, trained: 8000, share: 0.008 });
    assert.equal(lora(4096, 4096, 8).trained, 65_536);
    const used = memory({ parameters: 8, weightBits: 16, layers: 32, kvHeads: 8, tokens: 8000, conversations: 7 });
    assert.equal(used.bytesPerToken, 131_072);
    assert.equal(used.weights, 16);
    near(used.perConversation, 1.05);
    assert.ok(used.total <= 24 && used.total + used.perConversation > 24);
});

test("chunks start size minus overlap apart and end with the text", () => {
    assert.deepEqual(chunkRanges(1000, 300, 50), [[0, 300], [250, 550], [500, 800], [750, 1000]]);
    assert.deepEqual(chunkRanges(4, 2, 0), [[0, 2], [2, 4]]);
    assert.deepEqual(chunkRanges(0, 3, 1), []);
});

test("quantisation rounds to the nearest level", () => {
    const { scale, values, worst } = quantise([-1, 0.2, 0.6], 4);
    near(scale, 0.143);
    assert.deepEqual(values.map((v) => v.stored), [-7, 1, 4]);
    near(worst, 0.057, 0.001);
    assert.ok(quantise([-1, 0.2, 0.6], 8).worst < worst);
});

test("a judge that passes everything agrees often and finds nothing", () => {
    assert.deepEqual(judge(80, 20, 80, 0), { agreement: 0.8, onPasses: 1, onFails: 0 });
    assert.deepEqual(judge(80, 20, 72, 17), { agreement: 0.89, onPasses: 0.9, onFails: 0.85 });
});

test("backpropagation gives the gradients of the lesson, and none behind a dead ReLU", () => {
    const { sum, h, guess, error, loss, dError, dW2, dH, dSum, dW1 } = backprop(1.5, 2, 2, 5);
    assert.deepEqual([sum, h, guess, error, loss], [3, 3, 6, 1, 1]);
    assert.deepEqual([dError, dW2, dH, dSum, dW1], [2, 6, 4, 4, 8]);
    near(backprop(-1.5, 2, 2, 5).dW1, 0, 0);
    const h2 = 1e-5;
    near((backprop(0.5 + h2, -1, 2, 5).loss - backprop(0.5 - h2, -1, 2, 5).loss) / (2 * h2), backprop(0.5, -1, 2, 5).dW1, 1e-4);
});

const SWITCHES: Point[] = [
    { at: [-1, -1], label: 0 },
    { at: [1, -1], label: 1 },
    { at: [-1, 1], label: 1 },
    { at: [1, 1], label: 0 },
];

test("one training step follows the measured gradient of the loss", () => {
    const net = startNet(4);
    const rate = 0.01;
    const next = trainNet(net, SWITCHES, true, rate);
    const slope = (change: (copy: Net, by: number) => void) => {
        const at = (by: number) => {
            const copy = structuredClone(net);
            change(copy, by);
            return netLoss(copy, SWITCHES, true).loss;
        };
        return (at(1e-5) - at(-1e-5)) / 2e-5;
    };
    for (let i = 0; i < 3; i++) {
        near((net.into[i][0] - next.into[i][0]) / rate, slope((n, by) => (n.into[i][0] += by)), 1e-4);
        near((net.bias[i] - next.bias[i]) / rate, slope((n, by) => (n.bias[i] += by)), 1e-4);
        near((net.out[i] - next.out[i]) / rate, slope((n, by) => (n.out[i] += by)), 1e-4);
    }
    near((net.outBias - next.outBias) / rate, slope((n, by) => (n.outBias += by)), 1e-4);
});

test("a small network learns the switch problem only with a bend", () => {
    const train = (bend: boolean) => {
        let net = startNet(4);
        for (let i = 0; i < 1200; i++) net = trainNet(net, SWITCHES, bend, 0.5);
        return net;
    };
    assert.equal(netLoss(train(true), SWITCHES, true).right, 4);
    assert.ok(netLoss(train(false), SWITCHES, false).loss > 0.69);
    assert.ok(runNet(train(true), [1, -1], true).probability > 0.9);
});

test("a polynomial of high degree hits its own points and misses new ones", () => {
    const parabola: Sample[] = [-1, -0.4, 0, 0.5, 1].map((x) => [x, 2 * x * x - x + 3]);
    near(fitPolynomial(parabola, 2)(0.7), 2 * 0.49 - 0.7 + 3, 1e-9);
    const [train, fresh] = [noisySamples(10, 3), noisySamples(40, 99)];
    const [good, wild] = [fitPolynomial(train, 3), fitPolynomial(train, 9)];
    near(typicalError(wild, train), 0, 1e-6);
    assert.ok(typicalError(wild, fresh) > 3 * typicalError(good, fresh));
});

test("next words have probabilities that add up to 1, and a number picks one", () => {
    for (const next of NEXT_WORDS.values()) near(next.reduce((sum, { probability }) => sum + probability, 0), 1, 1e-9);
    assert.deepEqual(NEXT_WORDS.get("ran")!.map(({ word }) => word), ["to", "after"]);
    assert.deepEqual([0, 0.49, 0.5, 0.95].map((at) => pick([0.5, 0.3, 0.2], at)), [0, 0, 1, 2]);
    assert.equal(pick([0.6, 0.3999, 0], 0.99999), 1);
});

test("diffusion mixes as in the lesson, blurs in one step and finds a picture in many", () => {
    near(addNoise([0.5], [-0.5], 0.36)[0], -0.1, 1e-9);
    const world = [[1, 1, -1, -1, 1, -1], [-1, 1, 1, -1, -1, 1]];
    near(guessPicture([0, 0, 0, 0, 0, 0], 0.5, world).guess[0], 0, 1e-9);
    const noise = noiseFor(6, 1);
    const distance = (steps: number) => {
        const { x } = generatePicture(noise, steps, world)[steps];
        return Math.min(...world.map((picture) => Math.max(...picture.map((v, i) => Math.abs(v - x[i])))));
    };
    assert.ok(distance(1) > 0.5);
    assert.ok(distance(20) < 0.05);
});

test("retrieval finds the nearest chunks, and nothing for words it does not know", () => {
    assert.equal(retrieve("Can I book first class to Lyon?", 2).found[0], 0);
    assert.equal(retrieve("How much can a hotel cost?", 1).found[0], 1);
    assert.equal(retrieve("Is parental leave paid?", 3).found.length, 3);
    assert.deepEqual(retrieve("Hello there", 3).found, []);
});

test("the agent sends the tokens of the lesson, and an empty result makes it repeat itself", () => {
    const run = runAgent("works", 6);
    assert.deepEqual(run.steps.map((s) => s.tokens), [1000, 1200, 1400]);
    assert.ok(run.answered);
    const silent = runAgent("silent", 6);
    assert.equal(silent.answered, false);
    assert.equal(silent.steps.reduce((sum, s) => sum + s.tokens, 0), 9000);
    assert.equal(runAgent("clear", 6).steps.length, 4);
    assert.equal(runAgent("works", 2).answered, false);
});

test("static batching wastes the places of the lesson, continuous batching fills them", () => {
    assert.equal(schedule([10, 10, 10, 100], 4, false).used, 0.325);
    const lengths = [4, 4, 4, 12, 4, 4, 4, 4];
    const [fixed, flowing] = [schedule(lengths, 4, false), schedule(lengths, 4, true)];
    assert.equal(fixed.jobs[4].start, 12);
    assert.equal(flowing.jobs[4].start, 4);
    assert.deepEqual([fixed.steps, flowing.steps], [16, 12]);
    assert.equal(schedule([5, 5, 5, 5], 4, true).steps, schedule([5, 5, 5, 5], 4, false).steps);
});

test("new files get a number that fits their place", () => {
    const names = ["10-a.md", "20-b.md", "25-c.md", "course.md"];
    assert.equal(nextNumber(names, 2), "30");
    assert.equal(nextNumber([], 3), "010");
    assert.equal(nextNumber(names, 2, ""), "05");
    assert.equal(nextNumber(names, 2, "10-a.md"), "15");
    assert.equal(nextNumber(names, 2, "25-c.md"), "30");
    assert.equal(nextNumber(["10-a.md", "11-b.md"], 2, "10-a.md"), null);
});

test("problems name the line, and unknown widgets the ones that exist", () => {
    const good = lessonTemplate("Test");
    const problem = (source: string) => {
        try {
            parseLesson("test", source);
        } catch (error) {
            assert.ok(error instanceof ContentError);
            return { message: error.message, line: problemLine(source, error) };
        }
        assert.fail("The lesson was accepted.");
    };
    const lineOf = (source: string, text: string) => source.split("\n").findIndex((l) => l.includes(text)) + 1;
    const widget = good.replace("## Common mistakes", "```widget\nsoft-max\n```\n\n## Common mistakes");
    assert.match(problem(widget).message, /no widget called "soft-max".*softmax-temperature/);
    assert.equal(problem(widget).line, lineOf(widget, "soft-max"));
    assert.ok(parseLesson("test", widget.replace("soft-max", "softmax-temperature")));
    const minutes = good.replace("minutes: 5", "minutes: five");
    assert.equal(problem(minutes).line, 3);
    const section = good.replace("# Hints", "# Hint");
    assert.equal(problem(section).line, lineOf(section, "# Hint"));
    assert.equal(problem(good.replace("```python checks", "```python check")).line, undefined);
});
