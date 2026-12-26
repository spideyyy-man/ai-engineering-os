/*
 * A small neural network, trained for real in the browser: full fine-tuning against LoRA.
 * Everything is a pure function of its inputs and a seed, so a run can be repeated exactly.
 */

export type Task = "circle" | "moved" | "corners";

export interface Point {
    x: number;
    y: number;
    label: 0 | 1;
}

/** Small seeded random number generator (mulberry32): numbers from 0 up to 1. */
export function seededRandom(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Normally distributed number (Box–Muller). */
const normal = (random: () => number) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

/* ---------- Data ---------- */

/** Which class each task gives to a point, or null in the gap between the classes. */
const RULES: Record<Task, (x: number, y: number) => 0 | 1 | null> = {
    circle: (x, y) => ring(x + 0.5, y),
    moved: (x, y) => ring(x - 0.5, y),
    corners: (x, y) => (Math.abs(x) < 0.05 || Math.abs(y) < 0.05 ? null : x * y > 0 ? 1 : 0),
};

function ring(dx: number, dy: number) {
    const distance = Math.hypot(dx, dy);
    if (Math.abs(dx) > 0.5) return null;
    if (distance < 0.27) return 1;
    return distance > 0.36 ? 0 : null;
}

/** Points in the square from -1 to 1, half of them in each class. */
export function samplePoints(task: Task, count: number, seed: number): Point[] {
    const random = seededRandom(seed);
    const points: Point[] = [];
    while (points.length < count) {
        const x = random() * 2 - 1;
        const y = random() * 2 - 1;
        const label = RULES[task](x, y);
        if (label === points.length % 2) points.push({ x, y, label: label as 0 | 1 });
    }
    return points;
}

/* ---------- Network ---------- */

export interface Layer {
    inputs: number;
    outputs: number;
    /** Row by row: weights[output * inputs + input]. */
    weights: Float64Array;
    bias: Float64Array;
}

/** LoRA: the layer uses `weights + up × down`, and only `up` and `down` are trained. */
export interface Adapter {
    rank: number;
    down: Float64Array;
    up: Float64Array;
}

export interface Network {
    layers: Layer[];
    /** One entry per layer. Null where the layer has no adapter. */
    adapters: (Adapter | null)[];
}

export const WIDTH = 24;
const SIZES = [2, WIDTH, WIDTH, WIDTH, 1];
/** Slope of the activation for negative values. */
const LEAK = 0.1;

export function createNetwork(seed: number, sizes = SIZES): Network {
    const random = seededRandom(seed);
    const layers = sizes.slice(1).map((outputs, i) => {
        const inputs = sizes[i];
        const scale = (i === 0 ? 2 : 1) / Math.sqrt(inputs);
        return { inputs, outputs, weights: Float64Array.from({ length: outputs * inputs }, () => normal(random) * scale), bias: new Float64Array(outputs) };
    });
    return { layers, adapters: layers.map(() => null) };
}

export const copyNetwork = (net: Network): Network => ({
    layers: net.layers.map((l) => ({ ...l, weights: l.weights.slice(), bias: l.bias.slice() })),
    adapters: net.adapters.map((a) => a && { ...a, down: a.down.slice(), up: a.up.slice() }),
});

/** Adds a LoRA adapter to each square hidden layer. `up` starts at zero, so nothing changes until training. */
export function addLora(base: Network, rank: number, seed: number): Network {
    const random = seededRandom(seed);
    const net = copyNetwork(base);
    net.adapters = net.layers.map(({ inputs, outputs }) =>
        inputs !== outputs
            ? null
            : { rank, down: Float64Array.from({ length: rank * inputs }, () => normal(random) / Math.sqrt(inputs)), up: new Float64Array(outputs * rank) }
    );
    return net;
}

export const isLora = (net: Network) => net.adapters.some(Boolean);

export const withoutAdapters = (net: Network): Network => ({ ...net, adapters: net.adapters.map(() => null) });

/** The arrays that training changes: the adapters if there are any, otherwise every weight and bias. */
export const trainable = (net: Network): Float64Array[] =>
    isLora(net)
        ? net.adapters.flatMap((a) => (a ? [a.down, a.up] : []))
        : net.layers.flatMap((l) => [l.weights, l.bias]);

export const countParameters = (arrays: Float64Array[]) => arrays.reduce((sum, a) => sum + a.length, 0);

/** The weights each layer really uses, with its adapter added. */
function effectiveWeights(net: Network): Float64Array[] {
    return net.layers.map(({ inputs, outputs, weights }, l) => {
        const adapter = net.adapters[l];
        if (!adapter) return weights;
        const sum = weights.slice();
        for (let o = 0; o < outputs; o++)
            for (let r = 0; r < adapter.rank; r++) {
                const up = adapter.up[o * adapter.rank + r];
                for (let i = 0; i < inputs; i++) sum[o * inputs + i] += up * adapter.down[r * inputs + i];
            }
        return sum;
    });
}

/** Output of every layer for one point. The last one is the score before the sigmoid. */
function activations(net: Network, weights: Float64Array[], x: number, y: number) {
    const outputs = [Float64Array.of(x, y)];
    net.layers.forEach((layer, l) => {
        const input = outputs[l];
        const last = l === net.layers.length - 1;
        const out = new Float64Array(layer.outputs);
        for (let o = 0; o < layer.outputs; o++) {
            let sum = layer.bias[o];
            for (let i = 0; i < layer.inputs; i++) sum += weights[l][o * layer.inputs + i] * input[i];
            out[o] = last || sum > 0 ? sum : LEAK * sum; // leaky ReLU
        }
        outputs.push(out);
    });
    return outputs;
}

const sigmoid = (score: number) => 1 / (1 + Math.exp(-score));

/** Binary cross-entropy from the raw score, in a form that cannot overflow. */
const pointLoss = (score: number, label: number) => Math.max(score, 0) - score * label + Math.log1p(Math.exp(-Math.abs(score)));

/** Average loss and share of correct answers. */
export function evaluate(net: Network, points: Point[]) {
    const weights = effectiveWeights(net);
    let loss = 0;
    let correct = 0;
    for (const { x, y, label } of points) {
        const score = activations(net, weights, x, y).at(-1)![0];
        loss += pointLoss(score, label);
        if (score > 0 === (label === 1)) correct++;
    }
    return { loss: loss / points.length, accuracy: correct / points.length };
}

/** Probability of class 1 at the centre of each cell of a grid over the square, top row first. */
export function probabilityGrid(net: Network, size: number): Float64Array {
    const weights = effectiveWeights(net);
    const at = (i: number) => ((i + 0.5) / size) * 2 - 1;
    return Float64Array.from({ length: size * size }, (_, i) => sigmoid(activations(net, weights, at(i % size), -at(Math.floor(i / size))).at(-1)![0]));
}

/** Backpropagation. Returns one gradient array for each array in `trainable(net)`, in the same order. */
export function gradients(net: Network, batch: Point[]): Float64Array[] {
    const weights = effectiveWeights(net);
    const dWeights = net.layers.map((l) => new Float64Array(l.weights.length));
    const dBias = net.layers.map((l) => new Float64Array(l.outputs));

    for (const { x, y, label } of batch) {
        const outputs = activations(net, weights, x, y);
        let delta = Float64Array.of((sigmoid(outputs.at(-1)![0]) - label) / batch.length);
        for (let l = net.layers.length - 1; l >= 0; l--) {
            const { inputs } = net.layers[l];
            const input = outputs[l];
            const before = new Float64Array(inputs);
            for (let o = 0; o < delta.length; o++) {
                dBias[l][o] += delta[o];
                for (let i = 0; i < inputs; i++) {
                    dWeights[l][o * inputs + i] += delta[o] * input[i];
                    before[i] += delta[o] * weights[l][o * inputs + i];
                }
            }
            for (let i = 0; i < inputs; i++) if (input[i] <= 0) before[i] *= LEAK;
            delta = before;
        }
    }

    if (!isLora(net)) return net.layers.flatMap((_, l) => [dWeights[l], dBias[l]]);

    /* Chain rule through weights + up × down. */
    return net.adapters.flatMap((adapter, l) => {
        if (!adapter) return [];
        const { inputs, outputs } = net.layers[l];
        const { rank, down, up } = adapter;
        const dDown = new Float64Array(down.length);
        const dUp = new Float64Array(up.length);
        for (let o = 0; o < outputs; o++)
            for (let r = 0; r < rank; r++)
                for (let i = 0; i < inputs; i++) {
                    const d = dWeights[l][o * inputs + i];
                    dDown[r * inputs + i] += up[o * rank + r] * d;
                    dUp[o * rank + r] += d * down[r * inputs + i];
                }
        return [dDown, dUp];
    });
}

/* ---------- Training ---------- */

export interface Trainer {
    net: Network;
    step: number;
    /** The learning rate rises to `rate` over the first tenth of `steps`, then falls in a straight line to 0. */
    rate: number;
    steps: number;
    random: () => number;
    mean: Float64Array[];
    variance: Float64Array[];
}

const BATCH = 32;

export function createTrainer(net: Network, rate: number, steps: number, seed: number): Trainer {
    const zeros = () => trainable(net).map((a) => new Float64Array(a.length));
    return { net, step: 0, rate, steps, random: seededRandom(seed), mean: zeros(), variance: zeros() };
}

/** One Adam step on a random batch. `replay` is the share of the batch taken from `old` instead of `points`. */
export function trainStep(trainer: Trainer, points: Point[], old: Point[] = [], replay = 0) {
    const { random, mean, variance } = trainer;
    const oldCount = Math.round(BATCH * replay);
    const batch = Array.from({ length: BATCH }, (_, i) => {
        const from = i < oldCount ? old : points;
        return from[Math.floor(random() * from.length)];
    });
    const grads = gradients(trainer.net, batch);
    const done = trainer.step / trainer.steps;
    const rate = trainer.rate * Math.min((done + 1 / trainer.steps) / 0.1, (1 - done) / 0.9);
    /* A gradient longer than 1 is shortened to 1. Without this and the slow start, some seeds never recover from the first steps. */
    const shorten = 1 / Math.max(1, Math.hypot(...grads.map((g) => Math.hypot(...g))));
    const t = ++trainer.step;
    trainable(trainer.net).forEach((values, p) => {
        for (let i = 0; i < values.length; i++) {
            const g = grads[p][i] * shorten;
            mean[p][i] = 0.9 * mean[p][i] + 0.1 * g;
            variance[p][i] = 0.999 * variance[p][i] + 0.001 * g * g;
            values[i] -= (rate * (mean[p][i] / (1 - 0.9 ** t))) / (Math.sqrt(variance[p][i] / (1 - 0.999 ** t)) + 1e-8);
        }
    });
}

/* ---------- A whole run ---------- */

export interface Settings {
    task: Exclude<Task, "circle">;
    rank: number;
    /** Share of each batch that comes from task A. */
    replay: number;
}

export const BASE_STEPS = 300;
export const TUNE_STEPS = 600;
const TUNE_RATE = 0.01;
const RECORD_EVERY = 10;
const GRID_SIZE = 32;

export interface Score {
    loss: number;
    accuracy: number;
}

export interface Scores {
    a: Score;
    b: Score;
}

export interface Session {
    seed: number;
    phase: "base" | "ready" | "tuning" | "done";
    replay: number;
    trainA: Point[];
    testA: Point[];
    trainB: Point[];
    testB: Point[];
    base: Trainer;
    full: Trainer | null;
    lora: Trainer | null;
    history: { step: number; full: Scores; lora: Scores }[];
}

export function createSession(seed: number): Session {
    return {
        seed,
        phase: "base",
        replay: 0,
        trainA: samplePoints("circle", 300, seed * 10 + 1),
        testA: samplePoints("circle", 200, seed * 10 + 2),
        trainB: [],
        testB: [],
        base: createTrainer(createNetwork(seed), 0.005, BASE_STEPS, seed),
        full: null,
        lora: null,
        history: [],
    };
}

const scores = (session: Session, net: Network): Scores => ({ a: evaluate(net, session.testA), b: evaluate(net, session.testB) });

function record(session: Session) {
    session.history.push({ step: session.full!.step, full: scores(session, session.full!.net), lora: scores(session, session.lora!.net) });
}

/** Sets both copies of the trained base model going on task B: same data, same batches, same learning rate. */
export function startTuning(session: Session, { task, rank, replay }: Settings) {
    const { seed, base } = session;
    session.phase = "tuning";
    session.replay = replay;
    session.trainB = samplePoints(task, 300, seed * 10 + 3);
    session.testB = samplePoints(task, 200, seed * 10 + 4);
    session.full = createTrainer(copyNetwork(base.net), TUNE_RATE, TUNE_STEPS, seed + 9);
    session.lora = createTrainer(addLora(base.net, rank, seed + 7), TUNE_RATE, TUNE_STEPS, seed + 9);
    session.history = [];
    record(session);
}

/** Trains for up to `steps` more steps. The result does not depend on how the steps are split between calls. */
export function advance(session: Session, steps: number) {
    for (let i = 0; i < steps; i++) {
        if (session.phase === "base") {
            trainStep(session.base, session.trainA);
            if (session.base.step === BASE_STEPS) session.phase = "ready";
        } else if (session.phase === "tuning") {
            trainStep(session.full!, session.trainB, session.trainA, session.replay);
            trainStep(session.lora!, session.trainB, session.trainA, session.replay);
            if (session.full!.step % RECORD_EVERY === 0) record(session);
            if (session.full!.step === TUNE_STEPS) session.phase = "done";
        }
    }
}

/** What the page shows: plain values that later training does not change. */
export function snapshot(session: Session, task: Settings["task"]) {
    const { base, full, lora } = session;
    const testB = session.testB.length ? session.testB : samplePoints(task, 200, session.seed * 10 + 4);
    return {
        phase: session.phase,
        step: full?.step ?? base.step,
        testA: session.testA,
        testB,
        base: { grid: probabilityGrid(base.net, GRID_SIZE), a: evaluate(base.net, session.testA), b: evaluate(base.net, testB) },
        full: full && { grid: probabilityGrid(full.net, GRID_SIZE) },
        lora: lora && { grid: probabilityGrid(lora.net, GRID_SIZE) },
        history: [...session.history],
    };
}

export type View = ReturnType<typeof snapshot>;
