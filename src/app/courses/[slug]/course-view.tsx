"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Circle, HelpCircle, Video } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ExercisePanel } from "@/components/shared/exercise-panel";
import { Markdown } from "@/components/shared/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Course } from "@/lib/content/courses";
import { EXERCISES } from "@/lib/content/exercises";
import { REFERENCES } from "@/lib/content/references";
import { bestScore, courseStatus, lessonPercent, PASS_SCORE } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

function LearnMore({ title }: { title: string }) {
    return (
        <section aria-labelledby="learn-more" className="space-y-3">
            <h3 id="learn-more" className="text-sm font-semibold text-foreground">Learn more</h3>
            <ul className="space-y-3">
                {REFERENCES[title].map((r) => {
                    const Icon = r.kind === "video" ? Video : BookOpen;
                    return (
                        <li key={r.url} className="flex gap-2 text-sm">
                            <Icon aria-label={r.kind === "video" ? "Video" : "Reading"} className="mt-0.5 h-4 w-4 shrink-0 text-foreground-muted" />
                            <span className="min-w-0 text-foreground-muted">
                                <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">{r.title}</a> · {r.by}
                                <span className="block">{r.note}</span>
                            </span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

function Quiz({ course }: { course: Course }) {
    const recordQuiz = useLearnerStore((s) => s.recordQuiz);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [score, setScore] = useState<number | null>(null);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const correct = course.quiz.filter((q, i) => answers[i] === q.answer).length;
        const result = Math.round((100 * correct) / course.quiz.length);
        setScore(result);
        recordQuiz(course.slug, course.title, result);
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            {course.quiz.map((q, i) => (
                <fieldset key={q.question} disabled={score !== null} className="space-y-2">
                    <legend className="mb-2 text-sm font-medium text-foreground">{i + 1}. {q.question}</legend>
                    {q.options.map((option, j) => {
                        const isAnswer = score !== null && j === q.answer;
                        const isWrong = score !== null && answers[i] === j && j !== q.answer;
                        return (
                            <label
                                key={option}
                                className={cn(
                                    "flex cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border border-border px-3 py-2 text-sm text-foreground",
                                    isAnswer && "border-success bg-success-muted",
                                    isWrong && "border-destructive bg-destructive-muted"
                                )}
                            >
                                <input
                                    type="radio"
                                    name={`question-${i}`}
                                    required
                                    checked={answers[i] === j}
                                    onChange={() => setAnswers({ ...answers, [i]: j })}
                                    className="accent-accent"
                                />
                                {option}
                                {isAnswer && <span className="ml-auto text-xs">Correct answer</span>}
                                {isWrong && <span className="ml-auto text-xs">Your answer</span>}
                            </label>
                        );
                    })}
                    {score !== null && <p className="text-sm text-foreground-muted">{q.why}</p>}
                </fieldset>
            ))}
            {score === null ? (
                <Button type="submit">Check answers</Button>
            ) : (
                <div className="flex flex-wrap items-center gap-3">
                    <p role="status" className="text-sm font-medium text-foreground">
                        You scored {score}%. {score >= PASS_SCORE ? "Passed!" : `You need ${PASS_SCORE}% to pass.`}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            setAnswers({});
                            setScore(null);
                        }}
                    >
                        Try again
                    </Button>
                </div>
            )}
        </form>
    );
}

export function CourseView({ course }: { course: Course }) {
    const progress = useLearnerStore((s) => s.courses[course.slug]);
    const completeLesson = useLearnerStore((s) => s.completeLesson);
    const [active, setActive] = useState(0);

    const done = progress?.lessons ?? [];
    const best = bestScore(progress);
    const lesson = course.lessons[active];
    const isQuiz = !lesson;

    const tabClass = (selected: boolean) =>
        cn(
            "flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            selected ? "bg-accent/10 font-medium text-accent" : "text-foreground hover:bg-surface-hover"
        );

    return (
        <div className="space-y-6">
            <Link href="/courses" className="inline-flex items-center gap-1 text-sm text-foreground-muted hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> All courses
            </Link>
            <PageHeader title={course.title} description={course.description}>
                {courseStatus(course.lessons.length, progress) === "completed" ? (
                    <Badge variant="success">Completed · {best}%</Badge>
                ) : (
                    <Badge variant="secondary">{course.level}</Badge>
                )}
            </PageHeader>
            <Progress value={lessonPercent(course.lessons.length, progress)} aria-label="Lessons finished" />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
                <nav aria-label="Lessons" className="space-y-1">
                    {course.lessons.map((l, i) => (
                        <button key={l.title} type="button" aria-current={i === active} onClick={() => setActive(i)} className={tabClass(i === active)}>
                            {done.includes(i) ? (
                                <CheckCircle2 aria-label="Finished" className="h-4 w-4 shrink-0 text-success" />
                            ) : (
                                <Circle aria-hidden className="h-4 w-4 shrink-0 text-foreground-subtle" />
                            )}
                            {l.title}
                        </button>
                    ))}
                    <button type="button" aria-current={isQuiz} onClick={() => setActive(course.lessons.length)} className={tabClass(isQuiz)}>
                        <HelpCircle className="h-4 w-4 shrink-0" />
                        Quiz{best > 0 && ` · best ${best}%`}
                    </button>
                </nav>

                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="text-base">{isQuiz ? "Quiz" : lesson.title}</CardTitle>
                        {!isQuiz && <p className="text-xs text-foreground-muted">{lesson.minutes} min</p>}
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {isQuiz ? (
                            <Quiz course={course} />
                        ) : (
                            <>
                                <Markdown>{lesson.body}</Markdown>
                                <ExercisePanel key={lesson.title} title={lesson.title} exercise={EXERCISES[lesson.title]} />
                                <LearnMore title={lesson.title} />
                                <Button
                                    onClick={() => {
                                        completeLesson(course.slug, active, lesson.title, lesson.minutes);
                                        setActive(active + 1);
                                    }}
                                >
                                    {done.includes(active) ? "Next" : "Finish and continue"}
                                </Button>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
