import { Grid, Picture } from "@/components/labs/cells";

const N = [0, 1, 2, 3];
const table = (value: (r: number, c: number) => number) => N.map((r) => N.map((c) => value(r, c)));

/* A 4 by 4 array for each idea, by its name in experiments.ts. */
const PATTERNS: Record<string, number[][]> = {
    Making: table((r, c) => (r * 4 + c) / 15),
    Slicing: table((r, c) => (r > 0 && r < 3 && c > 0 && c < 3 ? 0.9 : 0)),
    Masks: table((r, c) => ((r * 5 + c * 3) % 4 > 1 ? 0.8 : 0)),
    Axes: table((r) => (r === 3 ? 0.95 : -0.4)),
    Broadcasting: table((r, c) => (r === 0 ? 1 : 0.25) * [-0.9, -0.3, 0.4, 1][c]),
    Random: table((r, c) => Math.sin(r * 12.9 + c * 78.2)),
    Matrices: table((r, c) => (r === c ? 1 : -0.35)),
    Pictures: [[-0.7, -0.7, -0.7, -0.7], [-0.7, 0.9, 0.9, -0.7], [-0.7, 0.9, 0.9, -0.7], [0.3, 0.3, 0.3, 0.3]],
};

export const IdeaPicture = ({ name }: { name: string }) => (
    <Picture width={74} height={74} className="w-9 shrink-0 sm:w-14"><Grid rows={PATTERNS[name]} x={1} y={1} size={15} /></Picture>
);
