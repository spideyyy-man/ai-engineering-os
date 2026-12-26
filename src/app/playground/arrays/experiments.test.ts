/* Runs every array experiment, and every change it offers, in the same Python as the browser. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { loadPyodide } from "pyodide";
import { valueNames } from "../../../components/labs/value-names.ts";
import { exerciseRunner, type CellRun, type Python } from "../../../lib/exercise.ts";
import { FILE_EXAMPLES, NOTEBOOK_EXAMPLES } from "../../../components/labs/starters.ts";
import { IDEAS } from "./experiments.ts";

const pyodide = await loadPyodide();
for (const wheel of readdirSync("vendor")) pyodide.unpackArchive(new Uint8Array(readFileSync(join("vendor", wheel))), "wheel");
const python = pyodide as unknown as Python;
exerciseRunner(python);
let sessions = 0;
const run = (code: string, session = `test-${++sessions}`): CellRun => JSON.parse(python.globals.get("run_cell")(code, session));

/* The answers say that these stop with an error. */
const FAILS = ["reshape(5, 2)", "a[[4]]", "[1, 2, 3]", "a @ a"];

for (const { name, experiments } of IDEAS) {
    test(`the experiments on ${name.toLowerCase()} run, and draw every value`, () => {
        for (const { title, code, tries } of experiments) {
            const { error, arrays } = run(code);
            assert.equal(error, null, title);
            assert.ok(arrays.length > 0, title);
            assert.equal(valueNames(code).length, arrays.length, `${title}: every array has a name`);
            for (const [from, to] of tries) {
                assert.equal(code.split(from).length, 2, `${title}: "${from}" must be in the code once`);
                const changed = run(code.replace(from, to));
                if (process.env.SHOW) console.log(`--- ${title}: ${to}\n${changed.error ?? changed.value}`);
                assert.equal(changed.error !== null, FAILS.includes(to), `${title}: ${to}: ${changed.error}`);
            }
        }
    });
}

test("the starters of the code lab and the notebook run", () => {
    for (const { name, content } of FILE_EXAMPLES) assert.equal(run(content).error, null, name);
    for (const { title, code } of NOTEBOOK_EXAMPLES) for (const cell of code) {
        const { error, arrays } = run(cell, title);
        assert.equal(error, null, title);
        assert.ok(arrays.length > 0, title);
    }
});

test("the names above the arrays are those of the last line", () => {
    assert.deepEqual(valueNames("a = 1\na, f(b, c)[0, 1], 'x, y'  # shown\n\n# end"), ["a", "f(b, c)[0, 1]", "'x, y'"]);
    assert.deepEqual(valueNames("np.array([\n    [1, 2],\n])"), []);
    assert.deepEqual(valueNames(""), []);
});
