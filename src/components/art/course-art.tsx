import { stageId, stageOfCourse } from "@/lib/stages";
import { cn } from "@/lib/utils";
import styles from "./course-art.module.css";
import { sceneOf } from "./scenes";

const GAP = 1.2;
const tidy = (x: number) => Math.round(x * 100) / 100;

/**
 * The picture of a course: its main idea, drawn with cells in the colour of its subject (see scenes.ts). Decoration, so hidden from screen readers.
 * Inside an element with the class `group` it moves when that is hovered. With the class `art-draw` it draws itself when it appears.
 */
export function CourseArt({ slug, className }: { slug: string; className?: string }) {
    const { cells, lines = [] } = sceneOf(slug);
    return (
        <svg aria-hidden data-stage={stageId(stageOfCourse(slug))} viewBox="0 0 160 90" className={cn("block w-full bg-stage/10", styles.art, className)}>
            {lines.map(({ points, ink, dashed }, i) => (
                <polyline
                    key={i}
                    points={points.map(([x, y]) => `${tidy(x * 10)},${tidy(y * 10)}`).join(" ")}
                    className={cn("fill-none", ink ? "stroke-foreground" : "stroke-stage/50")}
                    strokeWidth={ink ? 1.2 : 0.8}
                    strokeDasharray={dashed ? "2.4 2" : undefined}
                    strokeLinejoin="round"
                />
            ))}
            {cells.map(({ x, y, w, h, paint, i }, n) => (
                <rect
                    key={n}
                    x={tidy(x * 10 + GAP / 2)}
                    y={tidy(y * 10 + GAP / 2)}
                    width={tidy(w * 10 - GAP)}
                    height={tidy(h * 10 - GAP)}
                    rx={1.8}
                    className={cn(styles.cell, paint === "ink" ? "fill-foreground" : paint === "zero" ? "fill-foreground/15" : "fill-stage")}
                    fillOpacity={typeof paint === "number" ? tidy(paint) : undefined}
                    style={{ "--i": tidy(i) } as React.CSSProperties}
                />
            ))}
        </svg>
    );
}
