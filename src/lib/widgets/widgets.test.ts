/* The numbers come from the worked examples in the lessons, so a widget never disagrees with its lesson. */
import assert from "node:assert/strict";
import test from "node:test";
import { nextNumber, parseLesson, problemLine, ContentError } from "../content/parse.ts";
import { lessonTemplate } from "../content/templates.ts";
import { pick, reduceAxis, writeShape } from "./arrays.ts";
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
    const picks = (text: string, size = 5) => pick(text, size, 0);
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
