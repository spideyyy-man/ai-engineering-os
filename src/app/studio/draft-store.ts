import { create } from "zustand";
import { persist } from "zustand/middleware";
import { lessonTemplate } from "@/lib/content/templates";
import { CATALOG } from "@/lib/content/generated/catalog";

export const NEW_LESSON = lessonTemplate("My new lesson");

interface Draft {
    source: string;
    course: string;
    /** The file this lesson follows, "" for the start of the course, or null for the end. */
    after: string | null;
    set: (patch: Partial<Omit<Draft, "set">>) => void;
}

/** One lesson in progress, kept in this browser. */
export const useDraftStore = create<Draft>()(
    persist((set) => ({ source: NEW_LESSON, course: CATALOG[0].slug, after: null, set }), { name: "aios-studio" })
);
