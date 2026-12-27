/* The simulations of the widgets about training: a small network, backpropagation and fitting a curve. */
import { dot } from "./maths.ts";

/** Random numbers from 0 to 1, the same for the same seed. The generator is mulberry32. */
export function random(seed: number): () => number {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
    };
}

/** Random numbers from the normal distribution. */
export function normal(seed: number): () => number {
    const next = random(seed);
    return () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
}

/* ---------- A network with 2 inputs, some hidden units and 1 output ---------- */

export interface Net {
    /** The two weights into each hidden unit. */
    into: number[][];
    /** The bias of each hidden unit. */
    bias: number[];
    /** The weight from each hidden unit to the output. */
    out: number[];
    outBias: number;
}

export interface Point {
    at: [number, number];
    label: 0 | 1;
}

export function startNet(seed: number, hidden = 3): Net {
    const next = normal(seed);
    return {
        into: Array.from({ length: hidden }, () => [next(), next()]),
        bias: Array.from({ length: hidden }, () => next() * 0.3),
        out: Array.from({ length: hidden }, () => next()),
        outBias: 0,
    };
}

/** What each hidden unit gives, and the probability of label 1. With `bend`, the units use ReLU. */
export function runNet(net: Net, at: readonly number[], bend: boolean) {
    const hidden = net.into.map((w, i) => {
        const sum = w[0] * at[0] + w[1] * at[1] + net.bias[i];
        return bend ? Math.max(0, sum) : sum;
    });
    return { hidden, probability: 1 / (1 + Math.exp(-dot(net.out, hidden) - net.outBias)) };
}

/** The cross-entropy over the points, and how many are on the right side. */
export function netLoss(net: Net, points: Point[], bend: boolean) {
    let [loss, right] = [0, 0];
    for (const { at, label } of points) {
        const p = runNet(net, at, bend).probability;
        loss -= Math.log(Math.max(1e-12, label ? p : 1 - p)) / points.length;
        if (p > 0.5 === (label === 1)) right++;
    }
    return { loss, right };
}

/** One step of gradient descent over all points, with the gradients from backpropagation. */
export function trainNet(net: Net, points: Point[], bend: boolean, rate: number): Net {
    const next: Net = { into: net.into.map((w) => [...w]), bias: [...net.bias], out: [...net.out], outBias: net.outBias };
    for (const { at, label } of points) {
        const { hidden, probability } = runNet(net, at, bend);
        const step = (rate * (probability - label)) / points.length;
        next.outBias -= step;
        hidden.forEach((h, i) => {
            next.out[i] -= step * h;
            if (bend && h === 0) return;
            const back = step * net.out[i];
            next.into[i][0] -= back * at[0];
            next.into[i][1] -= back * at[1];
            next.bias[i] -= back;
        });
    }
    return next;
}

/* ---------- Backpropagation through loss = (w2 * relu(w1 * x) - y)² ---------- */

/** All values of the forward pass and all gradients of the backward pass. */
export function backprop(w1: number, w2: number, x: number, y: number) {
    const sum = w1 * x;
    const h = Math.max(0, sum);
    const guess = w2 * h;
    const error = guess - y;
    const slope = sum > 0 ? 1 : 0;
    const dError = 2 * error;
    const dH = dError * w2;
    const dSum = dH * slope;
    return { sum, h, guess, error, loss: error ** 2, slope, dError, dGuess: dError, dW2: dError * h, dH, dSum, dW1: dSum * x };
}

/* ---------- Fitting a polynomial ---------- */

/** Legendre polynomials up to `degree` at x. They span the same curves as 1, x, x², … and are far easier to fit exactly. */
function basis(x: number, degree: number): number[] {
    const values = [1, x];
    for (let n = 1; n < degree; n++) values.push(((2 * n + 1) * x * values[n] - n * values[n - 1]) / (n + 1));
    return values.slice(0, degree + 1);
}

/** Solves A · c = b by elimination, always with the largest pivot. */
function solve(a: number[][], b: number[]): number[] {
    const rows = a.map((row, i) => [...row, b[i]]);
    const n = rows.length;
    for (let column = 0; column < n; column++) {
        const best = rows.reduce((top, row, i) => (i > column && Math.abs(row[column]) > Math.abs(rows[top][column]) ? i : top), column);
        [rows[column], rows[best]] = [rows[best], rows[column]];
        for (let i = column + 1; i < n; i++) {
            const factor = rows[i][column] / rows[column][column];
            for (let j = column; j <= n; j++) rows[i][j] -= factor * rows[column][j];
        }
    }
    const c = new Array<number>(n).fill(0);
    for (let i = n - 1; i >= 0; i--) c[i] = (rows[i][n] - dot(rows[i].slice(i + 1, n), c.slice(i + 1))) / rows[i][i];
    return c;
}

export type Sample = [x: number, y: number];

/** The polynomial of this degree with the smallest squared error on the samples. x runs from -1 to 1. */
export function fitPolynomial(samples: Sample[], degree: number): (x: number) => number {
    const rows = samples.map(([x]) => basis(x, degree));
    const size = degree + 1;
    const a = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => rows.reduce((sum, row) => sum + row[i] * row[j], 0)));
    const b = Array.from({ length: size }, (_, i) => rows.reduce((sum, row, s) => sum + row[i] * samples[s][1], 0));
    const c = solve(a, b);
    return (x) => dot(c, basis(x, degree));
}

/** The typical distance between the curve and the samples: the root of the mean squared error. */
export const typicalError = (curve: (x: number) => number, samples: Sample[]) => Math.sqrt(samples.reduce((sum, [x, y]) => sum + (curve(x) - y) ** 2, 0) / samples.length);

/** Samples of one hill and one valley, with noise. */
export function noisySamples(count: number, seed: number): Sample[] {
    const [place, noise] = [random(seed), normal(seed + 1)];
    return Array.from({ length: count }, (_, i) => {
        const x = -1 + (2 * (i + 0.15 + 0.7 * place())) / count;
        return [x, Math.sin(3.4 * x) + 0.25 * noise()];
    });
}
