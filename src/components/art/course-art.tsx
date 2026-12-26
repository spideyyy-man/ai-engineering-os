import { stageId, stageOfCourse } from "@/lib/stages";
import { cn } from "@/lib/utils";

/** The picture of a course: a pattern of cells in the colour of its stage. Decoration, so hidden from screen readers. */
export function CourseArt({ slug, className }: { slug: string; className?: string }) {
    const seed = [...slug].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
    return (
        <svg aria-hidden data-stage={stageId(stageOfCourse(slug))} viewBox="0 0 160 90" className={cn("block w-full bg-stage/10", className)}>
            {Array.from({ length: 40 }, (_, i) => (
                <rect key={i} x={20 + (i % 8) * 15} y={8 + Math.floor(i / 8) * 15} width={13} height={13} rx={2.5} className="fill-stage" opacity={0.15 + 0.85 * (((seed ^ (i * 2654435761)) >>> 8) % 97) / 96} />
            ))}
        </svg>
    );
}
