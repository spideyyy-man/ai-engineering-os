/* A sitting at /review: which questions to ask, and in what order. */
import { isDue, type Card } from "./review.ts";

export const SESSION_SIZE = 20;

export interface Session {
    /** Question IDs in the order asked. A missed question is added again at the end. */
    queue: string[];
    at: number;
    /** How many different questions the session started with. */
    total: number;
    /** Questions missed at least once. */
    missed: string[];
}

export const knownQuestions = (catalog: { slug: string; questions: string[] }[]) =>
    new Set(catalog.flatMap((c) => c.questions.map((q) => `${c.slug}/${q}`)));

/** Leaves out cards whose question was removed or reworded. */
export const knownCards = (cards: Record<string, Card>, known: { has: (id: string) => boolean }) =>
    Object.fromEntries(Object.entries(cards).filter(([id]) => known.has(id)));

export const dueIds = (cards: Record<string, Card>, now: number) => Object.keys(cards).filter((id) => isDue(cards[id], now));

/** The next day with reviews after today, and how many there are. */
export function nextReview(cards: Record<string, Card>, now: number) {
    const later = Object.values(cards).filter((c) => !isDue(c, now)).map((c) => c.due).sort();
    return later.length ? { due: later[0], count: later.filter((d) => d === later[0]).length } : undefined;
}

/** "tomorrow", or "in 3 days". `due` is YYYY-MM-DD. */
export function untilDay(due: string, now: number) {
    const [year, month, day] = due.split("-").map(Number);
    const today = new Date(now);
    /* UTC days are always 24 hours long, so clock changes do not matter. */
    const days = (Date.UTC(year, month - 1, day) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000;
    return days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
}

export function shuffle<T>(items: T[], random = Math.random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export function startSession(ids: string[], random = Math.random): Session {
    const queue = shuffle(ids, random).slice(0, SESSION_SIZE);
    return { queue, at: 0, total: queue.length, missed: [] };
}

export function advance({ queue, at, total, missed }: Session, correct: boolean): Session {
    const id = queue[at];
    return {
        queue: correct ? queue : [...queue, id],
        at: at + 1,
        total,
        missed: correct || missed.includes(id) ? missed : [...missed, id],
    };
}
