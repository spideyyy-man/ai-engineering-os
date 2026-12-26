"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Timer } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { FilterChips } from "@/components/shared/filter-chips";
import { Markdown } from "@/components/shared/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { QUESTIONS } from "@/lib/content/generated/interview";
import { ROUNDS, type InterviewQuestion } from "@/lib/content/types";
import { useLearnerStore } from "@/stores/learner-store";

const SECONDS = 180;

function QuestionCard({ q }: { q: InterviewQuestion }) {
    const practiced = useLearnerStore((s) => s.practiced.includes(q.id));
    const togglePracticed = useLearnerStore((s) => s.togglePracticed);
    const [open, setOpen] = useState(false);

    return (
        <Card>
            <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                    <Badge variant="secondary">{q.round}</Badge>
                    <Badge variant={q.difficulty === "Easy" ? "success" : q.difficulty === "Medium" ? "warning" : "destructive"}>{q.difficulty}</Badge>
                    {practiced && <CheckCircle2 aria-label="Practised" className="ml-auto h-4 w-4 text-success" />}
                </div>
                <h2 className="text-sm font-medium text-foreground">{q.question}</h2>
                {open && <Markdown className="border-t border-border pt-3">{q.answer}</Markdown>}
                <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide answer" : "Show answer"}</Button>
                    <Button size="sm" variant="ghost" aria-pressed={practiced} onClick={() => togglePracticed(q.id, q.question)}>
                        {practiced ? "Practised" : "Mark as practised"}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function MockInterview({ questions, onEnd }: { questions: InterviewQuestion[]; onEnd: () => void }) {
    const [index, setIndex] = useState(0);
    const [deadline, setDeadline] = useState(() => Date.now() + SECONDS * 1000);
    const [left, setLeft] = useState(SECONDS);

    useEffect(() => {
        const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 250);
        return () => clearInterval(timer);
    }, [deadline]);

    const next = () => {
        setIndex(index + 1);
        setLeft(SECONDS);
        setDeadline(Date.now() + SECONDS * 1000);
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-foreground-muted">Question {index + 1} of {questions.length}. Answer out loud, then compare.</p>
                <p role="timer" className="flex items-center gap-1.5 font-mono text-sm text-foreground">
                    <Timer className="h-4 w-4" />
                    {left === 0 ? "Time is up" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
                </p>
            </div>
            <Progress value={(100 * left) / SECONDS} aria-label="Time left" />
            <QuestionCard key={questions[index].id} q={questions[index]} />
            <div className="flex gap-2">
                {index < questions.length - 1 && <Button onClick={next}>Next question</Button>}
                <Button variant="outline" onClick={onEnd}>{index < questions.length - 1 ? "End early" : "Finish"}</Button>
            </div>
        </div>
    );
}

export default function InterviewPage() {
    const practiced = useLearnerStore((s) => s.practiced);
    const [round, setRound] = useState<(typeof ROUNDS)[number]>(ROUNDS[0]);
    const [mock, setMock] = useState<InterviewQuestion[] | null>(null);

    /* One random question from each round. */
    const start = () =>
        setMock(
            ROUNDS.map((r) => {
                const pool = QUESTIONS.filter((q) => q.round === r);
                return pool[Math.floor(Math.random() * pool.length)];
            })
        );

    return (
        <div className="space-y-6">
            <PageHeader title="Interview Center" description={`${practiced.length} of ${QUESTIONS.length} questions practised.`}>
                {!mock && <Button onClick={start}><Timer className="h-4 w-4" /> Mock interview</Button>}
            </PageHeader>
            {mock ? (
                <MockInterview questions={mock} onEnd={() => setMock(null)} />
            ) : (
                <>
                    <Progress value={(100 * practiced.length) / QUESTIONS.length} aria-label="Questions practised" />
                    <FilterChips label="Round" options={ROUNDS} value={round} onChange={setRound} />
                    <div className="space-y-3">
                        {QUESTIONS.filter((q) => q.round === round).map((q) => <QuestionCard key={q.id} q={q} />)}
                    </div>
                </>
            )}
        </div>
    );
}
