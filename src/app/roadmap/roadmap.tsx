"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { FilterChips } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CATALOG } from "@/lib/content/generated/catalog";
import { ROADMAP, type RoadmapNode } from "@/lib/content/roadmap";
import { courseStatus, finishedLessons, nextLesson, nodeState } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const LearningPath = dynamic(() => import("./learning-path").then((m) => m.LearningPath), { ssr: false, loading: () => <Skeleton className="h-[480px] w-full" /> });

const STAGES = [...new Set(ROADMAP.map((n) => n.stage))];
const VIEWS = ["List", "3D map"] as const;

const titles = (ids: string[]) => new Intl.ListFormat("en-GB").format(ids.map((id) => ROADMAP.find((n) => n.id === id)!.title));

/** Every topic with what the learner has done in it. */
function useTopics() {
    const progress = useLearnerStore((s) => s.courses);
    const marked = useLearnerStore((s) => s.marked);

    const courseOf = (node: RoadmapNode) => CATALOG.find((c) => c.slug === node.course);
    const status = (slug: string) => courseStatus(CATALOG.find((c) => c.slug === slug)!, progress[slug]);
    return ROADMAP.map((node, i) => {
        const course = courseOf(node);
        const lesson = course && nextLesson(course, progress[course.slug]);
        return {
            ...node,
            number: i + 1,
            state: nodeState(node, marked, status, ROADMAP),
            /* A topic finished through its course cannot be unmarked by hand. */
            byCourse: !!course && status(course.slug) === "completed",
            lessons: course && { done: finishedLessons(course, progress[course.slug]), total: course.lessons.length },
            minutes: course?.lessons.reduce((sum, l) => sum + l.minutes, 0),
            link: course ? { label: "Open course", href: `/courses/${course.slug}` } : node.link!,
            next: course && { title: lesson ? lesson.title : "Course quiz", href: `/courses/${course.slug}/${lesson ? lesson.slug : "quiz"}` },
        };
    });
}
type Topic = ReturnType<typeof useTopics>[number];

function TopicRow({ topic: t, isNext, onToggle }: { topic: Topic; isNext: boolean; onToggle: () => void }) {
    const done = t.state === "done";
    return (
        <li aria-current={isNext ? "step" : undefined} className="group/topic relative flex gap-4 pb-6 last:pb-2">
            {/* The line to the next topic */}
            <span aria-hidden className={cn("absolute bottom-0 left-[13px] top-8 w-0.5 group-last/topic:hidden", done ? "bg-accent" : "bg-border")} />
            <span
                aria-hidden
                className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm tabular-nums",
                    done || isNext ? "border-accent" : "border-border text-foreground-muted",
                    done && "bg-accent text-accent-foreground",
                    isNext && "font-semibold text-accent ring-4 ring-accent/15"
                )}
            >
                {done ? <Check className="h-4 w-4" /> : t.number}
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-medium leading-7 text-foreground">
                        <Link href={t.link.href} className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t.title}</Link>
                        {done && <span className="sr-only"> (done)</span>}
                    </h3>
                    {!t.byCourse && (
                        <Button variant="ghost" size="sm" className="-mr-3 shrink-0 text-foreground-muted pointer-coarse:-my-2" aria-label={done ? `Unmark ${t.title}` : `I know this: ${t.title}`} onClick={onToggle}>
                            {done ? "Unmark" : "I know this"}
                        </Button>
                    )}
                </div>
                {!done && <p className="max-w-[60ch] text-sm text-foreground-muted">{t.description}</p>}
                <p className="mt-1 max-w-[68ch] text-sm text-foreground-muted">
                    {t.lessons ? (
                        t.state === "in-progress" ? `${t.lessons.done} of ${t.lessons.total} lessons done` : `${t.lessons.total} lessons, ${t.minutes} min`
                    ) : (
                        <Link href={t.link.href} className="text-accent underline-offset-4 hover:underline">{t.link.label}</Link>
                    )}
                    {t.state === "locked" && ` · builds on ${titles(t.requires)}`}
                </p>
            </div>
        </li>
    );
}

export function Roadmap() {
    const marked = useLearnerStore((s) => s.marked);
    const toggleMarked = useLearnerStore((s) => s.toggleMarked);
    const [view, setView] = useState<(typeof VIEWS)[number]>("List");
    const [picked, setPicked] = useState<string>();

    const topics = useTopics();
    const current = topics.find((t) => t.state === "in-progress") ?? topics.find((t) => t.state === "available");
    const doneCount = topics.filter((t) => t.state === "done").length;

    const toggleStage = (stage: Topic[], known: boolean) => {
        for (const t of stage) if (!t.byCourse && marked.includes(t.id) === known) toggleMarked(t.id);
    };

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            <PageHeader title="Roadmap" description={`${ROADMAP.length} topics, each building on the ones before it. Nothing is locked: this is the order we suggest.`} />

            <section aria-labelledby="next-step" className="space-y-4 border-y border-border py-5">
                {current ? (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="min-w-0">
                            <p className="text-sm text-foreground-muted">Your next step</p>
                            <h2 id="next-step" className="mt-1 text-xl font-semibold text-foreground">{current.title}</h2>
                            <p className="mt-1 max-w-[60ch] text-sm text-foreground-muted">
                                {current.next && current.state === "in-progress" ? `Continue with: ${current.next.title}` : current.description}
                            </p>
                        </div>
                        <Button asChild size="lg">
                            <Link href={current.next?.href ?? current.link.href}>
                                {current.next ? (current.state === "in-progress" ? "Continue" : "Start the first lesson") : current.link.label}
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 id="next-step" className="text-xl font-semibold text-foreground">You have finished the roadmap</h2>
                            <p className="mt-1 text-sm text-foreground-muted">Keep it fresh with review, or test yourself with interview questions.</p>
                        </div>
                        <Button asChild size="lg"><Link href="/review">Review</Link></Button>
                    </div>
                )}
                <div className="flex items-center gap-3">
                    <Progress value={(100 * doneCount) / topics.length} aria-label="Topics done" className="h-1.5" />
                    <span className="whitespace-nowrap text-sm tabular-nums text-foreground-muted">{doneCount} of {topics.length} done</span>
                </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-foreground-muted">Know some of this already? Mark it, and your next step moves on.</p>
                <FilterChips label="View" options={VIEWS} value={view} onChange={setView} />
            </div>

            {view === "3D map" ? (
                <LearningPath stops={topics} selectedId={picked ?? current?.id ?? topics[0].id} currentId={current?.id ?? topics[topics.length - 1].id} onSelect={setPicked} />
            ) : (
                STAGES.map((stage) => {
                    const inStage = topics.filter((t) => t.stage === stage);
                    const open = inStage.some((t) => t.state !== "done");
                    const undoable = inStage.some((t) => !t.byCourse && marked.includes(t.id));
                    return (
                        <section key={stage} aria-label={stage}>
                            <div className="flex min-h-11 items-center justify-between gap-3">
                                <h2 className="text-lg font-semibold text-foreground">{stage}</h2>
                                {inStage.length > 1 && (open || undoable) && (
                                    <Button variant="ghost" size="sm" className="-mr-3 text-foreground-muted" aria-label={open ? `I know all of this: ${stage}` : `Unmark ${stage}`} onClick={() => toggleStage(inStage, !open)}>
                                        {open ? "I know all of this" : "Unmark all"}
                                    </Button>
                                )}
                            </div>
                            <ol start={inStage[0].number}>
                                {inStage.map((t) => <TopicRow key={t.id} topic={t} isNext={t.id === current?.id} onToggle={() => toggleMarked(t.id)} />)}
                            </ol>
                        </section>
                    );
                })
            )}
        </div>
    );
}
