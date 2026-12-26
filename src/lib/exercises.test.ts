/* Runs every exercise in the same Python as the browser. One course only: COURSE=130 npm run test:exercises */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { loadPyodide } from "pyodide";
import { parseLesson, slugOf } from "./content/parse.ts";
import { exerciseRunner, usesNumpy, type CellRun, type Python } from "./exercise.ts";

const pyodide = await loadPyodide();
for (const wheel of readdirSync("vendor")) pyodide.unpackArchive(new Uint8Array(readFileSync(join("vendor", wheel))), "wheel");
const python = pyodide as unknown as Python;
const run = exerciseRunner(python);
const ROOT = join("content", "courses");
const cell = (code: string, session: string): CellRun => JSON.parse(python.globals.get("run_cell")(code, session));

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

    test(`the live code of ${folder} runs from top to bottom`, () => {
        for (const file of readdirSync(join(ROOT, folder)).filter((f) => f.endsWith(".md"))) {
            const source = readFileSync(join(ROOT, folder, file), "utf8");
            for (const [, code] of source.matchAll(/^```python run\n([\s\S]*?)^```$/gm)) {
                /* A block that is meant to fail says so: # raises ValueError */
                const expected = code.match(/# raises (\w+)/)?.[1];
                const { error } = cell(code, `${folder}/${file}`);
                if (expected) assert.match(error ?? "no error", new RegExp(expected), `${file}:\n${code}`);
                else assert.equal(error, null, `${file}:\n${code}`);
            }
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
    assert.equal(only("import torch").error, "Line 1: ModuleNotFoundError: No module named 'torch'. Python's standard library and NumPy are available here.");
    assert.match(only("name = input('Name?')").error!, /^Line 1: RuntimeError: input\(\) does not work here/);
    assert.match(only("import sys\ndef f(): sys.exit()", ["f()", "1"]).results![0].actual, /SystemExit/);
});

test("notebook cells share variables and show the value of their last expression", () => {
    assert.deepEqual(cell("import math\nx = 2\ndef half(n):\n\n    return n / x", "one"), { output: "", value: null, arrays: [], error: null });
    assert.deepEqual(cell("print('hi')\nhalf(3)", "one"), { output: "hi\n", value: "1.5", arrays: [], error: null });
    assert.equal(cell("'text'", "one").value, "'text'");
    assert.equal(cell("print(1)", "one").value, null, "None is not shown");
    assert.equal(cell("if True:\n    5", "one").value, null, "only an expression at the top level counts");
    assert.deepEqual(cell("", "one"), { output: "", value: null, arrays: [], error: null });
    assert.deepEqual(cell("y = 5\n1 / 0", "one"), { output: "", value: null, arrays: [], error: "Line 2: ZeroDivisionError: division by zero" });
    assert.equal(cell("y", "one").value, "5", "what ran before an error is kept");
    assert.match(cell("half('a')", "one").error!, /^Line 1: TypeError/, "the line in this cell, not in the cell that defined it");
    assert.match(cell("ok = 1\ndef f(:", "one").error!, /^Line 2: SyntaxError/);
    assert.match(run("x", []).error!, /NameError/, "exercises do not see the notebook");
    assert.match(cell("x", "two").error!, /NameError/, "a new session starts empty");
});

test("NumPy arrays can be checked against lists, and drawn", () => {
    const code = "import numpy as np\ndef f(): return np.arange(4).reshape(2, 2) / 2";
    assert.deepEqual(run(code, [["f()", "[[0, 0.5], [1, 1.5]]"], ["f().sum()", "3"], ["(f() > 0).any()", "True"], ["f().shape", "(2, 2)"], ["f()", "[[0, 1], [1, 1]]"]]).results!.map((r) => r.pass), [true, true, true, true, false]);
    assert.deepEqual(cell(`${code}\nf()`, "three").arrays, [{ shape: [2, 2], dtype: "float64", data: [0, 0.5, 1, 1.5] }]);
    assert.deepEqual(cell("f() > 0, np.array([np.nan]), 5, np.array(3)", "three").arrays, [{ shape: [2, 2], dtype: "bool", data: [0, 1, 1, 1] }, { shape: [1], dtype: "float64", data: [null] }]);
    assert.deepEqual(cell("np.zeros((500, 500))", "three").arrays, [], "too large to draw");
    assert.equal(usesNumpy("import math, numpy as np"), true);
    assert.equal(usesNumpy("  from numpy.linalg import inv"), true);
    assert.equal(usesNumpy("import math # not numpy\nx = 'import numpy'"), false);
});
