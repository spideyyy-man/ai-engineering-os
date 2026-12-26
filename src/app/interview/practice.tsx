"use client";

import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import type { InterviewQuestion } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { useLearnerStore, type Rating } from "@/stores/learner-store";

const SECONDS = 180;

export const RATINGS: { value: Rating; label: string; hint: string; color: string }[] = [
    { value: "missed", label: "Not yet", hint: "I missed the main point", color: "bg-destructive" },
    { value: "partly", label: "Partly", hint: "I had some of it", color: "bg-warning" },
    { value: "solid", label: "Solid", hint: "I would give this answer", color: "bg-success" },
];

export function RatingLabel({ value }: { value: Rating }) {
    const { label, color } = RATINGS.find((r) => r.value === value)!;
    return <span className="inline-flex items-center gap-1.5"><span aria-hidden className={cn("h-2 w-2 rounded-full", color)} />{label}</span>;
}

interface Result {
    question: InterviewQuestion;
    rating: Rating;
    answer: string;
    /** Seconds until the model answer was shown. */
    seconds: number;
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function QuestionStep({ q, position, timed, onRate, onSkip, onEnd }: {
    q: InterviewQuestion;
    position: string;
    timed: boolean;
    onRate: (result: Result) => void;
    onSkip?: () => void;
    onEnd: () => void;
}) {
    const [answer, setAnswer] = useState("");
    const [revealed, setRevealed] = useState(false);
    const [start] = useState(() => Date.now());
    const [used, setUsed] = useState(0);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const answerRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => (revealed ? answerRef : titleRef).current?.focus(), [revealed]);
    useEffect(() => {
        if (revealed) return;
        const timer = setInterval(() => setUsed(Math.floor((Date.now() - start) / 1000)), 250);
        return () => clearInterval(timer);
    }, [revealed, start]);

    const left = Math.max(0, SECONDS - used);
    return (
        <div className="space-y-6">
            <div className="flex min-h-11 items-center justify-between gap-4 text-sm text-foreground-muted">
                <p>{position}</p>
                {timed && (
                    <p role="timer" className={cn("flex items-center gap-1.5 tabular-nums", left === 0 && "font-medium text-foreground")}>
                        <Timer aria-hidden className="h-4 w-4" /> {left === 0 ? "Time is up. Finish your sentence." : clock(left)}
                    </p>
                )}
                <Button variant="ghost" size="sm" className="-mr-3" onClick={onEnd}>End</Button>
            </div>

            <div>
                <h2 ref={titleRef} tabIndex={-1} className="max-w-[60ch] scroll-mt-24 text-xl font-semibold leading-snug text-foreground outline-none">{q.question}</h2>
                <p className="mt-2 text-sm text-foreground-muted">{q.round} · {q.difficulty}</p>
            </div>

            {revealed ? (
                <>
                    {answer.trim() && (
                        <section aria-labelledby="yours" className="space-y-2">
                            <h3 id="yours" className="text-sm font-medium text-foreground-muted">Your answer</h3>
                            <p className={cn("max-w-[68ch] whitespace-pre-wrap break-words border-l-2 border-border-hover pl-4 text-base text-foreground", q.round === "Coding" && "font-mono text-sm")}>{answer}</p>
                        </section>
                    )}
                    <section aria-labelledby="model" className="space-y-2">
                        <h3 id="model" ref={answerRef} tabIndex={-1} className="scroll-mt-24 text-sm font-medium text-foreground-muted outline-none">Model answer</h3>
                        <Markdown className="max-w-[68ch] text-base text-foreground">{q.answer}</Markdown>
                    </section>
                    <section aria-labelledby="rate" className="space-y-3 border-t border-border pt-5">
                        <h3 id="rate" className="text-base font-medium text-foreground">How close were you?</h3>
                        <div className="grid gap-2 sm:grid-cols-3">
                            {RATINGS.map(({ value, label, hint, color }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => onRate({ question: q, rating: value, answer: answer.trim(), seconds: used })}
                                    className="flex min-h-14 cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-2 text-left transition-colors hover:border-border-hover hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span aria-hidden className={cn("h-2.5 w-2.5 shrink-0 rounded-full", color)} />
                                    <span className="text-sm text-foreground-muted"><span className="block text-base font-medium text-foreground">{label}</span>{hint}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                </>
            ) : (
                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        setRevealed(true);
                    }}
                >
                    <label className="block space-y-2 text-sm text-foreground-muted">
                        <span>{q.round === "Coding" ? "Sketch the code, or say your approach out loud." : "Write your answer, or say it out loud."} It is not saved.</span>
                        <Textarea
                            rows={q.round === "Coding" ? 10 : 6}
                            value={answer}
                            spellCheck={q.round !== "Coding"}
                            onChange={(e) => setAnswer(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) setRevealed(true);
                            }}
                            className={cn("text-base", q.round === "Coding" && "font-mono sm:text-sm")}
                        />
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" size="lg">Show the model answer</Button>
                        {onSkip && <Button size="lg" variant="ghost" onClick={onSkip} type="button">Skip</Button>}
                    </div>
                </form>
            )}
        </div>
    );
}

function Summary({ results, total, timed, onRetry, onExit }: {
    results: Result[];
    total: number;
    timed: boolean;
    onRetry: (questions: InterviewQuestion[]) => void;
    onExit: () => void;
}) {
    const ref = useRef<HTMLHeadingElement>(null);
    useEffect(() => ref.current?.focus(), []);
    const weak = results.filter((r) => r.rating !== "solid").map((r) => r.question);
    const solid = results.length - weak.length;

    return (
        <div className="space-y-8">
            <div>
                <h2 ref={ref} tabIndex={-1} className="scroll-mt-24 text-xl font-semibold text-foreground outline-none">{timed ? "Mock interview finished" : "Practice finished"}</h2>
                <p className="mt-2 text-base text-foreground-muted">
                    {solid} of {results.length} answers solid.
                    {results.length < total && ` ${total - results.length} of ${total} questions not answered.`}
                    {weak.length > 0 ? " Read the ones below again, then retry them." : " Try harder questions next, or another round."}
                </p>
            </div>
            <ul className="divide-y divide-border border-y border-border">
                {results.map(({ question: q, rating, answer, seconds }) => (
                    <li key={q.id}>
                        <details className="group">
                            <summary className="flex min-h-14 cursor-pointer flex-col justify-center gap-x-6 gap-y-1 rounded-[var(--radius-sm)] py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-base text-foreground">{q.question}</span>
                                <span className="flex shrink-0 gap-4 text-sm text-foreground-muted">
                                    {timed && <span className="tabular-nums">{clock(seconds)}</span>}
                                    <RatingLabel value={rating} />
                                </span>
                            </summary>
                            <div className="space-y-4 pb-5 pt-1">
                                {answer && <p className="max-w-[68ch] whitespace-pre-wrap break-words border-l-2 border-border-hover pl-4 text-base text-foreground">{answer}</p>}
                                <Markdown className="max-w-[68ch] text-base text-foreground">{q.answer}</Markdown>
                            </div>
                        </details>
                    </li>
                ))}
            </ul>
            <div className="flex flex-wrap gap-2">
                {weak.length > 0 && <Button size="lg" onClick={() => onRetry(weak)}>Retry {weak.length === 1 ? "this one" : `these ${weak.length}`}</Button>}
                <Button size="lg" variant={weak.length ? "outline" : "default"} onClick={onExit}>All questions</Button>
            </div>
        </div>
    );
}

/** Think, compare, rate, one question at a time. A run of several questions ends with a summary. */
export function Practice({ questions, timed = false, onExit, onRetry }: {
    questions: InterviewQuestion[];
    timed?: boolean;
    onExit: () => void;
    onRetry: (questions: InterviewQuestion[]) => void;
}) {
    const rate = useLearnerStore((s) => s.rate);
    const [index, setIndex] = useState(0);
    const [results, setResults] = useState<Result[]>([]);
    const [ended, setEnded] = useState(false);

    const total = questions.length;
    if (ended || index >= total) return <Summary results={results} total={total} timed={timed} onRetry={onRetry} onExit={onExit} />;
    const q = questions[index];
    return (
        <QuestionStep
            key={q.id}
            q={q}
            timed={timed}
            position={total === 1 ? "One question" : `Question ${index + 1} of ${total}`}
            onRate={(result) => {
                rate(q.id, q.question, result.rating);
                if (total === 1) return onExit();
                setResults([...results, result]);
                setIndex(index + 1);
            }}
            onSkip={total === 1 ? undefined : () => (results.length || index + 1 < total ? setIndex(index + 1) : onExit())}
            onEnd={() => (results.length ? setEnded(true) : onExit())}
        />
    );
}
