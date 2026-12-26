"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { InlineCode } from "@/components/shared/inline-code";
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
        <fieldset disabled={revealed} className="min-w-0 space-y-2">
            <legend className="mb-3 text-base font-medium leading-snug text-foreground">{legend}<InlineCode>{q.question}</InlineCode></legend>
            {q.options.map((option, i) => {
                const right = revealed && i === q.answer;
                const wrong = revealed && i === picked && i !== q.answer;
                return (
                    <label
                        key={option}
                        className={cn(
                            "flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2.5 text-[0.9375rem] leading-snug text-foreground transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                            !revealed && "cursor-pointer hover:border-border-hover hover:bg-surface-hover",
                            !revealed && i === picked && "border-accent bg-accent/5 hover:border-accent",
                            right && "border-success bg-success-muted",
                            wrong && "border-destructive bg-destructive-muted"
                        )}
                    >
                        <input type="radio" name={name} checked={picked === i} onChange={() => onPick(i)} className="shrink-0 accent-accent outline-none" />
                        <span className="min-w-0 flex-1"><InlineCode>{option}</InlineCode></span>
                        {right && <CheckCircle2 aria-label="Right answer" className="h-4 w-4 shrink-0 text-success" />}
                        {wrong && <XCircle aria-label="Your answer, not right" className="h-4 w-4 shrink-0 text-destructive" />}
                    </label>
                );
            })}
            {revealed && (
                <p className="pt-2 text-[0.9375rem] leading-relaxed text-foreground">
                    <span className={cn("font-semibold", picked === q.answer ? "text-success" : "text-destructive")}>{picked === q.answer ? "Right. " : "Not quite. "}</span>
                    <InlineCode>{q.why}</InlineCode>
                </p>
            )}
        </fieldset>
    );
}
