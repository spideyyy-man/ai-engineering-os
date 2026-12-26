import type { Exercise } from "@/lib/content/types";
import type { PythonRun } from "@/lib/exercise";
import { PythonRunner } from "@/lib/python-runner";

export interface ExerciseTest {
    ok: boolean;
    message: string;
    /** What went wrong, one line for each check. */
    details: string[];
}

/** The solution must pass every check, and the starter must fail at least one. */
export async function testExercise({ solution, starter, checks }: Exercise): Promise<ExerciseTest> {
    const runner = new PythonRunner();
    try {
        const solved = await runner.run(solution, checks);
        const started = await runner.run(starter, checks);
        return judge(solved, started, checks.length);
    } catch (error) {
        return { ok: false, message: (error as Error).message, details: [] };
    } finally {
        runner.close();
    }
}

function judge(solved: PythonRun, started: PythonRun, count: number): ExerciseTest {
    if (!solved.results) return { ok: false, message: "The solution stops with an error.", details: [solved.error ?? ""] };
    const wrong = solved.results.filter((r) => !r.pass);
    if (wrong.length) {
        return { ok: false, message: `The solution fails ${wrong.length} of ${count} checks.`, details: wrong.map((r) => `${r.call} should be ${r.expected}, but is ${r.actual}`) };
    }
    if (started.results?.every((r) => r.pass)) return { ok: false, message: "The starter code already passes every check, so there is nothing left to solve.", details: [] };
    return { ok: true, message: `The solution passes ${count === 1 ? "the check" : `all ${count} checks`}, and the starter code does not.`, details: [] };
}
