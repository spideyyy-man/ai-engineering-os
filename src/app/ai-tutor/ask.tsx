"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { LessonCheck } from "@/components/shared/lesson-check";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Passage, TutorReply } from "@/lib/tutor";
import { useLearnerStore } from "@/stores/learner-store";

/* The answers need the text of every course, so it is fetched apart from the page. */
const loadTutor = () => import("@/lib/tutor");

const STARTERS = [
    { heading: "Ask about an idea", questions: ["How does attention work?", "What is prompt injection?", "RAG or fine-tuning?", "Why do models hallucinate?"] },
    { heading: "Practise", questions: ["Quiz me on RAG", "Quiz me on agents", "What should I study next?"] },
];

interface Turn {
    question: string;
    reply?: TutorReply;
    failed?: boolean;
}

const LINK = "underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function PassageLinks({ links }: { links: Passage[] }) {
    return (
        <ul>
            {links.map((l) => (
                <li key={l.href}>
                    <Link href={l.href} className={`flex min-h-11 flex-wrap items-center gap-x-2 py-1 text-sm sm:min-h-8 ${LINK}`}>
                        <span className="text-accent">{l.title}</span>
                        <span className="text-foreground-muted">{l.source}</span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

function Reply({ reply: { text, from, more, quiz } }: { reply: TutorReply }) {
    return (
        <div className="max-w-[68ch] space-y-4">
            {from && <p className="text-sm text-foreground-muted">From “{from.title}”, {from.source}</p>}
            <Markdown className="text-base text-foreground">{text}</Markdown>
            {quiz && <LessonCheck question={quiz.question} course={quiz.course} />}
            {from && (
                <Link href={from.href} className={`inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-accent ${LINK}`}>
                    Read it in full <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
            )}
            {more && (
                <div>
                    <h3 className="mb-1 text-sm font-medium text-foreground">{more.heading}</h3>
                    <PassageLinks links={more.links} />
                </div>
            )}
        </div>
    );
}

export function AskTheCourse() {
    const progress = useLearnerStore((s) => s.courses);
    const [turns, setTurns] = useState<Turn[]>([]);
    const [draft, setDraft] = useState("");
    const lastRef = useRef<HTMLHeadingElement>(null);

    /* Below the search box, which stays in view. */
    useEffect(() => {
        if (turns.length) lastRef.current?.scrollIntoView({ block: "start" });
    }, [turns.length]);

    const ask = async (question: string) => {
        if (!question.trim()) return;
        const at = turns.length;
        const settle = (result: Partial<Turn>) => setTurns((all) => all.map((t, i) => (i === at ? { ...t, ...result } : t)));
        setTurns([...turns, { question: question.trim() }]);
        setDraft("");
        try {
            const { tutorReply } = await loadTutor();
            settle({ reply: tutorReply(question, progress) });
        } catch {
            settle({ failed: true });
        }
    };

    return (
        <div className="max-w-4xl space-y-6">
            <PageHeader title="Ask the course" description="Searches the lessons, papers and interview answers, and shows the passage that fits best. It is a search, not an AI model: it cannot chat, or answer beyond what is written here." />

            <form
                className="sticky top-0 z-10 flex gap-2 bg-background py-3"
                onSubmit={(e) => {
                    e.preventDefault();
                    void ask(draft);
                }}
            >
                <Input
                    aria-label="Your question"
                    placeholder="Ask about an idea in the course"
                    value={draft}
                    onFocus={() => void loadTutor().catch(() => {})}
                    onChange={(e) => setDraft(e.target.value)}
                    className="h-12 bg-surface text-base"
                />
                <Button type="submit" size="xl" disabled={!draft.trim()}>Ask</Button>
            </form>

            {turns.length === 0 && (
                <div className="grid gap-6 sm:grid-cols-2">
                    {STARTERS.map(({ heading, questions }) => (
                        <section key={heading} aria-label={heading}>
                            <h2 className="text-xl font-bold text-foreground">{heading}</h2>
                            <ul className="mt-3 space-y-2">
                                {questions.map((q) => (
                                    <li key={q}>
                                        <button type="button" onClick={() => ask(q)} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-4 text-left text-base text-foreground transition-colors hover:border-border-hover hover:text-accent">
                                            {q} <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-foreground-muted" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            )}

            <div aria-live="polite" aria-label="Answers" role="region" className="divide-y divide-border">
                {turns.map((turn, i) => ({ ...turn, i })).reverse().map(({ question, reply, failed, i }) => (
                    <section key={i} className="space-y-4 py-6 first:pt-2">
                        <h2 ref={i === turns.length - 1 ? lastRef : undefined} className="scroll-mt-24 break-words text-2xl font-bold tracking-tight text-foreground">{question}</h2>
                        {reply ? <Reply reply={reply} /> : <p className="text-sm text-foreground-muted">{failed ? "The course text could not be loaded. Check your connection and ask again." : "Searching…"}</p>}
                    </section>
                ))}
            </div>
        </div>
    );
}
