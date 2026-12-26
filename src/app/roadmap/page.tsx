"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CATALOG } from "@/lib/content/generated/catalog";
import { ROADMAP } from "@/lib/content/roadmap";
import { finishedLessons, courseStatus, nodeState } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { LearningPath, STATES } from "./learning-path";

const STAGES = [...new Set(ROADMAP.map((n) => n.stage))];

export default function RoadmapPage() {
    const progress = useLearnerStore((s) => s.courses);
    const marked = useLearnerStore((s) => s.marked);
    const toggleMarked = useLearnerStore((s) => s.toggleMarked);
    const [picked, setSelectedId] = useState<string>();

    const status = (slug: string) => courseStatus(CATALOG.find((c) => c.slug === slug)!, progress[slug]);
    const stateOf = (id: string) => nodeState(ROADMAP.find((n) => n.id === id)!, marked, status, ROADMAP);

    const doneCount = ROADMAP.filter((n) => stateOf(n.id) === "done").length;
    const percent = Math.round((100 * doneCount) / ROADMAP.length);

    const stops = ROADMAP.map((n) => {
        const course = CATALOG.find((c) => c.slug === n.course);
        return {
            ...n,
            state: stateOf(n.id),
            lessons: course && { done: finishedLessons(course, progress[course.slug]), total: course.lessons.length },
            link: course ? { label: "Open course", href: `/courses/${course.slug}` } : n.link!,
        };
    });
    const current = stops.find((s) => s.state === "in-progress") ?? stops.find((s) => s.state === "available") ?? stops[stops.length - 1];
    const selectedId = picked ?? current.id;
    const selected = ROADMAP.find((n) => n.id === selectedId)!;
    const selectedState = stateOf(selectedId);
    const course = CATALOG.find((c) => c.slug === selected.course);
    const unlocks = ROADMAP.filter((n) => n.requires.includes(selectedId));
    const byCourse = !!course && status(course.slug) === "completed";

    return (
        <div className="space-y-6">
            <PageHeader title="Learning Roadmap" description="Topics unlock when you finish what they build on." />

            <div className="flex items-center gap-3">
                <Progress value={percent} aria-label="Roadmap progress" />
                <span className="whitespace-nowrap text-xs text-foreground-muted">{doneCount} of {ROADMAP.length} done</span>
            </div>

            <LearningPath stops={stops} selectedId={selectedId} currentId={current.id} onSelect={setSelectedId} />

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
                <ol className="space-y-6 border-l border-border pl-5 lg:col-span-2">
                    {STAGES.map((stage) => (
                        <li key={stage} className="relative">
                            <span aria-hidden className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-accent" />
                            <h2 className="mb-3 text-sm font-semibold text-foreground">{stage}</h2>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {ROADMAP.filter((n) => n.stage === stage).map((node) => {
                                    const state = stateOf(node.id);
                                    const { label, icon: Icon, color } = STATES[state];
                                    return (
                                        <button
                                            key={node.id}
                                            type="button"
                                            aria-pressed={node.id === selectedId}
                                            onClick={() => setSelectedId(node.id)}
                                            className={cn(
                                                "flex cursor-pointer items-start gap-3 rounded-[var(--radius-lg)] border bg-surface p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                node.id === selectedId ? "border-accent" : "border-border hover:border-border-hover",
                                                (selected.requires.includes(node.id) || node.requires.includes(selectedId)) && "border-dashed border-accent/60"
                                            )}
                                        >
                                            <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", color)} />
                                            <span>
                                                <span className="block text-sm font-medium text-foreground">{node.title}</span>
                                                <span className="block text-xs text-foreground-muted">{label}</span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </li>
                    ))}
                </ol>

                <Card className="lg:sticky lg:top-0" aria-live="polite">
                    <CardHeader>
                        <Badge variant={selectedState === "done" ? "success" : "secondary"} className="w-fit">{STATES[selectedState].label}</Badge>
                        <CardTitle className="pt-1 text-base">{selected.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-foreground-muted">
                        <p>{selected.description}</p>
                        {[
                            { heading: "Builds on", nodes: ROADMAP.filter((n) => selected.requires.includes(n.id)) },
                            { heading: "Unlocks", nodes: unlocks },
                        ].map(({ heading, nodes }) => nodes.length > 0 && (
                            <div key={heading}>
                                <p className="mb-1.5 text-xs font-semibold text-foreground">{heading}</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {nodes.map((n) => (
                                        <Button key={n.id} size="sm" variant="outline" onClick={() => setSelectedId(n.id)}>
                                            {n.title}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        ))}
                        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                            {course && <Button asChild size="sm"><Link href={`/courses/${course.slug}`}>{course.title}</Link></Button>}
                            {selected.link && <Button asChild size="sm"><Link href={selected.link.href}>{selected.link.label}</Link></Button>}
                            {byCourse ? (
                                <p className="text-xs">Completed through the course.</p>
                            ) : (
                                <Button size="sm" variant="outline" onClick={() => toggleMarked(selected.id)}>
                                    {marked.includes(selected.id) ? "Mark as not done" : "I already know this"}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
