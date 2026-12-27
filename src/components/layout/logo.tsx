/* The mask of a language model: each word sees itself and the words before it. It also climbs one step at a time. */
const CELLS = [
    ["--cell-high", "--cell-zero", "--cell-zero"],
    ["--cell-low", "--cell-high", "--cell-zero"],
    ["--cell-low", "--cell-low", "--cell-high"],
];

/** The mark of the product, nine cells. Decoration: the name is always next to it or in a label. */
export function Logo({ className }: { className?: string }) {
    return (
        <svg aria-hidden viewBox="0 0 26 26" className={className}>
            {CELLS.flatMap((row, r) => row.map((cell, c) => <rect key={`${r}-${c}`} x={c * 9} y={r * 9} width={8} height={8} rx={2} style={{ fill: `hsl(var(${cell}))` }} />))}
        </svg>
    );
}
