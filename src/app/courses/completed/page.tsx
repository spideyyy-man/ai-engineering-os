"use client";

import Link from "next/link";
import { Award, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { COURSES } from "@/lib/content/courses";
import { courseStatus, mastery, PASS_SCORE } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";

export default function CompletedPage() {
    const progress = useLearnerStore((s) => s.courses);
    const name = useLearnerStore((s) => s.name);
    const completed = COURSES.filter((c) => courseStatus(c.lessons.length, progress[c.slug]) === "completed");

    return (
        <div className="space-y-6">
            <PageHeader title="Completed" description="Courses you've finished, with mastery scores and certificates." />
            {completed.length === 0 ? (
                <EmptyState
                    icon={BookOpen}
                    title="No Completed Courses"
                    description={`Finish every lesson and score at least ${PASS_SCORE}% in the quiz to complete a course.`}
                    action={<Button asChild><Link href="/courses">Browse courses</Link></Button>}
                />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {completed.map((course) => {
                        const p = progress[course.slug];
                        const date = new Date(p.lastAt).toLocaleDateString(undefined, { dateStyle: "long" });
                        return (
                            <Card key={course.slug}>
                                <CardContent className="space-y-3">
                                    <Badge variant="success">Mastery {mastery(course.lessons.length, p)}%</Badge>
                                    <CardTitle className="text-base">{course.title}</CardTitle>
                                    <p className="text-xs text-foreground-muted">Last studied {date}</p>
                                    <div className="flex gap-2">
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button size="sm"><Award className="h-4 w-4" /> Certificate</Button>
                                            </DialogTrigger>
                                            <DialogContent title="Certificate" description="A personal record. It is not an accredited qualification.">
                                                <div className="rounded-[var(--radius-lg)] border-2 border-accent/40 bg-accent/5 p-8 text-center">
                                                    <Award className="mx-auto h-10 w-10 text-accent" />
                                                    <p className="mt-4 text-xl font-bold text-foreground">{name || "AI Engineering learner"}</p>
                                                    <p className="mt-2 text-sm text-foreground-muted">completed</p>
                                                    <p className="mt-2 font-semibold text-foreground">{course.title}</p>
                                                    <p className="mt-4 text-xs text-foreground-muted">
                                                        Mastery {mastery(course.lessons.length, p)}% · {date}
                                                    </p>
                                                </div>
                                                {!name && (
                                                    <p className="mt-3 text-xs text-foreground-muted">
                                                        Add your name on the <Link href="/profile" className="text-accent hover:underline">Profile page</Link>.
                                                    </p>
                                                )}
                                            </DialogContent>
                                        </Dialog>
                                        <Button asChild size="sm" variant="outline"><Link href={`/courses/${course.slug}`}>Review</Link></Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
