/*
 * Spaced review. Each right answer moves a question up a box and further into the future.
 * A wrong answer halves the box: harsher than one step down, kinder than starting again.
 */
import { slugify } from "./content/parse.ts";
import { dayKey } from "./progress.ts";

export interface Card {
    box: number;
    /** The day it is due, as YYYY-MM-DD. */
    due: string;
}

/** Days until the next review, by box. */
export const INTERVALS = [0, 1, 3, 7, 16, 35, 90];

/** Identifies a quiz question or a check in a lesson. Rewording a question makes it a new one. */
export const questionId = (course: string, question: string) => `${course}/${slugify(question)}`;

const dayAfter = (now: number, days: number) => {
    const d = new Date(now);
    return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
};

export function reviewCard(card: Card | undefined, correct: boolean, now: number): Card {
    /* Answering again before the question is due proves little, so it does not move it up. */
    if (card && correct && card.box > 0 && !isDue(card, now)) return card;
    const box = correct ? Math.min((card?.box ?? 0) + 1, INTERVALS.length - 1) : Math.floor((card?.box ?? 0) / 2);
    return { box, due: dayAfter(now, correct ? INTERVALS[box] : 0) };
}

export const isDue = (card: Card, now: number) => card.due <= dayKey(now);

export const dueCount = (cards: Record<string, Card>, now: number) => Object.values(cards).filter((c) => isDue(c, now)).length;
