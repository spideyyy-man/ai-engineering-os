"use client";

import { useEffect, useEffectEvent, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Question } from "@/components/shared/question";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import type { QuizQuestion } from "@/lib/content/types";
import { advance, dueIds, knownCards, nextReview, startSession, untilDay, type Session } from "@/lib/review-session";
import { useLearnerStore } from "@/stores/learner-store";

export interface AskedQuestion extends QuizQuestion {
    id: string;
    source: { title: string; href: string };
}

const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** One question: choose, check, read why, go on. */
function Step({ question, isRepeat, isLast, onChecked, onNext }: {
    question: AskedQuestion;
    isRepeat: boolean;
    isLast: boolean;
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
        <div ref={top} tabIndex={-1} className="space-y-6 outline-none">
            {isRepeat && <p className="text-sm text-foreground-muted">You missed this one earlier. Try it again.</p>}
            <div aria-live="polite">
                <Question question={question} name={name} picked={picked} onPick={setPicked} revealed={revealed} />
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {revealed ? (
                    <>
                        <Button ref={next} size="lg" onClick={() => onNext(correct)}>{isLast && correct ? "Finish" : "Next question"}</Button>
                        <Link href={question.source.href} className="flex min-h-11 items-center text-sm text-accent hover:underline">Read again: {question.source.title}</Link>
                    </>
                ) : (
                    <>
                        <Button size="lg" disabled={picked === undefined} onClick={check}>Check</Button>
                        <p className="text-sm hidden text-foreground-muted sm:block pointer-coarse:hidden">Keys: 1 to {question.options.length} to choose, Enter to check</p>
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
                <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none">
                    {right === session.total ? `All ${session.total === 1 ? "done" : `${session.total} right`}, first time` : `${right} of ${session.total} right first time`}
                </h2>
                <p className="mt-1 text-foreground-muted">
                    {isPractice && "This was practice, so your schedule has not changed. "}
                    {stillDue > 0 ? `${plural(stillDue, "more question")} still due today.` : next && `Next review: ${plural(next.count, "question")} ${untilDay(next.due, now)}.`}
                </p>
            </div>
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
                : <Button size="lg" asChild><Link href="/">Back to learning</Link></Button>}
        </div>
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
            <div className="space-y-5">
                <div>
                    <h2 className="text-xl font-semibold">Nothing is due today</h2>
                    <p className="mt-1 max-w-[60ch] text-foreground-muted">
                        Next review: {plural(next.count, "question")} {untilDay(next.due, now)}. You can practise with questions you have already met. It does not change your schedule.
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Button size="lg" asChild><Link href="/">Back to learning</Link></Button>
                    <Button size="lg" variant="outline" onClick={() => setState(begin(true))}>Practise anyway</Button>
                </div>
            </div>
        ) : (
            <div className="space-y-5">
                <div>
                    <h2 className="text-xl font-semibold">No questions yet</h2>
                    <p className="mt-1 max-w-[60ch] text-foreground-muted">Answer a quick check in a lesson or take a course quiz, and its questions will come back here from the next day.</p>
                </div>
                <Button size="lg" asChild><Link href="/">Find a lesson</Link></Button>
            </div>
        );
    }

    const id = session.queue[session.at];
    if (!id) return <Summary session={session} isPractice={isPractice} byId={byId} onRestart={() => setState(begin(false))} />;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Progress value={(100 * session.at) / session.queue.length} aria-label="Session progress" className="h-1.5" />
                <span className="shrink-0 text-sm tabular-nums text-foreground-muted">{session.at + 1} of {session.queue.length}</span>
            </div>
            <Step
                key={session.at}
                question={byId.get(id)!}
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
        <div className="mx-auto max-w-2xl space-y-8">
            <PageHeader title="Review" description="Questions you have answered in lessons and quizzes come back here after a while, so that they stick. Each right answer makes the wait longer." />
            {mounted ? <Review questions={questions} /> : <Skeleton className="h-64 w-full" />}
        </div>
    );
}
