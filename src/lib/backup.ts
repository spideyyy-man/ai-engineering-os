/* Writes everything saved in the browser to one JSON file, and checks such a file before it replaces anything. */
import { z } from "zod";
import { PROJECT_TYPES } from "./content/types.ts";
import { ACTIVITY_LABELS, type ActivityKind } from "./progress.ts";

const APP = "ai-engineering-os";

const strings = z.array(z.string());
const byId = <T extends z.ZodType>(value: T) => z.record(z.string(), value);
const count = z.number().int().nonnegative();
const time = z.number().min(0).max(8.64e15);

/* Loose, so that data added by a later change is kept. A part that is missing gets its starting value. */
const SCHEMAS = {
    "aios-learner": z.looseObject({
        name: z.string(),
        courses: byId(z.looseObject({ lessons: strings, scores: z.array(z.object({ at: time, score: z.number().min(0).max(100) })), lastAt: time, completedAt: time.optional() })),
        marked: strings,
        solved: strings,
        practiced: strings,
        ratings: byId(z.enum(["missed", "partly", "solid"])),
        activities: z.array(z.object({ at: time, kind: z.enum(Object.keys(ACTIVITY_LABELS) as ActivityKind[]), label: z.string(), minutes: z.number().nonnegative() })),
        cards: byId(z.looseObject({ box: count, due: z.iso.date() })),
        notes: byId(z.string()),
        bookmarks: strings,
        goal: z.number().positive(),
    }).partial(),
    "aios-workspace": z.looseObject({
        projects: z.array(z.looseObject({
            id: z.string(),
            title: z.string(),
            description: z.string(),
            type: z.enum(PROJECT_TYPES),
            status: z.enum(["Idea", "Building", "Shipped"]),
            tags: strings,
            /* Used as an href, so only web links. */
            link: z.union([z.literal(""), z.url({ protocol: /^https?$/ })]),
            guide: z.string().optional(),
            steps: z.array(count).optional(),
        })),
        files: z.array(z.looseObject({ name: z.string(), content: z.string() })),
        drafts: byId(z.string()),
        cells: z.array(z.looseObject({
            id: z.string(),
            type: z.enum(["code", "markdown"]),
            source: z.string(),
            output: z.array(z.object({ level: z.enum(["log", "warn", "error", "result"]), text: z.string() })),
        })),
    }).partial(),
};

export type StoreName = keyof typeof SCHEMAS;
export const STORE_NAMES = Object.keys(SCHEMAS) as StoreName[];

type Data = Record<string, unknown>;

export interface StoreInfo {
    /** The state of a new learner, actions included. */
    initial: object;
    version: number;
    migrate: (saved: unknown, version: number) => unknown;
}

export interface Backup {
    exportedAt: string;
    data: Record<StoreName, Data>;
}

export const writeBackup = (stores: Record<StoreName, { state: object; version: number }>, now: Date) =>
    /* JSON leaves out the actions, which are functions. */
    JSON.stringify({ app: APP, exportedAt: now.toISOString(), stores }, null, 2);

const kindOf = (value: unknown) => (Array.isArray(value) ? "list" : value === null ? "null" : typeof value);

function readStore(name: StoreName, saved: { state: Data; version: number }, { initial, version, migrate }: StoreInfo): Data {
    if (saved.version > version) throw new Error("This file was made by a newer version of the app. Reload the page to update, then try again.");
    const state = saved.version < version ? migrate(saved.state, saved.version) : saved.state;
    const parsed = SCHEMAS[name].safeParse(state);
    if (!parsed.success) {
        const [issue] = parsed.error.issues;
        throw new Error(`The file is damaged: "${issue.path.join(".")}" is not valid. Nothing was changed.`);
    }
    /* Only data the app knows. Without this, a file could replace an action with text. */
    return Object.fromEntries(
        Object.entries(initial)
            .filter(([, start]) => typeof start !== "function")
            .map(([key, start]) => {
                const value = (parsed.data as Data)[key] ?? start;
                if (kindOf(value) !== kindOf(start)) throw new Error(`The file is damaged: "${key}" is not valid. Nothing was changed.`);
                return [key, value];
            })
    );
}

/** Throws an error with a message for the learner when the file cannot be used. */
export function readBackup(text: string, stores: Record<StoreName, StoreInfo>): Backup {
    let json: unknown;
    try {
        json = JSON.parse(text);
    } catch {
        throw new Error("This is not a JSON file. Choose a file that was exported here.");
    }
    const store = z.object({ state: z.record(z.string(), z.unknown()), version: count });
    const file = z.object({ app: z.literal(APP), exportedAt: z.iso.datetime(), stores: z.object({ "aios-learner": store, "aios-workspace": store }) }).safeParse(json);
    if (!file.success) throw new Error("This file was not exported from this app.");
    const read = (name: StoreName) => {
        try {
            return readStore(name, file.data.stores[name], stores[name]);
        } catch (error) {
            /* Old data that cannot even be converted. */
            if (error instanceof TypeError) throw new Error("The file is damaged. Nothing was changed.");
            throw error;
        }
    };
    return { exportedAt: file.data.exportedAt, data: { "aios-learner": read("aios-learner"), "aios-workspace": read("aios-workspace") } };
}
