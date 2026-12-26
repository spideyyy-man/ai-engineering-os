"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { CourseMeta } from "@/lib/content/types";
import { nextLesson } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";

export function CourseOverview({ course }: { course: CourseMeta }) {
    const progress = useLearnerStore((s) => s.courses[course.slug]);
    const next = nextLesson(course, progress);
    return (
        <div className="space-y-6">
            <PageHeader title={course.title} description={course.description}>
                <Button asChild><Link href={`/courses/${course.slug}/${next?.slug ?? "quiz"}`}>{progress ? "Continue" : "Start"}</Link></Button>
            </PageHeader>
            <ol className="space-y-2">
                {course.lessons.map((l) => <li key={l.slug}><Link className="text-accent" href={`/courses/${course.slug}/${l.slug}`}>{l.title}</Link></li>)}
                <li><Link className="text-accent" href={`/courses/${course.slug}/quiz`}>Quiz</Link></li>
            </ol>
        </div>
    );
}
