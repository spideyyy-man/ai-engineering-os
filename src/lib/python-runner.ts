import type { Exercise } from "./content/types";
import { HARNESS, type PythonRun } from "./exercise";

const TIMEOUT_MS = 5000;

/* A worker cannot touch the page, and stopping it is the only way out of an endless loop. */
const WORKER_SOURCE = `
let run;
addEventListener("message", async ({ data }) => {
    try {
        if (data.load) {
            const { loadPyodide } = await import(data.load + "pyodide.mjs");
            const python = await loadPyodide({ indexURL: data.load });
            python.runPython(data.harness);
            run = python.globals.get("run_exercise");
            postMessage({ ready: true });
        } else {
            postMessage({ result: run(data.code, data.checks) });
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

    /** Runs the code, then the checks. Rejects only when Python cannot be loaded or the page is left. */
    async run(code: string, checks: Exercise["checks"]): Promise<PythonRun> {
        await this.load();
        const worker = this.worker!;
        return new Promise((resolve, reject) => {
            const stopped = (error: string) => resolve({ output: "", error, results: null });
            const timer = setTimeout(() => {
                this.close();
                stopped(`Stopped after ${TIMEOUT_MS / 1000} seconds. Is there a loop that never ends?`);
                void this.load().catch(() => {}); // ready for the next try
            }, TIMEOUT_MS);
            this.cancel = (reason) => {
                clearTimeout(timer);
                reject(new Error(reason));
            };
            worker.onmessage = ({ data }) => {
                clearTimeout(timer);
                this.cancel = null;
                if (data.failure) stopped(data.failure);
                else resolve(JSON.parse(data.result));
            };
            worker.postMessage({ code, checks: JSON.stringify(checks) });
        });
    }

    close() {
        this.worker?.terminate();
        this.worker = null;
        this.ready = null;
    }

    /** For when the page is left. */
    stop() {
        this.close();
        this.cancel?.("Stopped.");
        this.cancel = null;
    }
}
