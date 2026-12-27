import Link from "next/link";
import { Check } from "lucide-react";
import type { CourseMeta } from "@/lib/content/types";
import { bestScore, PASS_SCORE, type CourseProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** The lessons of a course and its quiz, with what is finished and where the learner is. */
export function CourseOutline({ course, current, progress }: { course: Pick<CourseMeta, "slug" | "lessons">; current: string; progress?: CourseProgress }) {
    const items = [
        ...course.lessons.map((l) => ({ slug: l.slug, title: l.title, note: `${l.minutes} min`, done: !!progress?.lessons.includes(l.slug) })),
        { slug: "quiz", title: "Quiz", note: progress?.scores.length ? `Best ${bestScore(progress)}%` : "", done: bestScore(progress) >= PASS_SCORE },
    ];
    return (
        <ol className="space-y-0.5">
            {items.map(({ slug, title, note, done }, i) => (
                <li key={slug}>
                    <Link
                        href={`/courses/${course.slug}/${slug}`}
                        aria-current={slug === current ? "page" : undefined}
                        className={cn(
                            "flex min-h-11 items-start gap-2.5 rounded-[var(--radius-md)] px-2 py-2.5 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            slug === current ? "bg-stage/15 font-medium text-foreground" : "text-foreground-muted hover:text-foreground"
                        )}
                    >
                        <span className="flex h-5 w-4 shrink-0 items-center justify-center text-xs tabular-nums">
                            {done ? <Check aria-label="Finished" className="h-4 w-4 text-stage" strokeWidth={3} /> : slug === "quiz" ? "" : i + 1}
                        </span>
                        <span className="min-w-0 flex-1">{title}</span>
                        <span className="shrink-0 text-xs font-normal leading-5 text-foreground-muted">{note}</span>
                    </Link>
                </li>
            ))}
        </ol>
    );
}
