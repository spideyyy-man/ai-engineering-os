import type { QuizQuestion } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/** One cell for each question: right, wrong, or still to come. The text around it says the same. */
export function AnswerCells({ quiz, answers, current, className }: { quiz: QuizQuestion[]; answers: number[]; current?: number; className?: string }) {
    return (
        <div aria-hidden className={cn("flex flex-wrap gap-1", className)}>
            {quiz.map((q, i) => {
                const answered = i < answers.length;
                return (
                    <span
                        key={`${i}-${answered}`}
                        className={cn(
                            "h-5 w-5 rounded-[var(--radius-xs)]",
                            answered ? cn("animate-pop", answers[i] === q.answer ? "bg-success" : "bg-destructive") : "border-2 border-stage/50",
                            i === current && !answered && "border-stage bg-stage/30"
                        )}
                        style={{ "--i": current === undefined ? i * 4 : 0 } as React.CSSProperties}
                    />
                );
            })}
        </div>
    );
}
