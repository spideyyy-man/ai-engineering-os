"use client";

import { useEffect, useEffectEvent, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Track } from "@/components/labs/cells";
import { heat } from "@/lib/heat";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Question } from "@/components/shared/question";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import type { QuizQuestion } from "@/lib/content/types";
import { advance, dueIds, knownCards, nextReview, startSession, untilDay, type Session } from "@/lib/review-session";
import { dayKey } from "@/lib/progress";
import { INTERVALS } from "@/lib/review";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

export interface AskedQuestion extends QuizQuestion {
    id: string;
    source: { title: string; href: string };
}

const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** Where a question stands: each right answer moves it one cell on, to a longer wait. */
function Ladder({ id }: { id: string }) {
    const card = useLearnerStore((s) => s.cards[id]);
    const [now] = useState(() => Date.now());
    if (!card) return null;
    return (
        <div className="rounded-[var(--radius-lg)] bg-background-secondary p-4">
            <p className="text-base font-medium text-foreground">You will see this question again {card.due <= dayKey(now) ? "in this session" : untilDay(card.due, now)}.</p>
            <ol aria-hidden className="mt-3 flex gap-1">
                {INTERVALS.slice(1).map((days, i) => (
                    <li
                        key={days}
                        className={cn("flex h-9 min-w-0 max-w-16 flex-1 items-center justify-center rounded-[var(--radius-xs)] text-sm tabular-nums text-foreground", i + 1 === card.box && "animate-pop font-bold outline-2 outline-offset-1 outline-foreground")}
                        style={{ background: heat(i + 1 <= card.box ? (i + 1) / (INTERVALS.length - 1) : 0) }}
                    >
                        {days} d
                    </li>
                ))}
            </ol>
            <p className="mt-2 text-sm text-foreground-muted">Days between reviews. A right answer moves it one step on, a wrong one halves the steps.</p>
        </div>
    );
}

/** One question: choose, check, read why, go on. */
function Step({ question, isRepeat, isLast, isPractice, onChecked, onNext }: {
    question: AskedQuestion;
    isRepeat: boolean;
    isLast: boolean;
    isPractice: boolean;
    onChecked: (correct: boolean) => void;
    onNext: (correct: boolean) => void;
}) {
    const name = useId();
    const [picked, setPicked] = useState<number>();
    const [revealed, setRevealed] = useState(false);
    const top = useRef<HTMLDivElement>(null);
    const next = useRef<HTMLButtonElement>(null);
    const correct = picked === question.answer;

    /* The button just pressed is gone after each step, so move the focus to where the reader is. */
    useEffect(() => top.current?.focus(), []);
    useEffect(() => {
        if (revealed) next.current?.focus();
    }, [revealed]);

    const check = () => {
        if (picked === undefined || revealed) return;
        setRevealed(true);
        onChecked(correct);
    };

    const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
        const target = e.target as Element;
        if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || target.closest("[role=dialog], textarea, select")) return;
        const option = Number(e.key) - 1;
        if (!revealed && question.options[option] !== undefined) setPicked(option);
        /* Enter on a focused button or link already does something. */
        if (e.key === "Enter" && !target.closest("a, button")) {
            /* Checking focuses the next button, which this same key press would then activate. */
            e.preventDefault();
            if (revealed) onNext(correct);
            else check();
        }
    });
    useEffect(() => {
        const listener = (e: KeyboardEvent) => onKeyDown(e);
        document.addEventListener("keydown", listener);
        return () => document.removeEventListener("keydown", listener);
    }, []);

    return (
        <div ref={top} tabIndex={-1} className="animate-rise space-y-6 outline-none">
            {isRepeat && <p className="text-sm text-foreground-muted">You missed this one earlier. Try it again.</p>}
            <div aria-live="polite">
                <Question question={question} name={name} picked={picked} onPick={setPicked} revealed={revealed} />
            </div>
            {revealed && !isPractice && <Ladder id={question.id} />}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {revealed ? (
                    <>
                        <Button ref={next} size="lg" onClick={() => onNext(correct)}>{isLast && correct ? "Finish" : "Next question"}</Button>
                        <Link href={question.source.href} className="flex min-h-11 items-center text-sm text-accent hover:underline">Read again: {question.source.title}</Link>
                    </>
                ) : (
                    <>
                        <Button size="lg" disabled={picked === undefined} onClick={check}>Check</Button>
                        <p className="hidden text-sm text-foreground-muted sm:block pointer-coarse:hidden">Keys: 1 to {question.options.length} to choose, Enter to check</p>
                    </>
                )}
            </div>
        </div>
    );
}

function Summary({ session, isPractice, byId, onRestart }: {
    session: Session;
    isPractice: boolean;
    byId: Map<string, AskedQuestion>;
    onRestart: () => void;
}) {
    const cards = useLearnerStore((s) => s.cards);
    const [now] = useState(() => Date.now());
    const known = knownCards(cards, byId);
    const stillDue = dueIds(known, now).length;
    const next = nextReview(known, now);
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => heading.current?.focus(), []);

    const right = session.total - session.missed.length;
    const sources = [...new Map(session.missed.map((id) => byId.get(id)!.source).map((s) => [s.href, s])).values()];

    return (
        <div className="space-y-8">
            <div>
                <h2 ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none">
                    {right === session.total ? `All ${session.total === 1 ? "done" : `${session.total} right`}, first time` : `${right} of ${session.total} right first time`}
                </h2>
                <p className="mt-1 text-lg text-foreground-muted">
                    {isPractice && "This was practice, so your schedule has not changed. "}
                    {stillDue > 0 ? `${plural(stillDue, "more question")} still due today.` : next && `Next review: ${plural(next.count, "question")} ${untilDay(next.due, now)}.`}
                </p>
            </div>
            <ol aria-hidden className="flex flex-wrap gap-1.5">
                {session.queue.slice(0, session.total).map((id, i) => (
                    <li key={id} className="animate-pop h-9 w-9 rounded-[var(--radius-xs)]" style={{ background: heat(session.missed.includes(id) ? -0.8 : 0.9), "--i": i * 2 } as React.CSSProperties} />
                ))}
            </ol>
            {sources.length > 0 && (
                <section>
                    <h3 className="font-semibold">Worth reading again</h3>
                    <ul className="mt-1">
                        {sources.map((s) => <li key={s.href}><Link href={s.href} className="inline-flex min-h-11 items-center text-accent hover:underline">{s.title}</Link></li>)}
                    </ul>
                </section>
            )}
            {stillDue > 0
                ? <Button size="lg" onClick={onRestart}>Review the rest</Button>
                : <Button size="lg" asChild><Link href="/courses">Back to learning</Link></Button>}
        </div>
    );
}

/** How many questions come back on each of the next 14 days. */
function Forecast({ due, now }: { due: string[]; now: number }) {
    const today = new Date(now);
    const days = Array.from({ length: 14 }, (_, i) => {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        return { date, count: due.filter((d) => d === dayKey(date)).length };
    });
    const most = Math.max(...days.map((d) => d.count), 1);
    return (
        <section aria-labelledby="forecast">
            <h3 id="forecast" className="text-lg font-semibold">The next two weeks</h3>
            <ol className="mt-3 grid max-w-xl grid-cols-7 gap-1.5">
                {days.map(({ date, count }, i) => (
                    <li key={i} className="animate-pop flex h-14 flex-col items-center justify-center rounded-[var(--radius-sm)] text-foreground" style={{ background: heat(count / most), "--i": i } as React.CSSProperties}>
                        <span className="text-xs">{i === 0 ? "Today" : date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })}</span>
                        <span className="text-base font-semibold tabular-nums">{count}<span className="sr-only"> questions</span></span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function Review({ questions }: { questions: AskedQuestion[] }) {
    const { cards, answer, log } = useLearnerStore();
    const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
    const begin = (isPractice: boolean) => {
        const known = knownCards(useLearnerStore.getState().cards, byId);
        return { isPractice, session: startSession(isPractice ? Object.keys(known) : dueIds(known, Date.now())) };
    };
    const [{ isPractice, session }, setState] = useState(() => begin(false));
    const [now] = useState(() => Date.now());

    if (session.total === 0) {
        const known = knownCards(cards, byId);
        const next = nextReview(known, now);
        return next ? (
            <div className="space-y-8">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Nothing is due today</h2>
                    <p className="mt-1 max-w-[60ch] text-base text-foreground-muted">Next review: {plural(next.count, "question")} {untilDay(next.due, now)}.</p>
                </div>
                <Forecast due={Object.values(known).map((c) => c.due)} now={now} />
                <div>
                    <div className="flex flex-wrap gap-3">
                        <Button size="lg" asChild><Link href="/courses">Back to learning</Link></Button>
                        <Button size="lg" variant="outline" onClick={() => setState(begin(true))}>Practise anyway</Button>
                    </div>
                    <p className="mt-3 text-base text-foreground-muted">Practice uses questions you have already met. It does not change your schedule.</p>
                </div>
            </div>
        ) : (
            <EmptyState
                title="No questions yet"
                description="Answer a quick check in a lesson or take a course quiz. Its questions come back here from the next day."
                action={<Button size="lg" asChild><Link href="/courses">Choose a course</Link></Button>}
            />
        );
    }

    const id = session.queue[session.at];
    if (!id) return <Summary session={session} isPractice={isPractice} byId={byId} onRestart={() => setState(begin(false))} />;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Track
                    label="Session"
                    at={session.at}
                    cells={session.queue.map((q, i) => {
                        /* A question that was missed comes again later in the queue. */
                        const missed = session.queue.indexOf(q, i + 1) > 0;
                        return { label: `Question ${i + 1}: ${i >= session.at ? "to come" : missed ? "missed" : "right"}`, fill: i < session.at ? heat(missed ? -0.8 : 0.9) : undefined };
                    })}
                />
                <span className="shrink-0 text-sm tabular-nums text-foreground-muted">{session.at + 1} of {session.queue.length}</span>
            </div>
            <Step
                key={session.at}
                question={byId.get(id)!}
                isPractice={isPractice}
                isRepeat={session.at >= session.total}
                isLast={session.at === session.queue.length - 1}
                onChecked={(correct) => {
                    if (!isPractice) answer(id, correct);
                    /* Logged at the first answer, so a session cut short still counts for the day. */
                    if (session.at === 0) log("review", isPractice ? "Extra practice" : "Spaced review");
                }}
                onNext={(correct) => setState({ isPractice, session: advance(session, correct) })}
            />
        </div>
    );
}

export function ReviewView({ questions }: { questions: AskedQuestion[] }) {
    const mounted = useMounted();
    return (
        <div className="max-w-3xl space-y-8">
            <PageHeader title="Review" description="Questions you have answered in lessons and quizzes come back here after a while, so that they stick. Each right answer makes the wait longer." />
            {mounted ? <Review questions={questions} /> : <Skeleton className="h-64 w-full" />}
        </div>
    );
}
