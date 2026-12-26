import { CATALOG } from "@/lib/content/generated/catalog";
import { dueIds, knownCards, knownQuestions } from "@/lib/review-session";
import { useLearnerStore } from "@/stores/learner-store";

export const KNOWN_QUESTIONS = knownQuestions(CATALOG);

/** How many questions are due for review today. Zero during server rendering. */
export const useDueCount = () => useLearnerStore((s) => dueIds(knownCards(s.cards, KNOWN_QUESTIONS), Date.now()).length);
