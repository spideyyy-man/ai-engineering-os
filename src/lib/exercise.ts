/*
 * Runs and checks Python. Pyodide is Python compiled for the browser: the same interpreter runs here,
 * in the worker (python-runner.ts) and in the tests.
 */
import type { Exercise } from "./content/types.ts";

export interface CheckResult {
    call: string;
    expected: string;
    actual: string;
    pass: boolean;
}

/** What one run of the code gives. */
export interface PythonRun {
    output: string;
    /** The Python error that stopped the code, with the line in the learner's code. */
    error: string | null;
    /** Null when the code stopped before the checks. */
    results: CheckResult[] | null;
}

/**
 * Defines `run_exercise(code, checks)`, which returns JSON. The learner's code gets its own namespace each time.
 * Checks are Python too. A tuple equals a list with the same values, and floats may differ a little.
 */
export const HARNESS = String.raw`
import ast, contextlib, io, json, math, traceback

FILE = "your code"
MAX_OUTPUT = 20_000

class Output(io.StringIO):
    def write(self, text):
        if self.tell() < MAX_OUTPUT:
            super().write(text[: MAX_OUTPUT - self.tell()])
        return len(text)

def explain(error):
    if isinstance(error, SyntaxError):
        where = error.lineno if error.filename == FILE else None
        text = f"{type(error).__name__}: {error.msg}"
    else:
        lines = [f.lineno for f in traceback.extract_tb(error.__traceback__) if f.filename == FILE]
        where = lines[-1] if lines else None
        text = "".join(traceback.format_exception_only(error)).strip()
    return f"Line {where}: {text}" if where else text

def same(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return a is b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a == b or math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9) or (a != a and b != b)
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(same(a[k], b[k]) for k in b)
    return type(a) is type(b) and a == b

def check(call, expected, names):
    want = eval(expected, {"nan": math.nan, "inf": math.inf})
    try:
        got = eval(call, names)
        return {"call": call, "expected": repr(want), "actual": repr(got), "pass": bool(same(got, want))}
    except Exception as error:
        return {"call": call, "expected": repr(want), "actual": explain(error), "pass": False}

def run_exercise(code, checks):
    out, error, results = Output(), None, None
    names = {"__name__": "__main__"}
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            exec(compile(code, FILE, "exec"), names)
        except BaseException as e:
            error = explain(e)
        if error is None:
            results = [check(call, expected, names) for call, expected in json.loads(checks)]
    return json.dumps({"output": out.getvalue(), "error": error, "results": results})
`;

/** The part of Pyodide used here. */
export interface Python {
    runPython: (code: string) => unknown;
    globals: { get: (name: string) => (code: string, checks: string) => string };
}

/** For a loaded Pyodide: returns a function that runs an exercise. */
export function exerciseRunner(python: Python) {
    python.runPython(HARNESS);
    const run = python.globals.get("run_exercise");
    return (code: string, checks: Exercise["checks"]): PythonRun => JSON.parse(run(code, JSON.stringify(checks)));
}
