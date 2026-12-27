"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Bookmark, ChevronDown, CirclePlay } from "lucide-react";
import { CourseArt } from "@/components/art/course-art";
import { ExercisePanel } from "@/components/shared/exercise-panel";
import { InlineCode } from "@/components/shared/inline-code";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { slugify } from "@/lib/content/parse";
import type { CourseMeta, Lesson, Reference } from "@/lib/content/types";
import { stageId, stageOfCourse } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { LessonCells } from "../../lesson-cells";
import { CourseOutline } from "./course-outline";
import { Finish } from "./finish";
import { OnThisPage, type Section } from "./on-this-page";
import { ReadingProgress } from "./reading-progress";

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

    const id = `${course.slug}/${lesson.slug}`;
    const index = course.lessons.findIndex((l) => l.slug === lesson.slug);
    const previous = course.lessons[index - 1];
    const next = course.lessons[index + 1];
    const previousHref = previous && `/courses/${course.slug}/${previous.slug}`;
    const nextHref = `/courses/${course.slug}/${next?.slug ?? "quiz"}`;
    const done = !!progress?.lessons.includes(lesson.slug);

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
        { id: "lesson-exercise", title: "Your turn" },
        { id: "lesson-sources", title: "Learn more" },
        { id: "lesson-notes", title: "Your notes" },
    ];
    const outline = <CourseOutline course={course} current={lesson.slug} progress={progress} />;

    return (
        <div data-stage={stageId(stageOfCourse(course.slug))} className="@container">
            <ReadingProgress of="lesson-text" />

            <header className="mx-auto grid max-w-[40rem] items-center overflow-hidden rounded-[var(--radius-2xl)] bg-stage/10 @min-[54rem]:max-w-none @min-[54rem]:grid-cols-[1fr_minmax(18rem,24rem)]">
                <div className="p-5 sm:p-8 @min-[54rem]:pr-4">
                    <Link href={`/courses/${course.slug}`} className="inline-flex min-h-11 items-center rounded font-medium text-stage underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{course.title}</Link>
                    <h1 className="mt-1 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl">{lesson.title}</h1>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                        <p className="text-foreground/90">Lesson {index + 1} of {course.lessons.length} · {lesson.minutes} min{done && " · Finished"}</p>
                        <BookmarkButton id={id} />
                    </div>
                </div>
                <CourseArt slug={course.slug} className="art-draw hidden bg-transparent pr-4 @min-[54rem]:block" />
            </header>

            <div className="mx-auto mt-6 grid max-w-[40rem] gap-10 @min-[54rem]:mt-10 @min-[54rem]:max-w-none @min-[54rem]:grid-cols-[13rem_minmax(0,40rem)] @min-[54rem]:justify-center @min-[69rem]:grid-cols-[12.5rem_minmax(0,40rem)_11.5rem] @min-[69rem]:justify-between">
                <nav aria-label="Lessons in this course" className="hidden self-start @min-[54rem]:sticky @min-[54rem]:top-6 @min-[54rem]:block">
                    <p className="mb-2 px-2 text-sm font-medium text-foreground">Lessons</p>
                    {outline}
                </nav>

                <article className="min-w-0 pb-8">
                    <details className="group mb-6 rounded-[var(--radius-lg)] border border-border bg-surface @min-[54rem]:hidden">
                        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-4 rounded-[var(--radius-lg)] px-4 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                            All lessons
                            <LessonCells course={course} progress={progress} className="h-3 flex-1" />
                            <ChevronDown aria-hidden className="h-4 w-4 transition-transform group-open:rotate-180" />
                        </summary>
                        <nav aria-label="Lessons in this course" className="p-2 pt-0">{outline}</nav>
                    </details>

                    <div id="lesson-text">
                        {lesson.objectives.length > 0 && (
                            <section aria-labelledby="lesson-objectives" className="mb-8 border-b border-border pb-7">
                                <h2 id="lesson-objectives" className="text-lg font-semibold text-foreground">After this lesson you can</h2>
                                <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-foreground/90">
                                    {lesson.objectives.map((o, i) => (
                                        <li key={o} className="flex gap-3">
                                            {/* Fills when the lesson is finished. */}
                                            <span aria-hidden className={cn("mt-[0.4em] h-3.5 w-3.5 shrink-0 rounded-[3px] border-2 border-stage transition-colors duration-500", done && "bg-stage")} style={{ transitionDelay: `${i * 120}ms` }} />
                                            <span><InlineCode>{o}</InlineCode></span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        <Markdown course={course.slug} size="lesson">{lesson.body}</Markdown>

                        <div className="mt-16"><ExercisePanel lessonId={id} title={lesson.title} exercise={lesson.exercise} /></div>
                    </div>

                    <LessonSection id="lesson-sources" title="Learn more"><References references={lesson.references} /></LessonSection>
                    <LessonSection id="lesson-notes" title="Your notes"><Notes id={id} /></LessonSection>

                    <Finish course={course} lesson={lesson} progress={progress} />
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
        <section aria-labelledby={id} className="mt-14">
            <h2 id={id} className="mb-4 scroll-mt-20 text-2xl font-bold tracking-tight text-foreground">{title}</h2>
            {children}
        </section>
    );
}

function BookmarkButton({ id }: { id: string }) {
    const mounted = useMounted();
    const saved = useLearnerStore((s) => s.bookmarks.includes(id)) && mounted;
    const toggle = useLearnerStore((s) => s.toggleBookmark);
    return (
        <Button variant="ghost" className="h-11 shrink-0 px-3 text-foreground -ml-3 sm:ml-0" aria-pressed={saved} onClick={() => toggle(id)}>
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
