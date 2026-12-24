import type { Exercise } from "./content/exercises.ts";

export interface CheckResult {
    call: string;
    expected: string;
    actual: string;
    pass: boolean;
}

/* Runs after the learner's code, in the same worker, and returns the results as JSON. */
function grade(checks: Exercise["checks"]) {
    const show = (value: unknown) => {
        try {
            return JSON.stringify(value) ?? String(value);
        } catch {
            return String(value);
        }
    };
    const same = (a: unknown, b: unknown): boolean => {
        if (typeof a === "number" && typeof b === "number") return a === b || Math.abs(a - b) < 1e-9;
        if (typeof a !== "object" || typeof b !== "object" || !a || !b) return a === b;
        if (Array.isArray(a) !== Array.isArray(b)) return false;
        const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
        return Object.keys(x).length === Object.keys(y).length && Object.keys(y).every((key) => key in x && same(x[key], y[key]));
    };
    return JSON.stringify(
        checks.map(([call, expected]) => {
            try {
                const actual = (0, eval)(`(${call})`);
                return { call, expected: show(expected), actual: show(actual), pass: same(actual, expected) };
            } catch (error) {
                return { call, expected: show(expected), actual: String(error), pass: false };
            }
        })
    );
}

/** A program that ends with the check results. Its last value goes to `readResults`. */
export const gradedProgram = (code: string, checks: Exercise["checks"]) => `${code}\n;(${grade})(${JSON.stringify(checks)})`;

export const readResults = (value: string): CheckResult[] => JSON.parse(value);
