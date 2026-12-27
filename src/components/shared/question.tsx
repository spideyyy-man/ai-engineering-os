"use client";

import { Check, X } from "lucide-react";
import { InlineCode } from "@/components/shared/inline-code";
import type { QuizQuestion } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import styles from "./question.module.css";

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
            <legend className="mb-4 text-lg font-semibold leading-snug text-foreground">{legend}<InlineCode>{q.question}</InlineCode></legend>
            {q.options.map((option, i) => {
                const right = revealed && i === q.answer;
                const chosen = i === picked;
                const wrong = revealed && chosen && !right;
                return (
                    <label
                        key={option}
                        className={cn(
                            "flex min-h-12 items-center gap-3 rounded-[var(--radius-md)] border-2 border-border bg-surface p-2 pr-3 text-base leading-snug text-foreground transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
                            !revealed && "cursor-pointer hover:border-border-hover",
                            !revealed && chosen && "border-accent bg-accent/5 hover:border-accent",
                            right && "border-success bg-success-muted",
                            right && chosen && styles.right,
                            wrong && cn("border-destructive bg-destructive-muted", styles.wrong),
                            revealed && !right && !wrong && "text-foreground-muted"
                        )}
                    >
                        <input type="radio" name={name} checked={chosen} onChange={() => onPick(i)} className="sr-only" />
                        {/* The number is also the key for this answer in Review. */}
                        <span
                            aria-hidden={!right && !wrong}
                            className={cn(
                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-foreground/8 text-sm font-medium tabular-nums text-foreground-muted transition-colors",
                                !revealed && chosen && "bg-accent text-accent-foreground",
                                right && "bg-success text-[hsl(228_45%_13%)]",
                                wrong && "bg-destructive text-[hsl(228_45%_13%)]"
                            )}
                        >
                            {right ? <Check aria-label="Right answer" className="animate-pop h-5 w-5" strokeWidth={3} /> : wrong ? <X aria-label="Your answer, not right" className="animate-pop h-5 w-5" strokeWidth={3} /> : i + 1}
                        </span>
                        <span className="min-w-0 flex-1"><InlineCode>{option}</InlineCode></span>
                    </label>
                );
            })}
            {revealed && (
                <div className={styles.reason}>
                    <div>
                        <p className={cn("flex items-center gap-2 pt-3 font-display text-lg font-semibold", picked === q.answer ? "text-success" : "text-destructive")}>
                            {picked === q.answer ? "Right" : "Not quite"}
                            {picked === q.answer && <span aria-hidden className="flex gap-[3px]">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="animate-pop h-3 w-3 rounded-[3px] bg-success" style={{ "--i": 8 + i * 3, opacity: 0.3 + i * 0.17 } as React.CSSProperties} />)}</span>}
                        </p>
                        <p className="pt-1 text-base leading-relaxed text-foreground"><InlineCode>{q.why}</InlineCode></p>
                    </div>
                </div>
            )}
        </fieldset>
    );
}
