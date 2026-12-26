"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/** One multiple-choice question. Shows the right answer and the reason once `revealed`. */
export function Question({ question: q, name, picked, onPick, revealed, legend }: {
    question: QuizQuestion;
    /** Must be unique on the page: it groups the radio buttons. */
    name: string;
    picked?: number;
    onPick: (option: number) => void;
    revealed: boolean;
    legend?: React.ReactNode;
}) {
    return (
        <fieldset disabled={revealed} className="space-y-2">
            <legend className="mb-2 font-medium text-foreground">{legend}{q.question}</legend>
            {q.options.map((option, i) => {
                const right = revealed && i === q.answer;
                const wrong = revealed && i === picked && i !== q.answer;
                return (
                    <label
                        key={option}
                        className={cn(
                            "flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                            !revealed && "cursor-pointer hover:border-border-hover hover:bg-surface-hover",
                            !revealed && i === picked && "border-accent bg-accent/5",
                            right && "border-success bg-success-muted",
                            wrong && "border-destructive bg-destructive-muted"
                        )}
                    >
                        <input type="radio" name={name} checked={picked === i} onChange={() => onPick(i)} className="accent-accent outline-none" />
                        <span className="min-w-0 flex-1">{option}</span>
                        {right && <CheckCircle2 aria-label="Right answer" className="h-4 w-4 shrink-0 text-success" />}
                        {wrong && <XCircle aria-label="Your answer, not right" className="h-4 w-4 shrink-0 text-destructive" />}
                    </label>
                );
            })}
            {revealed && <p className="pt-1 text-sm text-foreground-muted"><span className="font-medium text-foreground">{picked === q.answer ? "Right. " : "Not quite. "}</span>{q.why}</p>}
        </fieldset>
    );
}
