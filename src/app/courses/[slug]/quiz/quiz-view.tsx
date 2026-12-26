"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Question } from "@/components/shared/question";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { CourseMeta, QuizQuestion } from "@/lib/content/types";
import { questionId } from "@/lib/review";
import { useLearnerStore } from "@/stores/learner-store";
import { QuizResult } from "./quiz-result";

export function QuizView({ course, quiz }: { course: Pick<CourseMeta, "slug" | "title" | "lessons">; quiz: QuizQuestion[] }) {
    const recordQuiz = useLearnerStore((s) => s.recordQuiz);
    /** One for each question answered so far. */
    const [answers, setAnswers] = useState<number[]>([]);
    const [index, setIndex] = useState(0);
    const [picked, setPicked] = useState<number>();
    const top = useRef<HTMLHeadingElement>(null);
    const nextButton = useRef<HTMLButtonElement>(null);

    const revealed = answers.length > index;
    const finished = index === quiz.length;
    const last = index === quiz.length - 1;

    /* Keep the keyboard where the learner is: on "Next" after an answer, at the top of each new screen. */
    useEffect(() => {
        if (revealed) nextButton.current?.focus();
        else if (index > 0) top.current?.focus();
    }, [revealed, index]);

    const goOn = () => {
        setPicked(undefined);
        setIndex(index + 1);
    };

    const check = (e: React.FormEvent) => {
        e.preventDefault();
        if (revealed) return goOn();
        if (picked === undefined) return;
        const all = [...answers, picked];
        setAnswers(all);
        /* Saved with the last answer, so closing the page before the result does not lose it. */
        if (all.length === quiz.length) {
            recordQuiz(course.slug, course.title, quiz.map((q, i) => ({ id: questionId(course.slug, q.question), correct: all[i] === q.answer })));
        }
    };

    return (
        <div className="mx-auto max-w-[38rem] pb-8">
            <Link href={`/courses/${course.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm text-foreground-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /> {course.title}</Link>
            {finished ? (
                <QuizResult
                    course={course}
                    quiz={quiz}
                    answers={answers}
                    heading={top}
                    onRetry={() => {
                        setAnswers([]);
                        setPicked(undefined);
                        setIndex(0);
                    }}
                />
            ) : (
                <form onSubmit={check}>
                    <h1 ref={top} tabIndex={-1} className="mt-2 text-sm font-medium text-foreground-muted outline-none"><span className="sr-only">{course.title} quiz: </span>Question {index + 1} of {quiz.length}</h1>
                    <Progress aria-hidden value={(100 * answers.length) / quiz.length} className="mb-8 mt-3 h-1.5" />
                    <div aria-live="polite" className="[&_legend]:mb-4 [&_legend]:text-xl [&_legend]:font-semibold">
                        <Question key={index} question={quiz[index]} name="quiz" picked={revealed ? answers[index] : picked} onPick={setPicked} revealed={revealed} />
                    </div>
                    <Button ref={nextButton} type="submit" disabled={!revealed && picked === undefined} className="mt-6 h-11 max-sm:w-full sm:px-6">
                        {!revealed ? "Check answer" : <>{last ? "See your result" : "Next question"} <ArrowRight className="h-4 w-4" /></>}
                    </Button>
                </form>
            )}
        </div>
    );
}
