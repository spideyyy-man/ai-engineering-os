/*
 * What the picture of each course shows. Every picture is on the same board of 16 by 9 cells.
 * A scene paints cells on it, with a few lines where things are connected.
 */

/** A number is the colour of the subject, from 0 (faint) to 1 (full). */
type Paint = number | "zero" | "ink";

export interface Cell {
    x: number;
    y: number;
    w: number;
    h: number;
    paint: Paint;
    /** The place in the wave that runs through the picture on hover. */
    i: number;
}

interface Line {
    /** Corners, in cells. */
    points: [x: number, y: number][];
    ink?: boolean;
    dashed?: boolean;
}

export interface Scene {
    cells: Cell[];
    lines?: Line[];
}

/** The same "random" number from 0 to 1 for the same cell, so that the server and the browser agree. */
const noise = (c: number, r: number) => {
    const n = Math.imul(Math.imul(c + 1, 374761393) ^ Math.imul(r + 1, 668265263), 1274126177) >>> 0;
    return ((n ^ (n >>> 15)) >>> 3) % 1000 / 1000;
};

const box = (x: number, y: number, w: number, h: number, paint: Paint, i = x + y): Cell => ({ x, y, w, h, paint, i });

/** A block of cells with its first cell at x, y. */
const grid = (x: number, y: number, columns: number, rows: number, paint: (c: number, r: number) => Paint | null, order = (c: number, r: number) => x + y + c + r) =>
    Array.from({ length: columns * rows }, (_, n) => [n % columns, Math.floor(n / columns)] as const).flatMap(([c, r]) => {
        const p = paint(c, r);
        return p === null ? [] : [box(x + c, y + r, 1, 1, p, order(c, r))];
    });

const KEY: Record<string, Paint> = { "#": 1, "+": 0.62, "-": 0.3, o: "zero", "@": "ink" };

/** Cells drawn as text. */
const drawn = (x: number, y: number, rows: string[]) => grid(x, y, Math.max(...rows.map((r) => r.length)), rows.length, (c, r) => KEY[rows[r][c]] ?? null);

const middle = (cell: Cell): [number, number] => [cell.x + cell.w / 2, cell.y + cell.h / 2];

/** Code on the left makes the array on the right. */
function pythonForAi(): Scene {
    const code = [[0, 0, 1.8, "ink"], [2, 0, 3.8, 0.55], [1, 1, 4.8, "zero"], [1, 2, 2.2, 1], [3.4, 2, 2.4, "zero"], [2, 3, 3.4, 0.55], [1, 4, 1.8, "ink"], [3, 4, 2, 0.55]] as const;
    return { cells: [...code.map(([x, line, w, paint]) => box(1 + x, 2 + line, w, 1, paint, x + line)), ...grid(9, 2, 6, 5, (c, r) => (r * 6 + c + 3) / 32)] };
}

/** An array with three axes, and one row picked out of it. */
function numpy(): Scene {
    const layer = (d: number) => grid(6.5 - 2 * d, 0.5 + 2 * d, 7, 4, (c, r) => (d < 2 ? (r < 2 || c > 4 ? 0.25 + 0.15 * d : null) : r === 1 ? "ink" : 0.4 + (0.6 * (r * 7 + c)) / 27));
    return { cells: [0, 1, 2].flatMap(layer) };
}

/** Matrix multiplication: one row and one column make one number. */
function mathsForAi(): Scene {
    return {
        cells: [
            ...grid(8.25, 0.25, 4, 4, (c) => (c === 2 ? 1 : 0.25)),
            ...grid(3.75, 4.75, 4, 4, (_, r) => (r === 1 ? 1 : 0.25)),
            ...grid(8.25, 4.75, 4, 4, (c, r) => (c === 2 && r === 1 ? "ink" : "zero")),
        ],
    };
}

/** Gradient descent: steps down a valley, smaller near the bottom. */
function machineLearning(): Scene {
    const ground = [1, 1, 2, 3, 4, 5, 6, 7, 7, 8, 8, 8, 7, 6, 4, 2];
    const steps = [1, 4, 6, 8, 9, 10];
    return {
        cells: [
            ...grid(0, 0, 16, 9, (c, r) => (r === ground[c] ? 1 : r > ground[c] ? 0.25 : null), (c) => c),
            ...steps.map((c, i) => box(c, ground[c] - 1, 1, 1, "ink", c + i)),
        ],
    };
}

/** Layers of neurons and the weights between them. */
function neuralNetworks(): Scene {
    const layers = [4, 5, 5, 2].map((n, l) => Array.from({ length: n }, (_, k) => box(1.4 + l * 3.93, 4.5 + (k - n / 2) * 1.7 + 0.15, 1.4, 1.4, l === 3 && k === 0 ? "ink" : 0.35 + 0.65 * noise(l + 2, k + 5), l * 6 + k)));
    return {
        cells: layers.flat(),
        lines: layers.slice(1).flatMap((layer, l) => layers[l].flatMap((a) => layer.map((b) => ({ points: [middle(a), middle(b)] })))),
    };
}

/** An expression as a graph. The gradients flow back along the dark lines. */
function autograd(): Scene {
    const [a, b, times, c, plus, out] = ([[1, 0.9, 0.45], [1, 4, 0.45], [5.4, 2.45, 1], [5.4, 5.9, 0.45], [9.4, 3.9, 1], [13, 3.9, "ink"]] as const).map(([x, y, paint]) => box(x, y, 2.2, 2.2, paint, x * 1.4));
    return {
        cells: [a, b, times, c, plus, out],
        lines: [
            ...[[a, times], [b, times], [times, plus], [c, plus], [plus, out]].map(([from, to]) => ({ points: [middle(from), middle(to)] })),
            { points: [[14.1, 6.3], [14.1, 7.7], [10.5, 7.7], [10.5, 6.3]], ink: true, dashed: true },
            { points: [[10.5, 3.7], [10.5, 1.3], [6.5, 1.3], [6.5, 2.2]], ink: true, dashed: true },
        ],
    };
}

/** The attention matrix. The causal mask hides every later token. */
function transformers(): Scene {
    return {
        cells: [
            ...grid(4.6, 0.2, 7, 1, () => "ink"),
            ...grid(3.3, 1.5, 1, 7, () => "ink"),
            ...grid(4.6, 1.5, 7, 7, (c, r) => (c > r ? "zero" : c === r ? 1 : 0.18 + 0.75 * noise(c + 3, r))),
        ],
    };
}

/** Raw text, then example conversations, then rewards. */
function llmTraining(): Scene {
    return {
        cells: [
            ...grid(0.7, 1, 5, 7, (c, r) => 0.12 + 0.5 * noise(c, r)),
            ...[0, 1, 2, 3].map((r) => box(r % 2 ? 7.6 : 6.5, 1 + r * 1.86, 2.4, 1.42, r % 2 ? 0.8 : "zero", 8 + r * 2)),
            ...[1, 3, 4, 7].flatMap((h, c) => grid(11.1 + c * 1.1, 8 - h, 1, h, (_, r) => (c === 3 && r === 0 ? "ink" : 1), (_, r) => 14 + c + h - r)),
        ],
    };
}

/** Structured output: keys and values between two braces. */
function prompting(): Scene {
    const brace = [".@@", ".@.", ".@.", "@..", ".@.", ".@.", ".@@"];
    const pairs = [[2.4, 4.6], [3.4, 2.4], [1.6, 5.2]];
    return {
        cells: [
            ...drawn(0.6, 1, brace),
            ...drawn(12.4, 1, brace.map((row) => [...row].reverse().join(""))),
            ...pairs.flatMap(([key, value], r) => [box(4.2, 2 + r * 2, key, 1, 0.35, 5 + r * 2), box(4.4 + key, 2 + r * 2, value, 1, 1, 7 + r * 2)]),
        ],
    };
}

/** Three documents of many, on their way into the prompt. */
function rag(): Scene {
    const found = [2, 9, 16];
    const documents = Array.from({ length: 20 }, (_, n) => box(0.8 + (n % 5) * 1.65, 0.7 + Math.floor(n / 5) * 1.95, 1.45, 1.75, found.includes(n) ? 1 : "zero", (n % 5) + Math.floor(n / 5)));
    const context = found.map((_, i) => box(11.6, 2.25 + i * 1.5, 3.6, 1.35, 1, 12 + i));
    return {
        cells: [...documents, box(11.6, 0.7, 3.6, 1.35, "ink", 11), ...context, box(11.6, 6.95, 3.6, 1.35, 0.35, 16)],
        lines: found.map((n, i) => ({ points: [middle(documents[n]), middle(context[i])] })),
    };
}

/** A picture cut into patches, then a chain of thoughts, then the answer. */
function reasoningAndVision(): Scene {
    const picture = ["oo##oo", "o####o", "oo##oo", "ooooo+", "+oo+++", "++++++"];
    const steps = [[8.6, 1.4], [10.4, 2.9], [8.9, 4.7], [10.7, 6.3], [12.9, 3.7]].map(([x, y], i) => box(x, y, i === 4 ? 2.2 : 1.3, i === 4 ? 2.2 : 1.3, i === 4 ? "ink" : 0.4 + 0.2 * i, 9 + i * 3));
    return {
        cells: [...drawn(0.7, 1.25, picture).map((c) => ({ ...c, x: c.x + (c.x > 3.5 ? 0.5 : 0), y: c.y + (c.y > 4 ? 0.5 : 0) })), ...steps],
        lines: steps.slice(1).map((step, i) => ({ points: [middle(steps[i]), middle(step)] })),
    };
}

/** Noise on the left turns into a sun over hills on the right. */
function imageGeneration(): Scene {
    const picture = (c: number, r: number) => {
        if ((c - 10.5) ** 2 + (r - 2.5) ** 2 < 4.4) return 1;
        const hill = 6.2 - 1.4 * Math.sin(c / 2 - 0.4);
        return r > hill + 1 ? 0.8 : r > hill ? 0.5 : 0.06;
    };
    return {
        cells: grid(0, 0, 16, 9, (c, r) => {
            const clear = Math.min(1, Math.max(0, (c - 1) / 7));
            return 0.06 + 0.94 * (clear * picture(c, r) + (1 - clear) * noise(c, r));
        }, (c) => c),
    };
}

/** LoRA: the large matrix is frozen, and two thin ones learn. */
function fineTuning(): Scene {
    const learned = (c: number, r: number) => 0.55 + 0.45 * noise(c, r);
    return { cells: [...grid(0.8, 1, 7, 7, () => "zero"), ...grid(8.5, 1, 2, 7, learned), ...grid(11.2, 1, 4, 2, learned)] };
}

/** Around and around: think, act, look, until the goal. */
function agents(): Scene {
    const path = [
        ...Array.from({ length: 9 }, (_, c) => [c, 0]),
        ...Array.from({ length: 5 }, (_, r) => [8, r + 1]),
        ...Array.from({ length: 9 }, (_, c) => [8 - c, 6]),
        ...Array.from({ length: 4 }, (_, r) => [0, 5 - r]),
    ];
    return { cells: [...path.map(([c, r], i) => box(3.5 + c, 1 + r, 1, 1, i === path.length - 1 ? "ink" : 0.12 + (0.88 * i) / path.length, i)), box(6.5, 3, 3, 3, 1, 10)] };
}

/** Servers plug into what the model can see, which has a limit. */
function contextAndMcp(): Scene {
    const servers = [0, 1, 2, 3].map((i) => box(1, 0.6 + i * 2.05, 1.7, 1.7, i === 3 ? "zero" : 0.55, i));
    const edges = [[7, 0.4, 0.8, 8.2], [7.8, 0.4, 1, 0.8], [7.8, 7.8, 1, 0.8], [14.4, 0.4, 0.8, 8.2], [13.4, 0.4, 1, 0.8], [13.4, 7.8, 1, 0.8]];
    const seen = [[2.6, 0.45], [5.4, 1], [3.8, 0.45], [5.4, "zero"], [4.4, 1]] as const;
    return {
        cells: [...servers, ...edges.map(([x, y, w, h]) => box(x, y, w, h, "ink", x)), ...seen.map(([w, paint], r) => box(8.4, 1.6 + r * 1.2, w, 1, paint, 9 + r))],
        lines: servers.slice(0, 3).map((s, i) => ({ points: [middle(s), [4.9, s.y + 0.85], [4.9, 3 + i * 1.5], [7.4, 3 + i * 1.5]] })),
    };
}

/** Requests over time. One is far over the limit. */
function llmProduction(): Scene {
    const heights = [2, 3, 2, 3, 4, 3, 2, 3, 8, 4, 3, 2, 3, 2];
    return {
        cells: heights.flatMap((h, c) => grid(1 + c, 8.5 - h, 1, h, (_, r) => (h - r > 5 ? "ink" : h === 8 ? 1 : 0.3 + 0.14 * (h - r)), (_, r) => c + (h - r) / 2)),
        lines: [{ points: [[0.6, 3.5], [15.4, 3.5]], ink: true, dashed: true }],
    };
}

/** Containers, on their way out. */
function shipping(): Scene {
    const containers = [[6, 1.7], [4, 2.7], [6, 2.7], [2, 3.7], [4, 3.7], [6, 3.7], [8, 3.7], [2, 4.7], [4, 4.7], [6, 4.7], [8, 4.7]];
    return {
        cells: [
            ...containers.map(([x, y], i) => box(x, y, 2, 1, [1, 0.45, 0.75][i % 3], x + 4)),
            ...drawn(11, 1.7, ["@@", "@o", "@@", "@@"]),
            box(1, 5.7, 13.4, 1, "ink", 2),
            box(2, 6.7, 11.4, 1, "ink", 3),
            ...grid(0, 7.9, 16, 1, (c) => (c % 3 === 2 ? null : 0.4), (c) => c),
        ],
    };
}

/** Test results. A few cases fail. */
function evals(): Scene {
    const tick = ["..............", "...........##.", "..........##..", "..##.....##...", "...##...##....", "....##.##.....", ".....###......"];
    const failed = [[1, 1], [12, 5], [7, 0]];
    return { cells: grid(1, 1, 14, 7, (c, r) => (tick[r][c] === "#" ? 1 : failed.some(([x, y]) => x === c && y === r) ? "ink" : "zero")) };
}

/** The same weights in 16, 8 and 4 bits: less memory, and fewer different values. */
function runningModels(): Scene {
    const weights = (x: number, columns: number, levels: number) => grid(x, 0.5, columns, 8, (c, r) => 0.12 + 0.88 * (Math.round((0.5 + 0.5 * Math.sin((c * 6) / columns + r * 0.9)) * levels) / levels));
    return { cells: [...weights(0.6, 8, 20), ...weights(9.4, 4, 3), ...weights(14.2, 1, 1)] };
}

/** An agent with a screen and a pointer. */
function agentsAtWork(): Scene {
    return {
        cells: [
            box(1, 0.5, 14, 1, 1, 0),
            ...grid(1, 1.7, 3, 7, (_, r) => (r === 2 ? 0.7 : "zero")),
            ...grid(4.2, 1.7, 9, 7, (c, r) => (r === 1 && c > 0 && c < 5 ? 0.7 : 0.16)).map((c) => ({ ...c, w: 1.2, x: 4.2 + (c.x - 4.2) * 1.2 })),
            ...drawn(8.4, 2.6, ["@", "@@", "@@@", "@@@@", "@@@", "@.@"]),
        ],
    };
}

/** A shield. What the attacker sends stops there. */
function aiSecurity(): Scene {
    const shield = ["#######", "#++-++#", "#++-++#", "#++-++#", "#++-++#", ".#+-+#.", "..#-#..", "...#..."];
    return { cells: [...drawn(7, 0.5, shield), ...[[1.4, 1.5], [2.8, 3.5], [1.4, 5.5]].flatMap(([x, y], i) => [0, 1, 2].map((n) => box(x + n * 1.1, y, 1, 1, n === 2 ? "ink" : "zero", i + n)))] };
}

/** Two voices that take turns. */
function voiceAi(): Scene {
    const first = [1, 3, 5, 4, 7, 5, 3, 1];
    const second = [1, 3, 2, 5, 3, 1];
    return { cells: [...first, 0, ...second].flatMap((h, c) => grid(0.5 + c, 4.5 - h / 2, 1, h, (_, r) => (c > 8 ? "ink" : 1 - 0.16 * Math.abs(r - (h - 1) / 2)), () => c * 1.6)) };
}

/** Points in space. The search hops from one to a closer one. */
function searchInDepth(): Scene {
    const hops = [[1, 7], [4, 4], [7, 6], [9, 2], [12, 3]];
    const [goalX, goalY] = hops[4];
    return {
        cells: grid(0, 0, 16, 9, (c, r) => {
            const hop = hops.findIndex(([x, y]) => x === c && y === r);
            if (hop >= 0) return hop === 4 ? "ink" : 1;
            const near = Math.max(0, 1 - Math.hypot(c - goalX, r - goalY) / 5);
            return noise(c * 3, r * 7) < 0.25 + near * 0.35 ? 0.2 + 0.5 * near : null;
        }),
        lines: [{ points: hops.map(([x, y]) => [x + 0.5, y + 0.5]), ink: true }],
    };
}

/** A new course without a scene of its own: a pattern made from its name. */
const pattern = (slug: string): Scene => ({ cells: grid(4, 2, 8, 5, (c, r) => 0.15 + 0.85 * noise(c + slug.length, r + slug.charCodeAt(0))) });

const SCENES: Record<string, () => Scene> = {
    "python-for-ai": pythonForAi,
    numpy,
    "maths-for-ai": mathsForAi,
    "machine-learning-basics": machineLearning,
    "neural-networks": neuralNetworks,
    "autograd-from-scratch": autograd,
    transformers,
    "how-llms-are-trained": llmTraining,
    prompting,
    rag,
    "reasoning-and-vision": reasoningAndVision,
    "image-generation": imageGeneration,
    "fine-tuning": fineTuning,
    agents,
    "context-and-mcp": contextAndMcp,
    "llm-production": llmProduction,
    "shipping-ai-services": shipping,
    "evals-in-practice": evals,
    "running-models": runningModels,
    "agents-at-work": agentsAtWork,
    "ai-security": aiSecurity,
    "voice-ai": voiceAi,
    "search-in-depth": searchInDepth,
};

export const sceneOf = (slug: string) => SCENES[slug]?.() ?? pattern(slug);
