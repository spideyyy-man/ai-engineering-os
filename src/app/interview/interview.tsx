"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { FilterChips } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { clearHash, useHash } from "@/hooks/use-hash";
import { QUESTIONS } from "@/lib/content/generated/interview";
import { DIFFICULTIES, ROUNDS, type InterviewQuestion } from "@/lib/content/types";
import { useLearnerStore } from "@/stores/learner-store";
import { Practice, RatingLabel } from "./practice";

const ROUND_FILTERS = ["All rounds", ...ROUNDS] as const;
const DIFFICULTY_FILTERS = ["Any difficulty", ...DIFFICULTIES] as const;
const SESSION_LENGTH = 10;

const pickOne = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export function Interview() {
    const practiced = useLearnerStore((s) => s.practiced);
    const ratings = useLearnerStore((s) => s.ratings);
    const [round, setRound] = useState<(typeof ROUND_FILTERS)[number]>("All rounds");
    const [difficulty, setDifficulty] = useState<(typeof DIFFICULTY_FILTERS)[number]>("Any difficulty");
    const [session, setSession] = useState<{ questions: InterviewQuestion[]; timed: boolean; run: number }>();
    /* /interview#code-softmax opens one question. */
    const hash = useHash();
    const linked = QUESTIONS.find((q) => q.id === hash);

    const start = (questions: InterviewQuestion[], timed = false) => setSession((s) => ({ questions, timed, run: (s?.run ?? 0) + 1 }));
    const exit = () => {
        setSession(undefined);
        if (location.hash) clearHash();
    };

    if (session || linked) {
        return (
            <div className="mx-auto max-w-3xl">
                <h1 className="sr-only">Interview practice</h1>
                <Practice
                    key={session?.run ?? linked!.id}
                    questions={session?.questions ?? [linked!]}
                    timed={session?.timed}
                    onExit={exit}
                    onRetry={(questions) => start(questions)}
                />
            </div>
        );
    }

    const visible = QUESTIONS.filter((q) => (round === "All rounds" || q.round === round) && (difficulty === "Any difficulty" || q.difficulty === difficulty));
    /* New questions first, then the ones that went worst. */
    const order = (q: InterviewQuestion) => (!practiced.includes(q.id) ? 0 : { missed: 1, partly: 2, solid: 4 }[ratings[q.id]] ?? 3);
    const queue = visible.toSorted((a, b) => order(a) - order(b)).slice(0, SESSION_LENGTH);
    const done = QUESTIONS.filter((q) => practiced.includes(q.id)).length;

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <PageHeader title="Interview practice" description="Answer first, then compare with a model answer and rate yourself." />

            <div className="flex items-center gap-3">
                <Progress value={(100 * done) / QUESTIONS.length} aria-label="Questions practised" className="h-1.5" />
                <span className="whitespace-nowrap text-sm tabular-nums text-foreground-muted">{done} of {QUESTIONS.length} practised</span>
            </div>

            <div className="space-y-3">
                <FilterChips label="Round" options={ROUND_FILTERS} value={round} onChange={setRound} />
                <FilterChips label="Difficulty" options={DIFFICULTY_FILTERS} value={difficulty} onChange={setDifficulty} />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <Button size="lg" disabled={!queue.length} onClick={() => start(queue)}>
                    Practise {queue.length} question{queue.length !== 1 && "s"}
                </Button>
                <Button size="lg" variant="outline" onClick={() => start(ROUNDS.map((r) => pickOne(QUESTIONS.filter((q) => q.round === r))), true)}>
                    Mock interview
                </Button>
                <p className="text-sm text-foreground-muted">A mock interview asks {ROUNDS.length} questions, one from each round, with 3 minutes for each.</p>
            </div>

            <section aria-labelledby="questions">
                <h2 id="questions" className="border-b border-border pb-2 text-lg font-semibold text-foreground">
                    {visible.length} question{visible.length !== 1 && "s"}
                </h2>
                {visible.length === 0 && <p className="py-6 text-sm text-foreground-muted">No questions have this round and difficulty. Choose another.</p>}
                <ul className="divide-y divide-border">
                    {visible.map((q) => (
                        <li key={q.id}>
                            {/* A plain link within the page, so the back button returns to the list. */}
                            <a href={`#${q.id}`} className="-mx-3 flex min-h-14 flex-col justify-center gap-x-6 gap-y-1 rounded-[var(--radius-md)] px-3 py-3 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-base text-foreground">{q.question}</span>
                                <span className="flex shrink-0 gap-4 text-sm text-foreground-muted sm:w-52 sm:justify-between">
                                    <span>{round === "All rounds" && `${q.round} · `}{q.difficulty}</span>
                                    {ratings[q.id] ? <RatingLabel value={ratings[q.id]} /> : practiced.includes(q.id) && <span>Practised</span>}
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
