"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CATALOG } from "@/lib/content/generated/catalog";
import { nextLesson, courseStatus, lessonPercent } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";

export default function InProgressPage() {
    const progress = useLearnerStore((s) => s.courses);
    const started = CATALOG.filter((c) => courseStatus(c, progress[c.slug]) === "started").sort(
        (a, b) => progress[b.slug].lastAt - progress[a.slug].lastAt
    );

    return (
        <div className="space-y-6">
            <PageHeader title="In Progress" description="Courses you've started, most recent first." />
            {started.length === 0 ? (
                <EmptyState
                    icon={BookOpen}
                    title="No Active Courses"
                    description="Finish a lesson in any course and it will show up here."
                    action={<Button asChild><Link href="/courses">Browse courses</Link></Button>}
                />
            ) : (
                <div className="space-y-3">
                    {started.map((course) => {
                        const p = progress[course.slug];
                        const next = nextLesson(course, p);
                        const percent = lessonPercent(course, p);
                        return (
                            <Card key={course.slug}>
                                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <div className="flex-1 space-y-2">
                                        <CardTitle>{course.title}</CardTitle>
                                        <p className="text-xs text-foreground-muted">
                                            Next: {next ? next.title : "pass the quiz"} · Last opened {new Date(p.lastAt).toLocaleDateString()}
                                        </p>
                                        <div className="flex items-center gap-3">
                                            <Progress value={percent} aria-label={`${course.title} progress`} />
                                            <span className="font-mono text-xs text-foreground-muted">{percent}%</span>
                                        </div>
                                    </div>
                                    <Button asChild><Link href={`/courses/${course.slug}`}>Continue</Link></Button>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
