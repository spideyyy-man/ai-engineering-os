import { cn } from "@/lib/utils";

/** The size of one cell with its gap. A board that must shrink sets its own --cell. */
export const CELL = "[--cell:2.75rem]";

/** Cold to warm, as in the output of a run. `t` is -1 to 1. */
export const colour = (t: number) =>
    `color-mix(in oklab, hsl(var(${t < 0 ? "--cell-low" : "--cell-high"})) ${Math.round(Math.abs(t) * 85)}%, hsl(var(--cell-zero)))`;

/** Puts something at a column and row of its board, and moves it there when they change. `order` makes a group leave one after another. */
export const at = (column: number | string, row: number | string, order = 0): React.CSSProperties => ({
    width: "calc(var(--cell) - 3px)",
    height: "calc(var(--cell) - 3px)",
    fontSize: "min(0.875rem, calc(var(--cell) * 0.42))",
    transform: `translate(calc(var(--cell) * (${column})), calc(var(--cell) * (${row})))`,
    transitionDelay: `${order * 25}ms`,
});

export const MOVES = "absolute left-0 top-0 transition-[transform,opacity,width,height,background-color] duration-500 ease-(--ease-default) motion-reduce:[transition-delay:0s]!";

/** One value of an array. */
export function Cell({ children, t, className, style }: { children: React.ReactNode; t: number; className?: string; style?: React.CSSProperties }) {
    return (
        <span className={cn(MOVES, "flex items-center justify-center rounded-[var(--radius-xs)] font-mono tabular-nums text-foreground", className)} style={{ background: colour(t), ...style }}>
            {children}
        </span>
    );
}
