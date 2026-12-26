"use client";

import { useId, useState } from "react";
import { Question } from "@/components/shared/question";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/content/types";
import { questionId } from "@/lib/review";
import { useLearnerStore } from "@/stores/learner-store";

/** A question in the middle of a lesson. The answer joins the review schedule. */
export function LessonCheck({ question, course }: { question: QuizQuestion; course?: string }) {
    const answer = useLearnerStore((s) => s.answer);
    const id = useId();
    const [picked, setPicked] = useState<number>();
    const [revealed, setRevealed] = useState(false);

    return (
        <section aria-label="Quick check" className="space-y-3 rounded-[var(--radius-lg)] border border-border bg-background-secondary p-4">
            <p className="text-xs font-semibold text-accent">Quick check</p>
            <div aria-live="polite">
                <Question question={question} name={id} picked={picked} onPick={setPicked} revealed={revealed} />
            </div>
            {!revealed && (
                <Button
                    size="sm"
                    disabled={picked === undefined}
                    onClick={() => {
                        setRevealed(true);
                        if (course) answer(questionId(course, question.question), picked === question.answer);
                    }}
                >
                    Check
                </Button>
            )}
        </section>
    );
}
