"use client";

import Link from "next/link";
import { CourseArt } from "@/components/art/course-art";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { CourseMeta } from "@/lib/content/types";
import { mastery } from "@/lib/progress";
import { stageId, stageOfCourse } from "@/lib/stages";
import { useLearnerStore } from "@/stores/learner-store";

export function Certificate({ course }: { course: Pick<CourseMeta, "slug" | "title" | "lessons"> }) {
    const progress = useLearnerStore((s) => s.courses[course.slug]);
    const name = useLearnerStore((s) => s.name);
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" aria-label={`Certificate for ${course.title}`}>Certificate</Button>
            </DialogTrigger>
            <DialogContent title="Certificate" description="A personal record. It is not an accredited qualification.">
                <div data-stage={stageId(stageOfCourse(course.slug))} className="overflow-hidden rounded-[var(--radius-lg)] border-2 border-stage">
                    <CourseArt slug={course.slug} className="art-draw" />
                    <div className="p-6">
                        <p className="break-words font-display text-3xl font-bold leading-tight text-foreground">{name || "AI engineering learner"}</p>
                        <p className="mt-3 text-foreground-muted">completed the course</p>
                        <p className="mt-1 font-display text-xl font-semibold leading-snug text-foreground">{course.title}</p>
                        <p className="mt-5 text-sm text-foreground-muted">
                            Mastery {mastery(course, progress)}% · {new Date(progress.lastAt).toLocaleDateString("en-GB", { dateStyle: "long" })}
                        </p>
                    </div>
                </div>
                {!name && (
                    <p className="mt-3 text-sm text-foreground-muted">
                        Add your name on your <Link href="/profile" className="text-accent underline underline-offset-4">profile</Link> to show it here.
                    </p>
                )}
            </DialogContent>
        </Dialog>
    );
}
