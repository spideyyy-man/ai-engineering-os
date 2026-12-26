"use client";

import Link from "next/link";
import { Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { CourseMeta } from "@/lib/content/types";
import { mastery } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";

export function Certificate({ course }: { course: CourseMeta }) {
    const progress = useLearnerStore((s) => s.courses[course.slug]);
    const name = useLearnerStore((s) => s.name);
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" variant="outline" aria-label={`Certificate for ${course.title}`}>Certificate</Button>
            </DialogTrigger>
            <DialogContent title="Certificate" description="A personal record. It is not an accredited qualification.">
                <div className="rounded-[var(--radius-lg)] border border-accent px-6 py-10 text-center">
                    <Award aria-hidden className="mx-auto h-8 w-8 text-accent" />
                    <p className="mt-4 break-words text-xl font-semibold text-foreground">{name || "AI engineering learner"}</p>
                    <p className="mt-2 text-sm text-foreground-muted">completed</p>
                    <p className="mt-2 text-base font-medium text-foreground">{course.title}</p>
                    <p className="mt-4 text-sm text-foreground-muted">
                        Mastery {mastery(course, progress)}% · {new Date(progress.lastAt).toLocaleDateString("en-GB", { dateStyle: "long" })}
                    </p>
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
