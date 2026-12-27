/* What the array widgets compute, with NumPy's own rules and error messages. Tested in widgets.test.ts. */

/** The positions that `text` picks from an axis. An index removes the axis, a slice keeps it. */
export type Picked = { picks: number[]; keeps: boolean } | { error: string };

const NUMBER = String.raw`[+-]?\s*(?:0+|[1-9]\d*)`;
const INDEX = new RegExp(`^${NUMBER}$`);
const SLICE = new RegExp(`^(${NUMBER})?\\s*:\\s*(${NUMBER})?\\s*(?::\\s*(${NUMBER})?)?$`);
const toNumber = (text: string | undefined) => (text === undefined ? undefined : Number(text.replace(/\s/g, "")));

export function pick(text: string, size: number, axis: number): Picked {
    const source = text.trim();
    if (INDEX.test(source)) {
        const index = toNumber(source)!;
        if (index >= size || index < -size) return { error: `IndexError: index ${index} is out of bounds for axis ${axis} with size ${size}` };
        /* Adding 0 turns -0 into 0. */
        return { picks: [(index < 0 ? index + size : index) + 0], keeps: false };
    }
    const match = source.match(SLICE);
    if (!match) return { error: source ? `Type a number or a slice for axis ${axis}, such as 1 or 0:2.` : `Axis ${axis} is empty. Type : to take all of it.` };
    const [start, stop, step = 1] = match.slice(1).map(toNumber);
    if (step === 0) return { error: "ValueError: slice step cannot be zero" };
    /* A slice never fails: a start or stop outside the axis is moved to its end. */
    const [low, high] = step > 0 ? [0, size] : [-1, size - 1];
    const clip = (at: number | undefined, otherwise: number) => (at === undefined ? otherwise : Math.min(high, Math.max(low, at < 0 ? at + size : at)));
    const [from, to] = step > 0 ? [clip(start, low), clip(stop, high)] : [clip(start, high), clip(stop, low)];
    const picks: number[] = [];
    for (let i = from; step > 0 ? i < to : i > to; i += step) picks.push(i);
    return { picks, keeps: true };
}

export const REDUCTIONS = {
    sum: (values: number[]) => values.reduce((a, b) => a + b, 0),
    mean: (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length,
    max: (values: number[]) => Math.max(...values),
};

/** One entry for each number in the result: the cells it is made from, as [row, column], and its value. `axis` null means all cells. */
export function reduceAxis(rows: number[][], axis: 0 | 1 | null, name: keyof typeof REDUCTIONS) {
    const all = rows.flatMap((row, r) => row.map((_, c) => [r, c] as const));
    const groups = axis === null ? [all] : axis === 0 ? rows[0].map((_, c) => all.filter((cell) => cell[1] === c)) : rows.map((_, r) => all.filter((cell) => cell[0] === r));
    return groups.map((cells) => ({ cells, value: REDUCTIONS[name](cells.map(([r, c]) => rows[r][c])) }));
}

/** As NumPy writes it: (3,) has a comma, so that it is a tuple. */
export const writeShape = (shape: number[]) => (shape.length === 1 ? `(${shape[0]},)` : `(${shape.join(", ")})`);
