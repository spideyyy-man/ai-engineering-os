"use client";

import { useId, useRef, useState } from "react";
import { Question } from "@/components/shared/question";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/content/types";
import { questionId } from "@/lib/review";
import { useLearnerStore } from "@/stores/learner-store";

/** A question in the middle of a lesson. The answer joins the review schedule. */
export function LessonCheck({ question, course }: { question: QuizQuestion; course?: string }) {
    const answer = useLearnerStore((s) => s.answer);
    const id = useId();
    const form = useRef<HTMLFormElement>(null);
    const [picked, setPicked] = useState<number>();
    const [revealed, setRevealed] = useState(false);

    return (
        <form
            ref={form}
            tabIndex={-1}
            aria-label="Quick check"
            className="space-y-4 rounded-[var(--radius-lg)] border border-border bg-background-secondary p-4 outline-none sm:p-5"
            onSubmit={(e) => {
                e.preventDefault();
                if (picked === undefined || revealed) return;
                setRevealed(true);
                form.current?.focus({ preventScroll: true }); // the button goes away, so keep the keyboard here
                if (course) answer(questionId(course, question.question), picked === question.answer);
            }}
        >
            <p className="text-sm font-medium text-foreground-muted">Quick check</p>
            <div aria-live="polite">
                <Question question={question} name={id} picked={picked} onPick={setPicked} revealed={revealed} />
            </div>
            {!revealed && <Button type="submit" variant="secondary" className="max-sm:h-11 max-sm:w-full" disabled={picked === undefined}>Check answer</Button>}
        </form>
    );
}
