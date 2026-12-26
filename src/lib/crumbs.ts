export interface Crumb {
    label: string;
    href: string;
}

type Titled = { slug: string; title: string };

/** "in-progress" → "In progress" */
const humanise = (segment: string) => segment.charAt(0).toUpperCase() + segment.slice(1).replaceAll("-", " ");

/** Where a page is, from the top. Empty for the home page and for pages that do not exist. */
export function crumbs(pathname: string, pages: Crumb[], catalog: (Titled & { lessons: Titled[] })[]): Crumb[] {
    const segments = pathname.split("/").filter(Boolean);
    if (!pages.some((p) => p.href === `/${segments[0]}`)) return [];
    const course = segments[0] === "courses" ? catalog.find((c) => c.slug === segments[1]) : undefined;
    return segments.map((segment, i) => {
        const href = `/${segments.slice(0, i + 1).join("/")}`;
        const title = i === 1 ? course?.title : i === 2 ? course?.lessons.find((l) => l.slug === segment)?.title : undefined;
        return { href, label: title ?? pages.find((p) => p.href === href)?.label ?? humanise(segment) };
    });
}
