/* Runs every exercise in the same Python as the browser. One course only: COURSE=130 npm run test:exercises */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { loadPyodide } from "pyodide";
import { parseLesson, slugOf } from "./content/parse.ts";
import { exerciseRunner, type Python } from "./exercise.ts";

const run = exerciseRunner((await loadPyodide()) as unknown as Python);
const ROOT = join("content", "courses");

for (const folder of readdirSync(ROOT).filter((f) => f.startsWith(process.env.COURSE ?? ""))) {
    test(`the exercises of ${folder} are passed by the solution and failed by the starter`, () => {
        for (const file of readdirSync(join(ROOT, folder)).filter((f) => f.endsWith(".md") && f !== "course.md")) {
            const { starter, solution, checks } = parseLesson(slugOf(file), readFileSync(join(ROOT, folder, file), "utf8")).exercise;
            const solved = run(solution, checks);
            assert.equal(solved.error, null, file);
            assert.deepEqual(solved.results!.filter((r) => !r.pass), [], file);
            const started = run(starter, checks);
            assert.equal(started.error, null, `${file}: the starter must run`);
            assert.ok(started.results!.some((r) => !r.pass), `${file}: the starter already passes`);
        }
    });
}

test("the code runner reports what a learner needs to know", () => {
    const only = (code: string, ...checks: [string, string][]) => run(code, checks);
    assert.equal(only("x = 1\ny = x / 0").error, "Line 2: ZeroDivisionError: division by zero");
    assert.match(only("def f(:").error!, /^Line 1: SyntaxError/);
    const result = only("def f(x):\n    print('seen', x)\n    return (x, x / 3)", ["f(1)", "[1, 0.3333333333]"], ["f(1)", "[True, 0.3]"], ["f()", "1"]);
    assert.deepEqual(result.results!.map((r) => r.pass), [true, false, false]);
    assert.equal(result.output, "seen 1\nseen 1\n");
    assert.match(result.results![2].actual, /^TypeError: .*missing 1 required/);
    assert.deepEqual(only("f = lambda: x", ["f()", "1"]).results![0].actual, "Line 1: NameError: name 'x' is not defined");
    assert.equal(only("secret = 1").error, null);
    assert.match(only("secret").error!, /NameError/, "nothing is left from the run before");
    assert.ok(only("while True:\n    print('x' * 1000)\n    n = globals().get('n', 0) + 1\n    if n > 100: break").output.length <= 20_000);
});
