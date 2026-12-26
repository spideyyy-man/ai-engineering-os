"use client";

import { useState } from "react";
import { tint } from "@/components/labs/cells";
import { PageHeader } from "@/components/layout/page-header";
import { FilterChips } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { clearHash, useHash } from "@/hooks/use-hash";
import { QUESTIONS } from "@/lib/content/generated/interview";
import { DIFFICULTIES, ROUNDS, type InterviewQuestion } from "@/lib/content/types";
import { useLearnerStore, type Rating } from "@/stores/learner-store";
import { Practice, RatingLabel, RATINGS } from "./practice";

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
            <div className="max-w-3xl">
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
        <div className="space-y-12">
            <PageHeader hero title="Interview practice" description="Answer first, then compare with a model answer and rate yourself. Said out loud counts." />

            <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
                <section aria-labelledby="board">
                    <h2 id="board" className="text-2xl font-bold tracking-tight text-foreground">{done} of {QUESTIONS.length} practised</h2>
                    <p className="mt-1 text-base text-foreground-muted">Each cell is a question. Choose one, or start a round.</p>
                    <Board practiced={practiced} ratings={ratings} />
                </section>
                <section aria-label="Start" className="space-y-6 self-start max-lg:order-first rounded-[var(--radius-xl)] border border-border bg-surface p-6">
                    <div>
                        <Button size="lg" className="w-full" disabled={!queue.length} onClick={() => start(queue)}>
                            Practise {queue.length} question{queue.length !== 1 && "s"}
                        </Button>
                        <p className="mt-3 text-base text-foreground-muted">New questions first, then the ones that went worst{round !== "All rounds" || difficulty !== "Any difficulty" ? ", from the filter below" : ""}.</p>
                    </div>
                    <div className="border-t border-border pt-6">
                        <Button size="lg" variant="outline" className="w-full" onClick={() => start(ROUNDS.map((r) => pickOne(QUESTIONS.filter((q) => q.round === r))), true)}>
                            Start a mock interview
                        </Button>
                        <p className="mt-3 text-base text-foreground-muted">{ROUNDS.length} questions, one from each round, with 3 minutes for each.</p>
                    </div>
                </section>
            </div>

            <section aria-labelledby="questions">
                <h2 id="questions" className="text-2xl font-bold tracking-tight text-foreground">
                    {visible.length} question{visible.length !== 1 && "s"}
                </h2>
                <div className="mb-4 mt-4 flex flex-col gap-x-8 gap-y-3 lg:flex-row lg:flex-wrap">
                    <FilterChips label="Round" options={ROUND_FILTERS} value={round} onChange={setRound} />
                    <FilterChips label="Difficulty" options={DIFFICULTY_FILTERS} value={difficulty} onChange={setDifficulty} />
                </div>
                {visible.length === 0 && <p className="py-6 text-base text-foreground-muted">No questions have this round and difficulty. Choose another.</p>}
                <ul className="divide-y divide-border border-y border-border">
                    {visible.map((q) => (
                        <li key={q.id}>
                            {/* A plain link within the page, so the back button returns to the list. */}
                            <a href={`#${q.id}`} className="flex min-h-14 flex-col justify-center gap-x-6 gap-y-1 py-3 text-foreground transition-colors hover:text-accent sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-base">{q.question}</span>
                                <span className="flex shrink-0 gap-4 text-sm text-foreground-muted sm:w-60 sm:justify-between">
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

/** Every question as a cell, one row for each round, in the colour of its latest rating. */
function Board({ practiced, ratings }: { practiced: string[]; ratings: Record<string, Rating> }) {
    return (
        <>
            <div className="mt-5 space-y-4">
                {ROUNDS.map((round, r) => (
                    <div key={round} className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-center">
                        <h3 id={`round-${r}`} className="font-sans text-base font-medium text-foreground">{round}</h3>
                        <ul aria-labelledby={`round-${r}`} className="flex flex-wrap gap-1 max-sm:gap-1.5">
                            {QUESTIONS.filter((q) => q.round === round).map((q, c) => {
                                const rating = RATINGS.find((x) => x.value === ratings[q.id]);
                                return (
                                    <li key={q.id}>
                                        <a
                                            href={`#${q.id}`}
                                            title={q.question}
                                            aria-label={`${q.question} ${rating?.label ?? (practiced.includes(q.id) ? "Practised" : "New")}`}
                                            className="animate-pop flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] text-foreground hover:outline-2 hover:outline-foreground max-sm:h-11 max-sm:w-11"
                                            style={{ background: tint(rating?.tint ?? 0), "--i": r + c } as React.CSSProperties}
                                        >
                                            {rating && <rating.icon aria-hidden className="h-4 w-4" />}
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-foreground-muted">
                <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-4 w-4 rounded-[var(--radius-xs)]" style={{ background: tint(0) }} />New</span>
                {RATINGS.map((x) => <RatingLabel key={x.value} value={x.value} />)}
            </p>
        </>
    );
}
