"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { ExercisePanel } from "@/components/shared/exercise-panel";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import type { CourseMeta, Lesson } from "@/lib/content/types";
import { useLearnerStore } from "@/stores/learner-store";

export function LessonView({ course, lesson }: { course: Pick<CourseMeta, "slug" | "title" | "lessons">; lesson: Lesson }) {
    const completeLesson = useLearnerStore((s) => s.completeLesson);
    const next = course.lessons[course.lessons.findIndex((l) => l.slug === lesson.slug) + 1];
    return (
        <article className="space-y-6">
            <PageHeader title={lesson.title} description={`${course.title} · ${lesson.minutes} min`} />
            <Markdown course={course.slug}>{lesson.body}</Markdown>
            <ExercisePanel lessonId={`${course.slug}/${lesson.slug}`} title={lesson.title} exercise={lesson.exercise} />
            <ul>{lesson.references.map((r) => <li key={r.url}><a className="text-accent" href={r.url}>{r.title}</a> · {r.by}. {r.note}</li>)}</ul>
            <Button asChild><Link href={`/courses/${course.slug}/${next?.slug ?? "quiz"}`} onClick={() => completeLesson(course.slug, lesson)}>Finish and continue</Link></Button>
        </article>
    );
}
