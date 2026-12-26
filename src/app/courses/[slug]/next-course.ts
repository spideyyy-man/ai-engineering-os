import { CATALOG } from "@/lib/content/generated/catalog";
import { ROADMAP } from "@/lib/content/roadmap";
import { courseStatus, nodeState, type CourseProgress } from "@/lib/progress";

/** The best course after this one: one that builds on it and is open, or else the first open course on the roadmap. */
export function nextCourse(slug: string, courses: Record<string, CourseProgress>, marked: string[]) {
    const status = (course: string) => courseStatus(CATALOG.find((c) => c.slug === course)!, courses[course]);
    const here = ROADMAP.find((n) => n.course === slug);
    const open = ROADMAP.filter((n) => n.course && n.course !== slug && ["available", "in-progress"].includes(nodeState(n, marked, status, ROADMAP)));
    const next = open.find((n) => here && n.requires.includes(here.id)) ?? open[0];
    return CATALOG.find((c) => c.slug === next?.course);
}
