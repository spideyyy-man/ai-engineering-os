import { cn } from "@/lib/utils";

const CUP = ["#####", "#####", ".###.", "..#..", ".###."].flatMap((row, r) => [...row].flatMap((c, x) => (c === "#" ? [[x, r]] : [])));

/** A cup made of cells. It fills from the bottom as the learner gets closer to the goal. */
export function GoalCells({ progress, className }: { progress: number; className?: string }) {
    const filled = Math.floor(progress * CUP.length);
    return (
        <svg aria-hidden data-stage="milestone" viewBox="-0.5 -0.5 6 6" className={cn("block", className)}>
            {CUP.map(([x, y], i) => {
                const on = i >= CUP.length - filled;
                return <rect key={`${i}${on}`} x={x + 0.05} y={y + 0.05} width={0.9} height={0.9} rx={0.2} className={cn("origin-center [transform-box:fill-box]", on ? "animate-pop fill-stage" : "fill-stage/20")} style={{ "--i": CUP.length - i } as React.CSSProperties} />;
            })}
        </svg>
    );
}
