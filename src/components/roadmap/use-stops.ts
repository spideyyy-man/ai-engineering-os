import { CATALOG } from "@/lib/content/generated/catalog";
import type { GoalRoadmap } from "@/lib/content/roadmaps";
import { bestScore, courseStatus, nextLesson, PASS_SCORE } from "@/lib/progress";
import { stageId, stageOfCourse } from "@/lib/stages";
import { useLearnerStore } from "@/stores/learner-store";

/** The courses of a roadmap with what the learner has done in each, and the one to go on with. */
export function useStops(roadmap: GoalRoadmap) {
    const progress = useLearnerStore((s) => s.courses);
    const stops = roadmap.courses.map(({ slug, why }) => {
        const course = CATALOG.find((c) => c.slug === slug)!;
        const saved = progress[slug];
        const href = `/courses/${slug}`;
        const quiz = { title: "Quiz", href: `${href}/quiz`, minutes: undefined, done: bestScore(saved) >= PASS_SCORE };
        const next = nextLesson(course, saved);
        return {
            slug,
            why,
            title: course.title,
            description: course.description,
            stage: stageId(stageOfCourse(slug)),
            status: courseStatus(course, saved),
            minutes: course.lessons.reduce((sum, l) => sum + l.minutes, 0),
            lessons: course.lessons.length,
            /** The cells on the path after the course: its lessons, then the quiz. */
            steps: [
                ...course.lessons.map((l) => ({ title: l.title, href: `${href}/${l.slug}`, minutes: l.minutes, done: !!saved?.lessons.includes(l.slug) })),
                quiz,
            ],
            next: next ? { title: next.title, href: `${href}/${next.slug}` } : quiz,
        };
    });
    const steps = stops.flatMap((s) => (s.status === "completed" ? s.steps.map(() => true) : s.steps.map((step) => step.done)));
    const hours = Math.max(1, Math.round(stops.reduce((sum, s) => sum + s.minutes, 0) / 60));
    return {
        stops,
        size: `${stops.length} courses, about ${hours} ${hours === 1 ? "hour" : "hours"}`,
        current: stops.find((s) => s.status !== "completed"),
        started: stops.some((s) => s.status !== "new"),
        /** From 0 to 1. A finished course counts in full, also when lessons were added to it later. */
        progress: steps.filter(Boolean).length / steps.length,
    };
}

export type Stop = ReturnType<typeof useStops>["stops"][number];
