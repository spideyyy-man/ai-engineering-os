import type { CourseMeta } from "@/lib/content/types";
import { bestScore, PASS_SCORE, type CourseProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** The progress in a course as an array: one cell for each lesson, and a dark one for the quiz. Needs data-stage around it. Write the numbers next to it. */
export function LessonCells({ course, progress, className }: { course: Pick<CourseMeta, "lessons">; progress?: CourseProgress; className?: string }) {
    const cell = (done: boolean, colour: string) => cn("aspect-square h-full rounded-[25%]", done ? cn("animate-pop", colour) : "border-2 border-stage/50");
    const passed = bestScore(progress) >= PASS_SCORE;
    return (
        <span aria-hidden className={cn("flex h-4 gap-1", className)}>
            {course.lessons.map((l, i) => {
                const done = !!progress?.lessons.includes(l.slug);
                return <span key={`${l.slug}-${done}`} className={cell(done, "bg-stage")} style={{ "--i": i * 3 } as React.CSSProperties} />;
            })}
            <span key={`quiz-${passed}`} className={cell(passed, "bg-foreground")} style={{ "--i": course.lessons.length * 3 } as React.CSSProperties} />
        </span>
    );
}
