import { ROADMAP } from "./content/roadmap.ts";

/** The value for data-stage, which sets the colour of bg-stage, border-stage and text-stage inside (globals.css). */
export const stageId = (stage: string) => stage.toLowerCase().replaceAll(" ", "-");

/** The stage of the roadmap a course belongs to. */
export const stageOfCourse = (slug: string) => ROADMAP.find((n) => n.course === slug)?.stage ?? "Foundations";
