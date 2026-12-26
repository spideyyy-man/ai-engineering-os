import type { Exercise } from "./content/types";
import { HARNESS, type CellRun, type PythonRun } from "./exercise";
import type { OutputLine } from "./js-runner";

const TIMEOUT_MS = 5000;

/* A worker cannot touch the page, and stopping it is the only way out of an endless loop. */
const WORKER_SOURCE = `
let functions;
addEventListener("message", async ({ data }) => {
    try {
        if (data.load) {
            const { loadPyodide } = await import(data.load + "pyodide.mjs");
            const python = await loadPyodide({ indexURL: data.load });
            python.runPython(data.harness);
            functions = python.globals;
            postMessage({ ready: true });
        } else {
            postMessage({ result: functions.get(data.name)(...data.args) });
        }
    } catch (error) {
        postMessage({ failure: String(error) });
    }
});
`;

export class PythonRunner {
    private worker: Worker | null = null;
    private ready: Promise<void> | null = null;
    private cancel: ((reason: string) => void) | null = null;
    private session = 0;

    /** Downloads and starts Python. Safe to call early and often. */
    load(): Promise<void> {
        this.ready ??= new Promise<void>((resolve, reject) => {
            const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
            const worker = new Worker(url, { type: "module" });
            URL.revokeObjectURL(url);
            this.worker = worker;
            this.cancel = (reason) => reject(new Error(reason));
            const fail = () => {
                this.close();
                reject(new Error("Python could not be loaded. Check your connection, then try again."));
            };
            worker.onerror = fail;
            worker.onmessage = ({ data }) => (data.ready ? resolve() : fail());
            const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
            worker.postMessage({ load: new URL(`${base}/pyodide/`, window.location.origin).href, harness: HARNESS });
        });
        return this.ready;
    }

    /** Runs the code, then the checks. Rejects only when Python cannot be loaded or the run is stopped. */
    async run(code: string, checks: Exercise["checks"]): Promise<PythonRun> {
        return { results: null, ...(await this.call<PythonRun>("run_exercise", [code, JSON.stringify(checks)])) };
    }

    /** Runs a notebook cell, which shares its variables with the cells after it. */
    async runCell(code: string): Promise<CellRun> {
        return { value: null, ...(await this.call<CellRun>("run_cell", [code, this.session], " This cleared the Python variables, so run the earlier cells again.")) };
    }

    /** The next cell starts without variables. */
    clearVariables() {
        this.session++;
    }

    /** The same result as JsRunner.runTimed. The time does not include starting Python. */
    async runTimed(code: string, { cell = false, onReady }: { cell?: boolean; onReady: () => void }) {
        let start = performance.now();
        const lines: OutputLine[] = [];
        try {
            await this.load();
            onReady();
            start = performance.now();
            const run: Partial<CellRun> = cell ? await this.runCell(code) : await this.run(code, []);
            if (run.output) lines.push({ level: "log", text: run.output.replace(/\n$/, "") });
            if (run.value != null) lines.push({ level: "result", text: run.value });
            if (run.error) lines.push({ level: "error", text: run.error });
        } catch (error) {
            lines.push({ level: "error", text: (error as Error).message });
        }
        return { lines, ms: performance.now() - start, failed: lines.at(-1)?.level === "error" };
    }

    /** Calls a function of the harness. `lost` tells the learner what is gone when Python has to be stopped. */
    private async call<Run>(name: string, args: (string | number)[], lost = ""): Promise<Run | { output: string; error: string }> {
        await this.load();
        const worker = this.worker!;
        return new Promise((resolve, reject) => {
            const giveUp = (reason: string) => {
                this.close();
                this.cancel = null;
                resolve({ output: "", error: reason + lost });
                void this.load().catch(() => {}); // ready for the next try
            };
            const timer = setTimeout(() => giveUp(`Stopped after ${TIMEOUT_MS / 1000} seconds. Is there a loop that never ends?`), TIMEOUT_MS);
            this.cancel = (reason) => {
                clearTimeout(timer);
                reject(new Error(reason + lost));
            };
            worker.onmessage = ({ data }) => {
                clearTimeout(timer);
                this.cancel = null;
                /* Python itself broke down, so it cannot be used again. */
                if (data.failure) giveUp(data.failure);
                else resolve(JSON.parse(data.result));
            };
            worker.postMessage({ name, args });
        });
    }

    close() {
        this.worker?.terminate();
        this.worker = null;
        this.ready = null;
    }

    /** For the Stop button, and for when the page is left. */
    stop() {
        this.close();
        this.cancel?.("Stopped.");
        this.cancel = null;
    }
}
