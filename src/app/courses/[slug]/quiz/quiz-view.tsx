"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Question } from "@/components/shared/question";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/content/types";
import { questionId } from "@/lib/review";
import { useLearnerStore } from "@/stores/learner-store";

export function QuizView({ slug, title, quiz }: { slug: string; title: string; quiz: QuizQuestion[] }) {
    const recordQuiz = useLearnerStore((s) => s.recordQuiz);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [revealed, setRevealed] = useState(false);
    return (
        <form
            className="space-y-6"
            onSubmit={(e) => {
                e.preventDefault();
                setRevealed(true);
                recordQuiz(slug, title, quiz.map((q, i) => ({ id: questionId(slug, q.question), correct: answers[i] === q.answer })));
            }}
        >
            <PageHeader title={`${title}: quiz`} />
            {quiz.map((q, i) => <Question key={q.question} question={q} name={`q${i}`} picked={answers[i]} onPick={(o) => setAnswers({ ...answers, [i]: o })} revealed={revealed} legend={`${i + 1}. `} />)}
            <Button type="submit" disabled={revealed || Object.keys(answers).length < quiz.length}>Check answers</Button>
        </form>
    );
}
