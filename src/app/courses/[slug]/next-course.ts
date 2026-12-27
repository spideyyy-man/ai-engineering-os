import { CATALOG } from "@/lib/content/generated/catalog";
import { courseStatus, type CourseProgress } from "@/lib/progress";
import { STAGES } from "@/lib/stages";

/** A course to suggest after this one: the next in the same subject that is not completed, or else one of the next subjects. */
export function nextCourse(slug: string, courses: Record<string, CourseProgress>) {
    const subjects = Object.values(STAGES);
    const at = subjects.findIndex((s) => s.includes(slug));
    const here = subjects[at];
    const place = here.indexOf(slug);
    const order = [...here.slice(place + 1), ...here.slice(0, place), ...subjects.slice(at + 1).flat(), ...subjects.slice(0, at).flat()];
    return order.map((s) => CATALOG.find((c) => c.slug === s)!).find((c) => courseStatus(c, courses[c.slug]) !== "completed");
}
