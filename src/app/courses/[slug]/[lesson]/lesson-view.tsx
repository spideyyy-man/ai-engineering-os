"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, ChevronDown, CirclePlay } from "lucide-react";
import { ExercisePanel } from "@/components/shared/exercise-panel";
import { InlineCode } from "@/components/shared/inline-code";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useMounted } from "@/hooks/use-mounted";
import { slugify } from "@/lib/content/parse";
import type { CourseMeta, Lesson, Reference } from "@/lib/content/types";
import { finishedLessons, lessonPercent } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { CourseOutline } from "./course-outline";
import { OnThisPage, type Section } from "./on-this-page";

/** The ## headings of a lesson, with the ids that the Markdown component gives them. */
function headings(body: string): Section[] {
    const titles = body.replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, "").match(/^## .+$/gm) ?? [];
    const sections = titles.map((line) => line.slice(3).replace(/\*\*/g, "").trim()).map((title) => ({ id: slugify(title), title }));
    return sections.filter((s, i) => sections.findIndex((other) => other.id === s.id) === i);
}

export function LessonView({ course, lesson }: { course: Pick<CourseMeta, "slug" | "title" | "lessons">; lesson: Lesson }) {
    const router = useRouter();
    const mounted = useMounted();
    const saved = useLearnerStore((s) => s.courses[course.slug]);
    const progress = mounted ? saved : undefined;
    const completeLesson = useLearnerStore((s) => s.completeLesson);

    const id = `${course.slug}/${lesson.slug}`;
    const index = course.lessons.findIndex((l) => l.slug === lesson.slug);
    const previous = course.lessons[index - 1];
    const next = course.lessons[index + 1];
    const previousHref = previous && `/courses/${course.slug}/${previous.slug}`;
    const nextHref = `/courses/${course.slug}/${next?.slug ?? "quiz"}`;
    const done = !!progress?.lessons.includes(lesson.slug);
    const position = `Lesson ${index + 1} of ${course.lessons.length}`;

    /* Arrow keys change the lesson only when no control has the focus, so never while typing, answering or scrolling code. */
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (!document.activeElement?.matches("body, main") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key === "ArrowLeft" && previousHref) router.push(previousHref);
            if (e.key === "ArrowRight") router.push(nextHref);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [router, previousHref, nextHref]);

    const sections: Section[] = [
        ...headings(lesson.body),
        { id: "lesson-exercise", title: "Exercise" },
        { id: "lesson-sources", title: "Learn more" },
        { id: "lesson-notes", title: "Your notes" },
    ];
    const outline = <CourseOutline course={course} current={lesson.slug} progress={progress} />;

    return (
        <div className="@container">
            <div className="mx-auto grid max-w-[38rem] gap-10 @min-[54rem]:max-w-none @min-[54rem]:grid-cols-[13rem_minmax(0,38rem)] @min-[54rem]:justify-center @min-[69rem]:grid-cols-[13rem_minmax(0,38rem)_12rem] @min-[69rem]:justify-between">
                <nav aria-label="Lessons in this course" className="hidden self-start @min-[54rem]:sticky @min-[54rem]:top-6 @min-[54rem]:block">
                    <Link href={`/courses/${course.slug}`} className="rounded text-sm font-medium text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{course.title}</Link>
                    <p className="mb-2 mt-3 text-xs text-foreground-muted">{finishedLessons(course, progress)} of {course.lessons.length} lessons finished</p>
                    <Progress aria-hidden value={lessonPercent(course, progress)} className="mb-4 h-1" />
                    {outline}
                </nav>

                <article className="min-w-0 pb-8 @min-[54rem]:pt-1">
                    <header className="space-y-3">
                        <Link href={`/courses/${course.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm text-foreground-muted hover:text-foreground @min-[54rem]:hidden">
                            <ArrowLeft className="h-4 w-4" /> {course.title}
                        </Link>
                        <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-foreground sm:text-[2rem]">{lesson.title}</h1>
                        <div className="relative flex min-h-11 items-start justify-between gap-3 text-sm text-foreground-muted">
                            <p className="hidden py-3 @min-[54rem]:block">{position} · {lesson.minutes} min{done && " · Finished"}</p>
                            <details className="min-w-0 flex-1 @min-[54rem]:hidden">
                                <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 rounded pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                                    {position} · {lesson.minutes} min{done && " · Finished"}
                                    <ChevronDown aria-hidden className="h-4 w-4 transition-transform in-open:rotate-180" />
                                    <span className="sr-only">Show all lessons</span>
                                </summary>
                                <nav aria-label="Lessons in this course" className="absolute inset-x-0 top-12 z-20 rounded-[var(--radius-lg)] border border-border bg-surface p-2 shadow-lg">{outline}</nav>
                            </details>
                            <BookmarkButton id={id} />
                        </div>
                    </header>

                    {lesson.objectives.length > 0 && (
                        <section aria-labelledby="lesson-objectives" className="mt-4 rounded-[var(--radius-lg)] bg-background-secondary p-4 sm:p-5">
                            <h2 id="lesson-objectives" className="text-[0.9375rem] font-semibold text-foreground">After this lesson you can</h2>
                            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.9375rem] leading-relaxed text-foreground/90 marker:text-foreground-muted">
                                {lesson.objectives.map((o) => <li key={o}><InlineCode>{o}</InlineCode></li>)}
                            </ul>
                        </section>
                    )}

                    <Markdown course={course.slug} size="lesson" className="mt-6">{lesson.body}</Markdown>

                    <LessonSection id="lesson-exercise" title="Exercise">
                        <ExercisePanel lessonId={id} title={lesson.title} exercise={lesson.exercise} />
                    </LessonSection>
                    <LessonSection id="lesson-sources" title="Learn more"><References references={lesson.references} /></LessonSection>
                    <LessonSection id="lesson-notes" title="Your notes"><Notes id={id} /></LessonSection>

                    <nav aria-label="Previous and next lesson" className="mt-12 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-end sm:justify-between">
                        {previousHref ? (
                            <Button asChild variant="ghost" className="h-11 sm:-ml-4"><Link href={previousHref} aria-keyshortcuts="ArrowLeft"><ArrowLeft className="h-4 w-4" /> Previous lesson</Link></Button>
                        ) : <span />}
                        <div className="min-w-0 space-y-2 sm:text-right">
                            <p className="text-sm text-foreground-muted">Next: <span className="text-foreground">{next ? next.title : "the course quiz"}</span>{next && ` · ${next.minutes} min`}</p>
                            <Button asChild className="h-11 max-sm:w-full sm:px-6">
                                <Link href={nextHref} onClick={() => completeLesson(course.slug, lesson)}>{done ? "Continue" : "Finish and continue"} <ArrowRight className="h-4 w-4" /></Link>
                            </Button>
                        </div>
                    </nav>
                </article>

                <aside className="hidden self-start @min-[69rem]:sticky @min-[69rem]:top-6 @min-[69rem]:block">
                    <OnThisPage sections={sections} />
                    <p className="mt-6 text-xs leading-relaxed text-foreground-muted">Use the ← and → keys to move between lessons.</p>
                </aside>
            </div>
        </div>
    );
}

function LessonSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
    return (
        <section aria-labelledby={id} className="mt-12">
            <h2 id={id} className="mb-4 scroll-mt-20 text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
            {children}
        </section>
    );
}

function BookmarkButton({ id }: { id: string }) {
    const mounted = useMounted();
    const saved = useLearnerStore((s) => s.bookmarks.includes(id)) && mounted;
    const toggle = useLearnerStore((s) => s.toggleBookmark);
    return (
        <Button variant="ghost" className="h-11 shrink-0 px-3 text-foreground-muted hover:text-foreground sm:-mr-3" aria-pressed={saved} onClick={() => toggle(id)}>
            <Bookmark className={cn("h-4 w-4", saved && "fill-current text-accent")} /> {saved ? "Saved" : "Save"}
        </Button>
    );
}

function References({ references }: { references: Reference[] }) {
    return (
        <ul className="divide-y divide-border border-y border-border">
            {references.map((r) => {
                const Icon = r.kind === "video" ? CirclePlay : BookOpen;
                return (
                    <li key={r.url} className="flex gap-3 py-3.5">
                        <Icon aria-hidden className="mt-1 h-4 w-4 shrink-0 text-foreground-muted" />
                        <div className="min-w-0">
                            <a href={r.url} target="_blank" rel="noopener noreferrer" className="rounded font-medium text-foreground underline decoration-border-hover underline-offset-4 hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{r.title}</a>
                            <p className="mt-1 text-sm leading-relaxed text-foreground-muted">{r.kind === "video" ? "Video" : "Reading"} · {r.by}. <InlineCode>{r.note}</InlineCode></p>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

function Notes({ id }: { id: string }) {
    const note = useLearnerStore((s) => s.notes[id]);
    const setNote = useLearnerStore((s) => s.setNote);
    const mounted = useMounted();
    return (
        <>
            <textarea
                aria-labelledby="lesson-notes"
                aria-describedby="lesson-notes-help"
                value={(mounted && note) || ""}
                onChange={(e) => setNote(id, e.target.value)}
                rows={4}
                placeholder="Put the main idea in your own words."
                className="field-sizing-content min-h-28 w-full resize-y rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2.5 text-base leading-relaxed text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p id="lesson-notes-help" className="mt-1.5 text-sm text-foreground-muted">Saved as you type, in this browser only.</p>
        </>
    );
}
