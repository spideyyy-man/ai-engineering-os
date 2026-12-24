/** A JavaScript exercise, checked in the browser by lib/exercise.ts. */
export interface Exercise {
    task: string;
    starter: string;
    solution: string;
    /** An expression that calls the learner's code, and the value it must give. */
    checks: [call: string, expected: unknown][];
}

/** One exercise per lesson, keyed by lesson title. */
export const EXERCISES: Record<string, Exercise> = {
    /* ---------- Python for AI Engineers ---------- */
    "Arrays and shapes": {
        task: "Write `shape(x)`. It returns the shape of a nested array, like `x.shape` in NumPy. Assume every row has the same length.",
        starter: `function shape(x) {
  // A plain number has shape []
}`,
        solution: `function shape(x) {
  return Array.isArray(x) ? [x.length, ...shape(x[0])] : [];
}`,
        checks: [
            ["shape(5)", []],
            ["shape([1, 2, 3])", [3]],
            ["shape([[1, 2, 3], [4, 5, 6]])", [2, 3]],
            ["shape([[[1], [2]], [[3], [4]], [[5], [6]]])", [3, 2, 1]],
        ],
    },
    "Vectorisation and broadcasting": {
        task: "Write `broadcastShape(a, b)`. Line the shapes up from the right. Two sizes match if they are equal or one of them is 1. Return the combined shape, or `null` if they do not match.",
        starter: `function broadcastShape(a, b) {
  // Treat a missing axis on the left as size 1
}`,
        solution: `function broadcastShape(a, b) {
  const n = Math.max(a.length, b.length);
  const out = [];
  for (let i = 1; i <= n; i++) {
    const x = a[a.length - i] ?? 1;
    const y = b[b.length - i] ?? 1;
    if (x !== y && x !== 1 && y !== 1) return null;
    out.unshift(x === 1 ? y : x);
  }
  return out;
}`,
        checks: [
            ["broadcastShape([4, 3], [4, 1])", [4, 3]],
            ["broadcastShape([4, 3], [3])", [4, 3]],
            ["broadcastShape([4, 3], [4])", null],
            ["broadcastShape([8, 1, 6], [7, 1])", [8, 7, 6]],
        ],
    },
    "Generators for large data": {
        task: "Write a generator `batches(items, size)` that yields arrays of up to `size` items. It must read only as much as it needs, so it also works on an endless source.",
        starter: `function* batches(items, size) {
  // Loop over items and yield a batch each time it is full
}`,
        solution: `function* batches(items, size) {
  let batch = [];
  for (const item of items) {
    batch.push(item);
    if (batch.length === size) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length) yield batch;
}`,
        checks: [
            ["[...batches([1, 2, 3, 4, 5], 2)]", [[1, 2], [3, 4], [5]]],
            ["[...batches([1, 2, 3, 4], 2)]", [[1, 2], [3, 4]]],
            ["[...batches([], 3)]", []],
            ["batches((function* () { let n = 0; while (true) yield n++; })(), 3).next().value", [0, 1, 2]],
        ],
    },

    /* ---------- Machine Learning Basics ---------- */
    "Loss functions": {
        task: "Write `mse(predicted, actual)`, the mean of the squared errors, and `crossEntropy(probs, target)`, which is `-log` of the probability given to the right class. Use the natural logarithm.",
        starter: `function mse(predicted, actual) {
}

function crossEntropy(probs, target) {
}`,
        solution: `function mse(predicted, actual) {
  return predicted.reduce((sum, p, i) => sum + (p - actual[i]) ** 2, 0) / predicted.length;
}

function crossEntropy(probs, target) {
  return -Math.log(probs[target]);
}`,
        checks: [
            ["mse([3, 5], [1, 5])", 2],
            ["mse([1, 2, 3], [1, 2, 3])", 0],
            ["Number(crossEntropy([0.1, 0.9], 1).toFixed(2))", 0.11],
            ["Number(crossEntropy([0.01, 0.99], 0).toFixed(2))", 4.61],
        ],
    },
    "Gradient descent": {
        task: "Write `fit(xs, ys, learningRate, steps)`. It fits `y = w * x` by gradient descent on the mean squared error, starting from `w = 0`, and returns `w`. The gradient is the mean of `2 * (w * x - y) * x`.",
        starter: `function fit(xs, ys, learningRate, steps) {
  let w = 0;
  // Repeat: work out the gradient, then step the other way
  return w;
}`,
        solution: `function fit(xs, ys, learningRate, steps) {
  let w = 0;
  for (let step = 0; step < steps; step++) {
    const gradient = xs.reduce((sum, x, i) => sum + 2 * (w * x - ys[i]) * x, 0) / xs.length;
    w -= learningRate * gradient;
  }
  return w;
}`,
        checks: [
            ["fit([1], [1], 0.25, 1)", 0.5],
            ["fit([1], [1], 0.25, 2)", 0.75],
            ["Number(fit([1, 2, 3], [2, 4, 6], 0.05, 200).toFixed(3))", 2],
            ["Math.abs(fit([1, 2, 3], [2, 4, 6], 0.5, 50)) > 1000", true],
        ],
    },
    "Overfitting and data splits": {
        task: "Write `bestEpoch(valLosses, patience)` for early stopping. Go through the validation losses in order and stop once `patience` epochs in a row have not improved on the best. Return the index of the best epoch seen by then.",
        starter: `function bestEpoch(valLosses, patience) {
  let best = 0;
  return best;
}`,
        solution: `function bestEpoch(valLosses, patience) {
  let best = 0;
  for (let i = 1; i < valLosses.length; i++) {
    if (valLosses[i] < valLosses[best]) best = i;
    else if (i - best >= patience) break;
  }
  return best;
}`,
        checks: [
            ["bestEpoch([0.9, 0.7, 0.6, 0.65, 0.7], 2)", 2],
            ["bestEpoch([0.9, 0.8, 0.85, 0.86, 0.1], 2)", 1],
            ["bestEpoch([0.9, 0.8, 0.85, 0.86, 0.1], 3)", 4],
            ["bestEpoch([0.5, 0.6], 5)", 0],
        ],
    },

    /* ---------- Neural Networks from Scratch ---------- */
    "Layers and activations": {
        task: "Write `dense(x, W, b)` for one input vector. It returns `relu(x @ W + b)`. `W` has one row per input and one column per output.",
        starter: `function dense(x, W, b) {
  // One output for each entry of b
}`,
        solution: `function dense(x, W, b) {
  return b.map((bias, j) => Math.max(0, x.reduce((sum, value, i) => sum + value * W[i][j], bias)));
}`,
        checks: [
            ["dense([1, 2], [[1, 0], [0, 1]], [0, 0])", [1, 2]],
            ["dense([1, 2], [[1, -1], [1, -1]], [0.5, 0])", [3.5, 0]],
            ["dense([2], [[1, 2, 3]], [0, 0, -10])", [2, 4, 0]],
        ],
    },
    "Backpropagation": {
        task: "For `loss = (w * x + b - y)^2`, write `gradients(w, b, x, y)`. It returns `[dw, db]`, the derivatives of the loss for `w` and `b`. Use the chain rule.",
        starter: `function gradients(w, b, x, y) {
  const error = w * x + b - y;
  return [0, 0];
}`,
        solution: `function gradients(w, b, x, y) {
  const error = w * x + b - y;
  const dError = 2 * error;
  return [dError * x, dError];
}`,
        checks: [
            ["gradients(2, 0, 3, 5)", [6, 2]],
            ["gradients(1, 1, 2, 3)", [0, 0]],
            ["gradients(1, 0, 2, 5)", [-12, -6]],
        ],
    },
    "Keeping training stable": {
        task: "Write `clip(gradient, maxNorm)`. If the length of the gradient is more than `maxNorm`, scale it down to exactly that length and keep its direction. Otherwise return it unchanged.",
        starter: `function clip(gradient, maxNorm) {
  return gradient;
}`,
        solution: `function clip(gradient, maxNorm) {
  const norm = Math.hypot(...gradient);
  return norm > maxNorm ? gradient.map((g) => (g * maxNorm) / norm) : gradient;
}`,
        checks: [
            ["clip([3, 4], 1)", [0.6, 0.8]],
            ["clip([3, 4], 10)", [3, 4]],
            ["clip([0, 0], 1)", [0, 0]],
            ["clip([-6, 8], 5)", [-3, 4]],
        ],
    },

    /* ---------- Transformers and LLMs ---------- */
    "Tokenization": {
        task: "Write `mostFrequentPair(tokens)`, the heart of BPE training. Return the neighbouring pair that appears most often, as `[left, right]`. If there is a tie, return the pair that appears first.",
        starter: `function mostFrequentPair(tokens) {
  // Count each pair of neighbours
}`,
        solution: `function mostFrequentPair(tokens) {
  const counts = new Map();
  for (let i = 0; i + 1 < tokens.length; i++) {
    const key = JSON.stringify([tokens[i], tokens[i + 1]]);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let best = null;
  for (const [key, count] of counts) {
    if (best === null || count > counts.get(best)) best = key;
  }
  return JSON.parse(best);
}`,
        checks: [
            ['mostFrequentPair([..."banana"])', ["a", "n"]],
            ['mostFrequentPair([..."hello yellow"])', ["e", "l"]],
            ['mostFrequentPair(["th", "e", " ", "th", "e"])', ["th", "e"]],
        ],
    },
    "Self-attention": {
        task: "Write `attention(query, keys, values)` for one query. Score each key with `dot(query, key) / sqrt(d)`, where `d` is the query length, apply softmax, and return the weighted sum of the values.",
        starter: `function attention(query, keys, values) {
  // 1. scores  2. softmax  3. weighted sum
}`,
        solution: `function attention(query, keys, values) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const scores = keys.map((key) => dot(query, key) / Math.sqrt(query.length));
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const total = exps.reduce((a, b) => a + b, 0);
  return values[0].map((_, j) => values.reduce((sum, value, i) => sum + (exps[i] / total) * value[j], 0));
}`,
        checks: [
            ["attention([0, 0], [[1, 0], [0, 1]], [[2, 0], [4, 8]])", [3, 4]],
            ["attention([1000, 0, 0, 0], [[1, 0, 0, 0], [0, 1, 0, 0]], [[1], [5]])", [1]],
            ["attention([1, 1, 1, 1], [[1, 1, 1, 1], [0, 0, 0, 0]], [[1], [0]]).map((x) => Number(x.toFixed(3)))", [0.881]],
        ],
    },
    "The transformer block": {
        task: "Write `causalMask(n)`. It returns an `n` by `n` array to add to the attention scores: `0` where token `row` may look at token `column`, and `-Infinity` where that token comes later.",
        starter: `function causalMask(n) {
}`,
        solution: `function causalMask(n) {
  return Array.from({ length: n }, (_, row) =>
    Array.from({ length: n }, (_, column) => (column > row ? -Infinity : 0))
  );
}`,
        checks: [
            ["causalMask(1)", [[0]]],
            ["causalMask(3).map((row) => row.map((x) => x === 0))", [[true, false, false], [true, true, false], [true, true, true]]],
            ["causalMask(2)[0][1] === -Infinity", true],
        ],
    },
    "Generating text": {
        task: "Write `topP(probs, p)`. Keep the most likely tokens until their probabilities add up to at least `p`, set the rest to 0, and rescale so the result adds up to 1. Always keep at least one token.",
        starter: `function topP(probs, p) {
  // Sort the positions by probability, keep each one's original place
}`,
        solution: `function topP(probs, p) {
  const order = probs.map((_, i) => i).sort((a, b) => probs[b] - probs[a]);
  const out = probs.map(() => 0);
  let mass = 0;
  for (const i of order) {
    if (mass > 0 && mass >= p) break;
    out[i] = probs[i];
    mass += probs[i];
  }
  return out.map((x) => x / mass);
}`,
        checks: [
            ["topP([0.25, 0.5, 0.25], 0.5)", [0, 1, 0]],
            ["topP([0.125, 0.5, 0.25, 0.125], 0.75).map((x) => Number(x.toFixed(3)))", [0, 0.667, 0.333, 0]],
            ["topP([0.5, 0.25, 0.25], 1)", [0.5, 0.25, 0.25]],
            ["topP([0.25, 0.75], 0)", [0, 1]],
        ],
    },

    /* ---------- Prompting and Structured Output ---------- */
    "Prompts as specifications": {
        task: "Write `fillTemplate(template, values)`. Replace each `{{name}}` with its value. If a value is missing, throw an error instead of sending a broken prompt. Text inside a value must not be filled in again.",
        starter: `function fillTemplate(template, values) {
  return template;
}`,
        solution: `function fillTemplate(template, values) {
  return template.replace(/{{(\\w+)}}/g, (_, name) => {
    if (!Object.hasOwn(values, name)) throw new Error("Missing value: " + name);
    return values[name];
  });
}`,
        checks: [
            ['fillTemplate("Summarise: {{text}}", { text: "hello" })', "Summarise: hello"],
            ['fillTemplate("{{a}} and {{b}} and {{a}}", { a: "x", b: "y" })', "x and y and x"],
            ['fillTemplate("{{a}}", { a: "{{b}}", b: "leaked" })', "{{b}}"],
            ['(() => { try { fillTemplate("{{a}}", {}); return "no error"; } catch { return "threw"; } })()', "threw"],
        ],
    },
    "Examples and reasoning": {
        task: "Write `pickExamples(examples, perLabel)`. Each example is `{ text, label }`. Return the first `perLabel` examples of every label, in their original order, so no label dominates the prompt.",
        starter: `function pickExamples(examples, perLabel) {
  return examples;
}`,
        solution: `function pickExamples(examples, perLabel) {
  const used = {};
  return examples.filter(({ label }) => {
    used[label] = (used[label] ?? 0) + 1;
    return used[label] <= perLabel;
  });
}`,
        checks: [
            ['pickExamples([{ text: "a", label: "spam" }, { text: "b", label: "spam" }, { text: "c", label: "ok" }], 1).map((e) => e.text)', ["a", "c"]],
            ['pickExamples([{ text: "a", label: "x" }, { text: "b", label: "y" }, { text: "c", label: "x" }, { text: "d", label: "x" }], 2).map((e) => e.text)', ["a", "b", "c"]],
            ["pickExamples([], 3)", []],
        ],
    },
    "Structured output": {
        task: "Write `parseOrder(reply)`. The model should return JSON with `id` (a whole number above 0) and `status` (`\"shipped\"`, `\"pending\"` or `\"unknown\"`). Return `{ id, status }` if the reply is valid, or `null` for anything else.",
        starter: `function parseOrder(reply) {
  return JSON.parse(reply);
}`,
        solution: `function parseOrder(reply) {
  let data;
  try {
    data = JSON.parse(reply);
  } catch {
    return null;
  }
  const { id, status } = data ?? {};
  if (!Number.isInteger(id) || id <= 0) return null;
  if (!["shipped", "pending", "unknown"].includes(status)) return null;
  return { id, status };
}`,
        checks: [
            ['parseOrder(\'{"id": 7, "status": "shipped"}\')', { id: 7, status: "shipped" }],
            ['parseOrder("Sure! Here is the order.")', null],
            ['parseOrder(\'{"id": "7", "status": "shipped"}\')', null],
            ['parseOrder(\'{"id": 7, "status": "lost"}\')', null],
            ['parseOrder("null")', null],
        ],
    },

    /* ---------- Retrieval-Augmented Generation ---------- */
    "Embeddings and vector search": {
        task: "Write `nearest(query, vectors, k)`. Return the positions of the `k` vectors with the highest cosine similarity to the query, best first.",
        starter: `function nearest(query, vectors, k) {
  // cosine = dot(a, b) / (length(a) * length(b))
}`,
        solution: `function nearest(query, vectors, k) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const cosine = (a, b) => dot(a, b) / (Math.hypot(...a) * Math.hypot(...b));
  return vectors
    .map((vector, i) => [i, cosine(query, vector)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([i]) => i);
}`,
        checks: [
            ["nearest([1, 0], [[0, 1], [1, 0.1], [1, 1]], 2)", [1, 2]],
            ["nearest([1, 0], [[100, 100], [0.1, 0]], 1)", [1]],
            ["nearest([1, 1], [[-1, -1], [1, 0], [2, 2]], 3)", [2, 1, 0]],
        ],
    },
    "The RAG pipeline and chunking": {
        task: "Write `chunk(words, size, overlap)`. Split an array of words into chunks of up to `size` words, where each chunk repeats the last `overlap` words of the one before. Stop once a chunk reaches the end.",
        starter: `function chunk(words, size, overlap) {
  // How far does the start move each time?
}`,
        solution: `function chunk(words, size, overlap) {
  const chunks = [];
  for (let start = 0; start < words.length; start += size - overlap) {
    chunks.push(words.slice(start, start + size));
    if (start + size >= words.length) break;
  }
  return chunks;
}`,
        checks: [
            ["chunk([1, 2, 3, 4, 5], 3, 1)", [[1, 2, 3], [3, 4, 5]]],
            ["chunk([1, 2, 3, 4, 5, 6], 3, 1)", [[1, 2, 3], [3, 4, 5], [5, 6]]],
            ["chunk([1, 2, 3, 4], 2, 0)", [[1, 2], [3, 4]]],
            ["chunk([1, 2], 5, 2)", [[1, 2]]],
            ["chunk([], 3, 1)", []],
        ],
    },
    "Better retrieval and evaluation": {
        task: "Write `recallAtK(results, relevant, k)`. `results` is the ranked list of document IDs and `relevant` holds the IDs that should be found. Return the share of `relevant` that appears in the first `k` results.",
        starter: `function recallAtK(results, relevant, k) {
}`,
        solution: `function recallAtK(results, relevant, k) {
  const top = results.slice(0, k);
  return relevant.filter((id) => top.includes(id)).length / relevant.length;
}`,
        checks: [
            ['recallAtK(["a", "b", "c", "d"], ["a", "d"], 2)', 0.5],
            ['recallAtK(["a", "b", "c", "d"], ["a", "d"], 4)', 1],
            ['recallAtK(["a", "b"], ["z"], 2)', 0],
        ],
    },

    /* ---------- Fine-Tuning with LoRA ---------- */
    "When to fine-tune": {
        task: "Write `breakEven(trainingCost, promptCost, tunedCost)`. Fine-tuning costs `trainingCost` once, then `tunedCost` per request instead of `promptCost`. Return the smallest whole number of requests at which the total cost is no higher than prompting, or `null` if it never pays off.",
        starter: `function breakEven(trainingCost, promptCost, tunedCost) {
}`,
        solution: `function breakEven(trainingCost, promptCost, tunedCost) {
  const saving = promptCost - tunedCost;
  return saving > 0 ? Math.ceil(trainingCost / saving) : null;
}`,
        checks: [
            ["breakEven(100, 3, 1)", 50],
            ["breakEven(100, 4, 1)", 34],
            ["breakEven(100, 1, 1)", null],
            ["breakEven(100, 1, 2)", null],
        ],
    },
    "How LoRA works": {
        task: "Write `loraParams(rows, columns, rank)`, the number of values LoRA trains for one matrix, and `loraShare(rows, columns, rank)`, that number as a share of the full matrix.",
        starter: `function loraParams(rows, columns, rank) {
  // A is rows x rank, B is rank x columns
}

function loraShare(rows, columns, rank) {
}`,
        solution: `function loraParams(rows, columns, rank) {
  return rows * rank + rank * columns;
}

function loraShare(rows, columns, rank) {
  return loraParams(rows, columns, rank) / (rows * columns);
}`,
        checks: [
            ["loraParams(4096, 4096, 8)", 65536],
            ["loraShare(4096, 4096, 8)", 0.00390625],
            ["loraParams(10, 20, 2)", 60],
        ],
    },
    "Preparing the dataset": {
        task: "Write `cleanSplit(train, evaluation)`. Return `train` without duplicates and without any text that is also in `evaluation`. Ignore case and spaces at the ends when comparing, but return the original text.",
        starter: `function cleanSplit(train, evaluation) {
  return train;
}`,
        solution: `function cleanSplit(train, evaluation) {
  const key = (text) => text.trim().toLowerCase();
  const seen = new Set(evaluation.map(key));
  return train.filter((text) => {
    if (seen.has(key(text))) return false;
    seen.add(key(text));
    return true;
  });
}`,
        checks: [
            ['cleanSplit(["Hi", "hi ", "Bye"], [])', ["Hi", "Bye"]],
            ['cleanSplit(["Refund me", "Track order"], ["refund me"])', ["Track order"]],
            ['cleanSplit([], ["x"])', []],
        ],
    },

    /* ---------- Building AI Agents ---------- */
    "Tool calling": {
        task: "Write `callTool(tools, call)`. `tools` maps names to functions and `call` is `{ name, args }`. Return `{ ok: true, result }`, or `{ ok: false, error }` with a message the model can use. An unknown tool gives the error `Unknown tool: NAME`. A tool that throws gives its own message.",
        starter: `function callTool(tools, call) {
  return { ok: true, result: tools[call.name](call.args) };
}`,
        solution: `function callTool(tools, call) {
  if (!Object.hasOwn(tools, call.name)) return { ok: false, error: "Unknown tool: " + call.name };
  try {
    return { ok: true, result: tools[call.name](call.args) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}`,
        checks: [
            ['callTool({ add: ({ a, b }) => a + b }, { name: "add", args: { a: 1, b: 2 } })', { ok: true, result: 3 }],
            ['callTool({}, { name: "fly", args: {} })', { ok: false, error: "Unknown tool: fly" }],
            ['callTool({}, { name: "toString", args: {} })', { ok: false, error: "Unknown tool: toString" }],
            ['callTool({ find: () => { throw new Error("No order 812"); } }, { name: "find", args: {} })', { ok: false, error: "No order 812" }],
        ],
    },
    "The agent loop": {
        task: "Write `runAgent(model, tools, maxSteps)`. Call `model(history)`, where `history` holds the tool results so far. If the reply has a `tool`, run `tools[reply.tool](reply.input)`, add the result to `history` and repeat. If it has `text`, return the text. After `maxSteps` model calls without text, return `\"step limit\"`.",
        starter: `function runAgent(model, tools, maxSteps) {
  const history = [];
}`,
        solution: `function runAgent(model, tools, maxSteps) {
  const history = [];
  for (let step = 0; step < maxSteps; step++) {
    const reply = model(history);
    if (!reply.tool) return reply.text;
    history.push(tools[reply.tool](reply.input));
  }
  return "step limit";
}`,
        checks: [
            ['runAgent(() => ({ text: "hi" }), {}, 3)', "hi"],
            ['runAgent((h) => (h.length ? { text: "It is " + h[0] } : { tool: "double", input: 4 }), { double: (x) => 2 * x }, 3)', "It is 8"],
            ['runAgent(() => ({ tool: "wait" }), { wait: () => 0 }, 5)', "step limit"],
            ['(() => { let calls = 0; runAgent(() => { calls++; return { tool: "wait" }; }, { wait: () => 0 }, 5); return calls; })()', 5],
        ],
    },
    "Agent safety": {
        task: "Write `decide(action, allowed, risky)`. Return `\"deny\"` if the action is not in `allowed`, `\"ask\"` if it is allowed but also in `risky`, and `\"run\"` otherwise.",
        starter: `function decide(action, allowed, risky) {
  return "run";
}`,
        solution: `function decide(action, allowed, risky) {
  if (!allowed.includes(action)) return "deny";
  return risky.includes(action) ? "ask" : "run";
}`,
        checks: [
            ['decide("search", ["search", "send"], ["send"])', "run"],
            ['decide("send", ["search", "send"], ["send"])', "ask"],
            ['decide("delete", ["search"], [])', "deny"],
            ['decide("delete", ["search"], ["delete"])', "deny"],
        ],
    },

    /* ---------- LLMs in Production ---------- */
    "Evaluations": {
        task: "Write `runEvals(app, cases)`. Each case is `{ input, check }`, where `check(output)` returns true or false. Return `{ passRate, failed }`: the share that passed and the inputs that failed. An app that throws counts as a failure.",
        starter: `function runEvals(app, cases) {
}`,
        solution: `function runEvals(app, cases) {
  const failed = cases
    .filter(({ input, check }) => {
      try {
        return !check(app(input));
      } catch {
        return true;
      }
    })
    .map(({ input }) => input);
  return { passRate: 1 - failed.length / cases.length, failed };
}`,
        checks: [
            ['runEvals((x) => x.toUpperCase(), [{ input: "a", check: (o) => o === "A" }, { input: "b", check: (o) => o === "b" }])', { passRate: 0.5, failed: ["b"] }],
            ["runEvals((x) => x + 1, [{ input: 1, check: (o) => o === 2 }])", { passRate: 1, failed: [] }],
            ["runEvals(() => { throw new Error(); }, [{ input: 1, check: () => true }])", { passRate: 0, failed: [1] }],
        ],
    },
    "Latency and cost": {
        task: "Write `percentile(values, p)` using the nearest-rank method: sort the values and take the one at position `ceil(p / 100 * n)`, counting from 1. Do not change the input array.",
        starter: `function percentile(values, p) {
}`,
        solution: `function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
}`,
        checks: [
            ["percentile([100, 9, 20], 50)", 20],
            ["percentile([1, 1, 1, 1, 1, 1, 1, 1, 1, 50], 95)", 50],
            ["percentile([1, 1, 1, 1, 1, 1, 1, 1, 1, 50], 50)", 1],
            ["(() => { const v = [3, 1, 2]; percentile(v, 50); return v; })()", [3, 1, 2]],
        ],
    },
    "Monitoring and rollout": {
        task: "Write `backoff(attempt, base, max)`, the wait before retry number `attempt`, counting from 0. It starts at `base`, doubles each time and never goes above `max`. Then write `inRollout(userId, percent)`: a user is in the rollout when `userId % 100` is below `percent`, so the same user always gets the same version.",
        starter: `function backoff(attempt, base, max) {
}

function inRollout(userId, percent) {
}`,
        solution: `function backoff(attempt, base, max) {
  return Math.min(max, base * 2 ** attempt);
}

function inRollout(userId, percent) {
  return userId % 100 < percent;
}`,
        checks: [
            ["[0, 1, 2, 3].map((n) => backoff(n, 100, 500))", [100, 200, 400, 500]],
            ["[4, 5, 104, 250].map((id) => inRollout(id, 5))", [true, false, true, false]],
            ["inRollout(0, 0)", false],
        ],
    },
};
