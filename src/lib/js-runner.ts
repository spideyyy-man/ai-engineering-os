export interface OutputLine {
    level: "log" | "warn" | "error" | "result";
    text: string;
}

const TIMEOUT_MS = 3000;

/* Runs in a Web Worker: no access to the page, and an endless loop can be stopped. */
const WORKER_SOURCE = `
const MAX_LINES = 500;
let lines = 0;
const send = (level, text) => { if (level === "result" || lines++ < MAX_LINES) postMessage({ level, text }); };
const format = (value) => {
    if (typeof value === "string") return value;
    if (value instanceof Error) return String(value);
    try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
};
for (const name of ["log", "info", "warn", "error"]) {
    console[name] = (...args) => send(name === "info" ? "log" : name, args.map(format).join(" "));
}
addEventListener("message", async ({ data }) => {
    lines = 0;
    try {
        const result = await (0, eval)(data);
        if (result !== undefined) send("result", format(result));
    } catch (error) {
        send("error", String(error));
    }
    postMessage({ done: true });
});
`;

/** Runs JavaScript in a worker. Globals survive between runs until `reset`. */
export class JsRunner {
    private worker: Worker | null = null;
    private stop: ((reason: string) => void) | null = null;

    run(code: string): Promise<OutputLine[]> {
        if (!this.worker) {
            const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
            this.worker = new Worker(url);
            URL.revokeObjectURL(url);
        }
        const worker = this.worker;
        return new Promise((resolve) => {
            const output: OutputLine[] = [];
            const finish = () => {
                clearTimeout(timer);
                this.stop = null;
                resolve(output);
            };
            this.stop = (reason) => {
                worker.terminate();
                this.worker = null;
                output.push({ level: "error", text: reason });
                finish();
            };
            const timer = setTimeout(() => this.stop?.(`Stopped after ${TIMEOUT_MS / 1000} seconds.`), TIMEOUT_MS);
            worker.onmessage = ({ data }) => (data.done ? finish() : output.push(data));
            /* shortcut: top-level const/let/class become var by line, so later cells can see them; use a parser if a multi-line string ever needs such a line. */
            worker.postMessage(code.replace(/^(?:const|let)\s+/gm, "var ").replace(/^class\s+(\w+)/gm, "var $1 = class $1"));
        });
    }

    reset() {
        if (this.stop) return this.stop("Stopped.");
        this.worker?.terminate();
        this.worker = null;
    }
}
