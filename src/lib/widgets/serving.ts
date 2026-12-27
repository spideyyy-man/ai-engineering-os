/* The simulations of the widgets about applications: search for a prompt, an agent's loop and batches on a GPU. */
import { cosineOf } from "./maths.ts";

/* ---------- Retrieval ---------- */

/** A toy embedding: one number per topic, which counts the words about it. */
export const TOPICS: { name: string; words: string[] }[] = [
    { name: "travel", words: ["travel", "train", "trains", "trip", "class", "book", "booked", "flight", "fly", "lyon"] },
    { name: "hotel", words: ["hotel", "hotels", "night", "nights", "room", "stay"] },
    { name: "money", words: ["money", "pay", "paid", "euros", "cost", "costs", "price", "expenses", "receipt", "receipts", "claim"] },
    { name: "health", words: ["health", "ill", "sick", "doctor", "unwell", "flu"] },
    { name: "time off", words: ["holiday", "holidays", "leave", "days", "year", "vacation"] },
    { name: "devices", words: ["laptop", "laptops", "computer", "phone", "lost", "stolen", "broken"] },
];

export function embed(text: string): number[] {
    const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
    return TOPICS.map((topic) => words.filter((word) => topic.words.includes(word)).length);
}

export const CHUNKS = [
    { title: "Travel policy, page 4", text: "Trains under 4 hours are booked in second class." },
    { title: "Travel policy, page 7", text: "Hotels are paid up to 140 euros per night." },
    { title: "Expenses, page 2", text: "Send your receipts within a month." },
    { title: "Sick leave, page 1", text: "Tell your manager before 9 am when you are ill." },
    { title: "Holidays, page 3", text: "You have 28 days of holiday each year." },
    { title: "Laptops, page 5", text: "Report a lost laptop on the same day." },
].map((chunk) => ({ ...chunk, vector: embed(`${chunk.title} ${chunk.text}`) }));

/** The cosine of every chunk with the question, and the chunks from near to far. A question without a direction finds nothing. */
export function retrieve(question: string, k: number) {
    const vector = embed(question);
    const scores = CHUNKS.map((chunk) => cosineOf(vector, chunk.vector) ?? 0);
    const found = vector.some(Boolean) ? CHUNKS.map((_, i) => i).sort((a, b) => scores[b] - scores[a]).slice(0, k) : [];
    return { vector, scores, found };
}

/* ---------- Agent loop ---------- */

export type DateTool = "works" | "silent" | "clear";

export interface AgentStep {
    /** Input tokens of this call: the instructions, the question and everything that happened since. */
    tokens: number;
    thought: string;
    /** The tool call, and what came back. Without a call, `thought` is the answer. */
    call?: string;
    result?: string;
    failed?: boolean;
}

const TOOLS = (date: DateTool): Record<string, { result: string; failed?: boolean }> => ({
    "get_order(104512)": { result: "promised for 10 May" },
    "get_date()": date === "works" ? { result: "12 May" } : { result: date === "silent" ? "[ ]" : "Error: get_date is down. Use get_calendar.", failed: true },
    "get_calendar()": { result: "today is 12 May" },
});

/** The model of this simulation: it decides from the results it has read so far, and from nothing else. */
function decide(results: string[]): { thought: string; call?: string } {
    if (!results.some((r) => r.includes("10 May"))) return { thought: "I need the promised date.", call: "get_order(104512)" };
    if (results.some((r) => r.includes("12 May"))) return { thought: "Yes, by two days." };
    if (results.some((r) => r.includes("get_calendar"))) return { thought: "I can use the calendar.", call: "get_calendar()" };
    return { thought: results.length > 1 ? "I still need today's date." : "I need today's date.", call: "get_date()" };
}

/** Runs the loop until the model answers or the limit is reached. */
export function runAgent(date: DateTool, limit: number): { steps: AgentStep[]; answered: boolean } {
    const steps: AgentStep[] = [];
    const results: string[] = [];
    while (steps.length < limit) {
        const tokens = 1000 + 200 * steps.length;
        const { thought, call } = decide(results);
        if (!call) return { steps: [...steps, { tokens, thought }], answered: true };
        const reply = TOOLS(date)[call];
        steps.push({ tokens, thought, call, ...reply });
        results.push(reply.result);
    }
    return { steps, answered: false };
}

/* ---------- Batching ---------- */

export interface Job {
    request: number;
    place: number;
    /** The first step, and the step after the last one. */
    start: number;
    end: number;
}

/** Gives every request a place and a time, in the order they wait. Each step writes one token. */
export function schedule(lengths: number[], places: number, continuous: boolean) {
    const free = new Array<number>(places).fill(0);
    const jobs: Job[] = lengths.map((length, request) => {
        /* A static batch starts when the whole group before it is done. */
        if (!continuous && request % places === 0) free.fill(Math.max(...free));
        const place = continuous ? free.indexOf(Math.min(...free)) : request % places;
        const start = free[place];
        free[place] = start + length;
        return { request, place, start, end: start + length };
    });
    const steps = Math.max(...free);
    const written = lengths.reduce((a, b) => a + b, 0);
    return { jobs, steps, used: written / (steps * places) };
}
