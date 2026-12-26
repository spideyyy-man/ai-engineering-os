import type { Exercise } from "@/lib/content/types";
import { gradedProgram, readResults } from "@/lib/exercise";
import { JsRunner } from "@/lib/js-runner";

export interface ExerciseTest {
    ok: boolean;
    message: string;
    /** What went wrong, one line for each check. */
    details: string[];
}

/** Runs one version of the code, as the lesson page does. */
async function grade(code: string, checks: Exercise["checks"]) {
    const runner = new JsRunner();
    const lines = await runner.run(gradedProgram(code, checks));
    runner.reset();
    const last = lines.at(-1);
    return last?.level === "result" ? { results: readResults(last.text) } : { error: last?.text ?? "The code gave no result." };
}

/** The solution must pass every check, and the starter must fail at least one. */
export async function testExercise({ solution, starter, checks }: Exercise): Promise<ExerciseTest> {
    const [solved, started] = await Promise.all([grade(solution, checks), grade(starter, checks)]);
    if (solved.error !== undefined) return { ok: false, message: "The solution stops with an error.", details: [solved.error] };
    const wrong = solved.results.filter((r) => !r.pass);
    if (wrong.length) {
        return { ok: false, message: `The solution fails ${wrong.length} of ${checks.length} checks.`, details: wrong.map((r) => `${r.call} should be ${r.expected}, but is ${r.actual}`) };
    }
    if (started.results?.every((r) => r.pass)) return { ok: false, message: "The starter code already passes every check, so there is nothing left to solve.", details: [] };
    return { ok: true, message: `The solution passes ${checks.length === 1 ? "the check" : `all ${checks.length} checks`}, and the starter code does not.`, details: [] };
}
