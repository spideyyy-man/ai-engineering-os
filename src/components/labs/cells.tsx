import { cn } from "@/lib/utils";

/** The colour of a value from -1 (cold) through 0 to 1 (warm), as in ArrayView. */
export const tint = (t: number) =>
    `color-mix(in oklab, hsl(var(${t < 0 ? "--cell-low" : "--cell-high"})) ${Math.round(Math.min(1, Math.abs(t)) * 85)}%, hsl(var(--cell-zero)))`;

const PITCH = 1.18;

/** A grid of cells inside a Picture. A null leaves a gap. The cells pop in, and lift one after the other when the pointer is on the card. */
export function Grid({ rows, x, y, size = 16, width = size, labels }: { rows: (number | null)[][]; x: number; y: number; size?: number; width?: number; labels?: (string | number)[][] }) {
    return rows.flatMap((row, r) =>
        row.map((t, c) => {
            if (t === null) return null;
            const [left, top] = [x + c * (width + size * (PITCH - 1)), y + r * size * PITCH];
            return (
                <g key={`${r}-${c}`} className="transition-transform duration-300 ease-out group-hover:-translate-y-[2px]" style={{ transitionDelay: `${(r + c) * 25}ms` }}>
                    <g className="animate-pop [transform-box:fill-box] [transform-origin:center]" style={{ "--i": r + c } as React.CSSProperties}>
                        <rect x={left} y={top} width={width} height={size} rx={size / 5} style={{ fill: tint(t) }} />
                        {labels && <text x={left + width / 2} y={top + size * 0.68} textAnchor="middle" fontSize={size * 0.52} className="fill-foreground font-mono">{labels[r][c]}</text>}
                    </g>
                </g>
            );
        })
    );
}

/** A small drawing made of cells. Decoration: the text beside it says the same. */
export function Picture({ children, className, width = 240, height = 120 }: { children: React.ReactNode; className?: string; width?: number; height?: number }) {
    return <svg aria-hidden viewBox={`0 0 ${width} ${height}`} className={cn("block w-full", className)}>{children}</svg>;
}

export interface TrackCell {
    label: string;
    /** Any CSS colour. Without one, the cell is still open. */
    fill?: string;
}

/** One cell for each step of a session, filled as the learner goes. */
export function Track({ cells, at, label }: { cells: TrackCell[]; at: number; label: string }) {
    return (
        <ol aria-label={label} className="flex min-w-0 flex-1 gap-1">
            {cells.map((cell, i) => (
                <li
                    key={i}
                    aria-current={i === at ? "step" : undefined}
                    className={cn("h-5 min-w-0 max-w-10 flex-1 rounded-[var(--radius-xs)] bg-[hsl(var(--cell-zero))]", i === at && "outline-2 outline-offset-1 outline-foreground", cell.fill && "animate-pop")}
                    style={{ background: cell.fill }}
                >
                    <span className="sr-only">{cell.label}</span>
                </li>
            ))}
        </ol>
    );
}
