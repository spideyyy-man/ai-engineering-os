import { CATALOG } from "@/lib/content/generated/catalog";
import { ROADMAP } from "@/lib/content/roadmap";

/** The courses that help to know first. Nothing is locked: they are advice. */
export function prerequisites(slug: string) {
    const requires = ROADMAP.find((n) => n.course === slug)?.requires ?? [];
    /* NumPy has no topic of its own on the roadmap. */
    const slugs = slug === "numpy" ? ["python-for-ai"] : ROADMAP.filter((n) => requires.includes(n.id)).map((n) => n.course);
    return CATALOG.filter((c) => slugs.includes(c.slug));
}
