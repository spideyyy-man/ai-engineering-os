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

/** An array to draw. `data` holds the numbers in row order; true and false are 1 and 0, and null is nan or infinity. */
export interface ArrayView {
    shape: number[];
    dtype: string;
    data: (number | null)[];
}

/** What one run of a notebook cell gives. */
export interface CellRun {
    output: string;
    /** The value of the last expression, as Python writes it. Null when there is none, or when it is None. */
    value: string | null;
    /** The NumPy arrays in that value: the value itself, or the items of a tuple such as `a, b, a + b`. */
    arrays: ArrayView[];
    error: string | null;
}

/**
 * Defines two functions that return JSON.
 * `run_exercise(code, checks)` gives the learner's code its own namespace each time. Checks are Python too.
 * A tuple equals a list with the same values, and floats may differ a little.
 * `run_cell(code, session)` keeps the variables for the next cell of the same session.
 */
export const HARNESS = String.raw`
import ast, builtins, contextlib, io, itertools, json, math, traceback

FILE = "your code"
MAX_OUTPUT = 20_000
MAX_DRAWN = 100 * 100 * 3

class Output(io.StringIO):
    def write(self, text):
        if self.tell() < MAX_OUTPUT:
            super().write(text[: MAX_OUTPUT - self.tell()])
        return len(text)

def no_input(prompt=""):
    raise RuntimeError("input() does not work here. Write the value in the code instead.")

builtins.input = no_input

def explain(error, file=FILE):
    if isinstance(error, SyntaxError):
        where = error.lineno if error.filename == file else None
        text = f"{type(error).__name__}: {error.msg}"
    else:
        lines = [f.lineno for f in traceback.extract_tb(error.__traceback__) if f.filename == file]
        where = lines[-1] if lines else None
        text = "".join(traceback.format_exception_only(error)).strip()
        if isinstance(error, ModuleNotFoundError):
            text = f"ModuleNotFoundError: No module named {error.name!r}. Python's standard library and NumPy are available here."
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

def is_numpy(value):
    return type(value).__module__.split(".")[0] == "numpy" and hasattr(value, "tolist")

def plain(value):
    """NumPy values as Python lists and numbers, so that a check can write [1, 2]."""
    if is_numpy(value):
        return value.tolist()
    if isinstance(value, (list, tuple)):
        return type(value)(map(plain, value)) if type(value) in (list, tuple) else value
    if type(value) is dict:
        return {key: plain(item) for key, item in value.items()}
    return value

def views(value):
    arrays = value if isinstance(value, tuple) else (value,)
    return [
        {"shape": a.shape, "dtype": str(a.dtype), "data": [x if math.isfinite(x) else None for x in a.astype(float).ravel().tolist()]}
        for a in arrays[:6]
        if is_numpy(a) and getattr(a, "dtype", None) is not None and a.dtype.kind in "biuf" and 1 <= a.ndim <= 3 and 0 < a.size <= MAX_DRAWN
    ]

def check(call, expected, names):
    want = eval(expected, {"nan": math.nan, "inf": math.inf})
    try:
        got = eval(call, names)
        return {"call": call, "expected": repr(want), "actual": repr(got), "pass": bool(same(plain(got), want))}
    except BaseException as error:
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

sessions = {}
runs = itertools.count(1)

def run_cell(code, session):
    if session not in sessions:
        sessions.clear()
        sessions[session] = {"__name__": "__main__"}
    names = sessions[session]
    # Its own name, so that an error in a function from another cell gives the line of the call in this one.
    file = f"run {next(runs)}"
    out, value, arrays, error = Output(), None, [], None
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            tree = ast.parse(code, file)
            last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
            exec(compile(tree, file, "exec"), names)
            if last:
                result = eval(compile(ast.Expression(last.value), file, "eval"), names)
                value = None if result is None else repr(result)[:MAX_OUTPUT]
                arrays = views(result)
        except BaseException as e:
            error = explain(e, file)
    return json.dumps({"output": out.getvalue(), "value": value, "arrays": arrays, "error": error})
`;

/** The part of Pyodide used here. */
export interface Python {
    runPython: (code: string) => unknown;
    globals: { get: (name: string) => (...args: (string | number)[]) => string };
}

/** Whether the code needs NumPy, which is loaded only then. */
export const usesNumpy = (code: string) => /^\s*(?:import|from)\b[^\n#]*\bnumpy\b/m.test(code);

/** For a loaded Pyodide: returns a function that runs an exercise. */
export function exerciseRunner(python: Python) {
    python.runPython(HARNESS);
    const run = python.globals.get("run_exercise");
    return (code: string, checks: Exercise["checks"]): PythonRun => JSON.parse(run(code, JSON.stringify(checks)));
}
