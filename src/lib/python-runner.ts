import type { Exercise } from "./content/types";
import { HARNESS, usesNumpy, type ArrayView, type CellRun, type PythonRun } from "./exercise";
import type { OutputLine } from "./js-runner";

const TIMEOUT_MS = 5000;

const LOST = " This cleared the Python variables, so run the earlier cells again.";

/* A worker cannot touch the page, and stopping it is the only way out of an endless loop. */
const WORKER_SOURCE = `
let python;
addEventListener("message", async ({ data }) => {
    try {
        if (data.load) {
            const { loadPyodide } = await import(data.load + "pyodide.mjs");
            python = await loadPyodide({ indexURL: data.load });
            python.runPython(data.harness);
            postMessage({ ready: true });
        } else if (data.numpy) {
            const response = await fetch(data.numpy);
            if (!response.ok) throw new Error(response.status);
            python.unpackArchive(new Uint8Array(await response.arrayBuffer()), "wheel");
            python.runPython("import numpy");
            postMessage({ ready: true });
        } else {
            postMessage({ result: python.globals.get(data.name)(...data.args) });
        }
    } catch (error) {
        postMessage({ failure: String(error) });
    }
});
`;

const file = (name: string) => new URL(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/pyodide/${name}`, window.location.origin).href;

/** Python in a worker. The app shares one, `python`, so that it starts once and stays warm between lessons. */
export class PythonRunner {
    private worker: Worker | null = null;
    private ready: Promise<void> | null = null;
    private numpy: Promise<void> | null = null;
    private cancel: ((reason: string) => void) | null = null;
    private running = false;
    /** Runs wait for the one before. */
    private queue: Promise<unknown> = Promise.resolve();
    /** Changes when Python starts again. Variables from an earlier start are gone. */
    starts = 0;
    private alone = 0;

    /** Gets Python ready early, and NumPy when the code needs it. A failed download is reported by the run. */
    preload(code = "") {
        this.queue = this.queue.then(() => this.load(code)).catch(() => {});
    }

    private async load(code = ""): Promise<void> {
        this.ready ??= this.start();
        await this.ready;
        if (usesNumpy(code)) await (this.numpy ??= this.ask({ numpy: file("numpy.whl") }));
    }

    private start() {
        const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
        this.worker = new Worker(url, { type: "module" });
        URL.revokeObjectURL(url);
        this.starts++;
        return this.ask({ load: file(""), harness: HARNESS });
    }

    /** Waits for the worker to load something. */
    private ask(message: object) {
        const worker = this.worker!;
        return new Promise<void>((resolve, reject) => {
            this.cancel = (reason) => reject(new Error(reason));
            const fail = () => {
                this.close();
                reject(new Error("Python could not be loaded. Check your connection, then try again."));
            };
            worker.onerror = fail;
            worker.onmessage = ({ data }) => (data.ready ? resolve() : fail());
            worker.postMessage(message);
        });
    }

    /** Runs the code, then the checks. Rejects only when Python cannot be loaded or the run is stopped. */
    async run(code: string, checks: Exercise["checks"], onReady?: () => void): Promise<PythonRun> {
        return { results: null, ...(await this.call<PythonRun>("run_exercise", [code, JSON.stringify(checks)], onReady)) };
    }

    /** Runs a cell. Cells with the same `session` share their variables; a new session clears the one before. */
    async runCell(code: string, session: string, onReady?: () => void): Promise<CellRun> {
        return { value: null, arrays: [], ...(await this.call<CellRun>("run_cell", [code, session], onReady, " This cleared the Python variables.")) };
    }

    /** The same result as JsRunner.runTimed, and the arrays to draw. Without a session, the code starts clean. The time does not include starting Python. */
    async runTimed(code: string, { session, onReady }: { session?: string; onReady: () => void }) {
        let start = performance.now();
        const lines: OutputLine[] = [];
        let arrays: ArrayView[] = [];
        const ready = () => {
            onReady();
            start = performance.now();
        };
        try {
            const run: Partial<CellRun> = await this.call<CellRun>("run_cell", [code, session ?? `alone-${++this.alone}`], ready, session && LOST);
            arrays = run.arrays ?? [];
            if (run.output) lines.push({ level: "log", text: run.output.replace(/\n$/, "") });
            if (run.value != null) lines.push({ level: "result", text: run.value });
            if (run.error) lines.push({ level: "error", text: run.error });
        } catch (error) {
            lines.push({ level: "error", text: (error as Error).message });
        }
        return { lines, arrays, ms: performance.now() - start, failed: lines.at(-1)?.level === "error" };
    }

    private call<Run>(name: string, args: [code: string, other: string], onReady?: () => void, lost = "") {
        const run = this.queue.then(() => this.callNow<Run>(name, args, onReady, lost));
        this.queue = run.catch(() => {});
        return run;
    }

    /** Calls a function of the harness. `lost` tells the learner what is gone when Python has to be stopped. */
    private async callNow<Run>(name: string, args: [string, string], onReady?: () => void, lost = ""): Promise<Run | { output: string; error: string }> {
        await this.load(args[0]);
        onReady?.();
        const worker = this.worker!;
        this.running = true;
        return new Promise<Run | { output: string; error: string }>((resolve, reject) => {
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
        }).finally(() => { this.running = false; });
    }

    private close() {
        this.worker?.terminate();
        this.worker = null;
        this.ready = null;
        this.numpy = null;
    }

    /** For the Stop button. */
    stop() {
        this.close();
        this.cancel?.("Stopped.");
        this.cancel = null;
    }

    /** For when the page is left: stops a run, but keeps an idle Python for the next page. */
    leave() {
        if (this.running) this.stop();
    }
}

export const python = new PythonRunner();
