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
    /* ---------- Maths for AI Engineers ---------- */
    "Vectors and matrices": {
        task: "Write `matmul(a, b)` for two matrices given as arrays of rows. Return `null` if the inner sizes do not match.",
        starter: `function matmul(a, b) {
  // Each result is a row of a, times a column of b
}`,
        solution: `function matmul(a, b) {
  if (a[0].length !== b.length) return null;
  return a.map((row) => b[0].map((_, col) => row.reduce((sum, x, i) => sum + x * b[i][col], 0)));
}`,
        checks: [
            ["matmul([[1, 2], [3, 4], [5, 6]], [[10], [1]])", [[12], [34], [56]]],
            ["matmul([[1, 0], [0, 1]], [[5, 6], [7, 8]])", [[5, 6], [7, 8]]],
            ["matmul([[1, 2, 3]], [[4], [5], [6]])", [[32]]],
            ["matmul([[1, 2]], [[1, 2]])", null],
        ],
    },
    "Derivatives and the chain rule": {
        task: "A polynomial is given by its coefficients: `[4, 3, 2]` means `4 + 3x + 2x²`. Write `slope(coefficients, x)`, which returns its derivative at `x`.",
        starter: `function slope(coefficients, x) {
  // c * x ** n has the derivative c * n * x ** (n - 1)
}`,
        solution: `function slope(coefficients, x) {
  return coefficients.reduce((sum, c, n) => (n ? sum + c * n * x ** (n - 1) : sum), 0);
}`,
        checks: [
            ["slope([4, 3, 2], 1)", 7],
            ["slope([0, 0, 1], 5)", 10],
            ["slope([9], 3)", 0],
            ["slope([1, 1, 1, 1], 2)", 17],
            ["slope([0, 5], 0)", 5],
        ],
    },
    "Probability and logarithms": {
        task: "Write `perplexity(probabilities)`: `exp` of the average of `-log(p)`. It must also work for long texts.",
        starter: `function perplexity(probabilities) {
  // Multiplying 2,000 probabilities gives 0, so add logarithms
}`,
        solution: `function perplexity(probabilities) {
  const total = probabilities.reduce((sum, p) => sum - Math.log(p), 0);
  return Math.exp(total / probabilities.length);
}`,
        checks: [
            ["perplexity([0.5, 0.5])", 2],
            ["perplexity([1, 1, 1])", 1],
            ["perplexity([0.25, 0.25, 0.25])", 4],
            ["perplexity(Array(2000).fill(0.1))", 10],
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
    "Expressions as graphs": {
        task: "A node is either `{ value }` for an input, or `{ op, inputs }` with `op` equal to `\"+\"` or `\"*\"` and two input nodes. Write `forward(node)`, which returns the value of the node.",
        starter: `function forward(node) {
  if (!node.op) return node.value;
  return 0;
}`,
        solution: `function forward(node) {
  if (!node.op) return node.value;
  const [a, b] = node.inputs.map(forward);
  return node.op === "+" ? a + b : a * b;
}`,
        checks: [
            ['forward({ op: "+", inputs: [{ value: 2 }, { value: 5 }] })', 7],
            ['forward({ op: "*", inputs: [{ value: 3 }, { value: -2 }] })', -6],
            ['forward({ op: "*", inputs: [{ op: "+", inputs: [{ op: "*", inputs: [{ value: 3 }, { value: -2 }] }, { value: 7 }] }, { value: 4 }] })', 4],
        ],
    },
    "The backward pass": {
        task: "`nodes` lists a graph in forward order, and the last node is the output. Each node has a `value`. Calculated nodes also have an `op` (`\"+\"` or `\"*\"`) and the positions `a` and `b` of their inputs. Write `backward(nodes)`, which returns the gradient of every node.",
        starter: `function backward(nodes) {
  const grads = nodes.map(() => 0);
  grads[grads.length - 1] = 1;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const { op, a, b } = nodes[i];
    // Pass grads[i] back to a and b
  }
  return grads;
}`,
        solution: `function backward(nodes) {
  const grads = nodes.map(() => 0);
  grads[grads.length - 1] = 1;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const { op, a, b } = nodes[i];
    if (!op) continue;
    grads[a] += grads[i] * (op === "+" ? 1 : nodes[b].value);
    grads[b] += grads[i] * (op === "+" ? 1 : nodes[a].value);
  }
  return grads;
}`,
        checks: [
            ['backward([{ value: 5 }, { value: 2 }, { value: 10, op: "*", a: 0, b: 1 }])', [2, 5, 1]],
            ['backward([{ value: 3 }, { value: -2 }, { value: 7 }, { value: 4 }, { value: -6, op: "*", a: 0, b: 1 }, { value: 1, op: "+", a: 4, b: 2 }, { value: 4, op: "*", a: 5, b: 3 }])', [-8, 12, 4, 1, 4, 4, 1]],
            ['backward([{ value: 3 }, { value: 9, op: "*", a: 0, b: 0 }, { value: 12, op: "+", a: 1, b: 0 }])', [7, 1, 1]],
        ],
    },
    "From a neuron to a training loop": {
        task: "Write `train(data, rate, steps)` for the model `w * x + b`. Start with `w = 0` and `b = 0`. `data` is a list of `[x, y]` pairs, and the loss is the sum of the squared errors. Return `[w, b]` rounded to 3 decimals.",
        starter: `function train(data, rate, steps) {
  let w = 0, b = 0;
  for (let step = 0; step < steps; step++) {
    let dw = 0, db = 0; // new gradients for each step
    // Add up the gradients, then update w and b
  }
  return [w, b].map((v) => Number(v.toFixed(3)));
}`,
        solution: `function train(data, rate, steps) {
  let w = 0, b = 0;
  for (let step = 0; step < steps; step++) {
    let dw = 0, db = 0;
    for (const [x, y] of data) {
      const error = w * x + b - y;
      dw += 2 * error * x;
      db += 2 * error;
    }
    w -= rate * dw;
    b -= rate * db;
  }
  return [w, b].map((v) => Number(v.toFixed(3)));
}`,
        checks: [
            ["train([[1, 3]], 0.1, 1)", [0.6, 0.6]],
            ["train([[1, 3]], 0.1, 2)", [0.96, 0.96]],
            ["train([[0, 1], [1, 3], [2, 5]], 0.05, 1000)", [2, 1]],
        ],
    },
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
    "When tokens cause trouble": {
        task: "Write `groupDigits(digits)`. Split a string of digits into groups of three, counted from the right, so that only the first group can be shorter.",
        starter: `function groupDigits(digits) {
  // This one counts from the left
  return digits.match(/.{1,3}/g);
}`,
        solution: `function groupDigits(digits) {
  const groups = [];
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end));
  }
  return groups;
}`,
        checks: [
            ['groupDigits("1234567")', ["1", "234", "567"]],
            ['groupDigits("123456")', ["123", "456"]],
            ['groupDigits("42")', ["42"]],
            ['groupDigits("1000")', ["1", "000"]],
        ],
    },

    /* ---------- How LLMs Are Trained ---------- */
    "Pretraining on the web": {
        task: "Write `cleanPages(pages, minWords)`. Drop pages with fewer than `minWords` words, and drop duplicates. Two pages are duplicates if they differ only in capital letters and spacing. Keep the first one, unchanged.",
        starter: `function cleanPages(pages, minWords) {
  // Compare a normalised copy, but return the original
  return [...new Set(pages)];
}`,
        solution: `function cleanPages(pages, minWords) {
  const seen = new Set();
  return pages.filter((page) => {
    const words = page.toLowerCase().split(/\\s+/).filter(Boolean);
    const key = words.join(" ");
    if (words.length < minWords || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}`,
        checks: [
            ['cleanPages(["Tides follow the moon", "tides  follow the MOON"], 2)', ["Tides follow the moon"]],
            ['cleanPages(["Login", "How to bake bread"], 3)', ["How to bake bread"]],
            ['cleanPages([" a b ", "a b c"], 2)', [" a b ", "a b c"]],
            ['cleanPages(["", "one"], 1)', ["one"]],
        ],
    },
    "From base model to assistant": {
        task: "Write `toPrompt(messages)`. Each message has a `role` and `content`. Write each one as `<|im_start|>role`, a new line, the content and `<|im_end|>`, followed by a new line. End with `<|im_start|>assistant` and a new line, so the model writes the next turn.",
        starter: `function toPrompt(messages) {
  return messages.map((m) => m.role + ": " + m.content).join("\\n");
}`,
        solution: `function toPrompt(messages) {
  const turns = messages.map((m) => "<|im_start|>" + m.role + "\\n" + m.content + "<|im_end|>\\n");
  return turns.join("") + "<|im_start|>assistant\\n";
}`,
        checks: [
            ['toPrompt([{ role: "user", content: "Hi" }])', "<|im_start|>user\nHi<|im_end|>\n<|im_start|>assistant\n"],
            ['toPrompt([{ role: "system", content: "Be brief." }, { role: "user", content: "Hi" }])', "<|im_start|>system\nBe brief.<|im_end|>\n<|im_start|>user\nHi<|im_end|>\n<|im_start|>assistant\n"],
            ["toPrompt([])", "<|im_start|>assistant\n"],
        ],
    },
    "Learning from rewards": {
        task: "Write `preferenceLoss(better, worse)`, the loss of a reward model on one pair. The inputs are its scores for the answer people preferred and for the other one. Take the sigmoid of the difference, and return minus its natural logarithm.",
        starter: `function preferenceLoss(better, worse) {
  // sigmoid(x) = 1 / (1 + Math.exp(-x))
  return worse - better;
}`,
        solution: `function preferenceLoss(better, worse) {
  const chance = 1 / (1 + Math.exp(worse - better));
  return -Math.log(chance);
}`,
        checks: [
            ["Number(preferenceLoss(1, 1).toFixed(3))", 0.693],
            ["Number(preferenceLoss(2, 1).toFixed(3))", 0.313],
            ["Number(preferenceLoss(1, 2).toFixed(3))", 1.313],
            ["Number(preferenceLoss(3, 0).toFixed(3))", 0.049],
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
    /* ---------- Reasoning and Vision Models ---------- */
    "Reasoning models": {
        task: "Write `vote(answers)`: return the most frequent answer. If two are equally frequent, return the one that came first.",
        starter: `function vote(answers) {
  // Count each answer, then pick the best
}`,
        solution: `function vote(answers) {
  const counts = new Map();
  for (const a of answers) counts.set(a, (counts.get(a) ?? 0) + 1);
  return [...counts].reduce((best, next) => (next[1] > best[1] ? next : best))[0];
}`,
        checks: [
            ["vote([\"12\", \"15\", \"12\"])", "12"],
            ["vote([\"a\", \"b\", \"b\", \"a\"])", "a"],
            ["vote([7])", 7],
            ["vote([\"x\", \"y\", \"z\", \"z\"])", "z"],
        ],
    },
    "How models read images": {
        task: "Write `imageTokens(width, height, patch)`. Each patch costs one token, and a patch that is only partly filled still counts.",
        starter: `function imageTokens(width, height, patch) {
}`,
        solution: `function imageTokens(width, height, patch) {
  return Math.ceil(width / patch) * Math.ceil(height / patch);
}`,
        checks: [
            ["imageTokens(224, 224, 16)", 196],
            ["imageTokens(1120, 840, 28)", 1200],
            ["imageTokens(560, 420, 28)", 300],
            ["imageTokens(29, 28, 28)", 2],
            ["imageTokens(1, 1, 16)", 1],
        ],
    },
    "Choosing a model": {
        task: "Write `bestModel(models, errorCost)`. Each model has a `name`, a `price` per call and an `accuracy` from 0 to 1. Return the name with the lowest real cost: the price plus the expected cost of errors.",
        starter: `function bestModel(models, errorCost) {
}`,
        solution: `function bestModel(models, errorCost) {
  const cost = (m) => m.price + (1 - m.accuracy) * errorCost;
  return models.reduce((best, m) => (cost(m) < cost(best) ? m : best)).name;
}`,
        checks: [
            ["bestModel([{ name: \"small\", price: 0.002, accuracy: 0.8 }, { name: \"large\", price: 0.02, accuracy: 0.95 }], 0.5)", "large"],
            ["bestModel([{ name: \"small\", price: 0.002, accuracy: 0.8 }, { name: \"large\", price: 0.02, accuracy: 0.95 }], 0.01)", "small"],
            ["bestModel([{ name: \"large\", price: 0.02, accuracy: 0.95 }, { name: \"small\", price: 0.002, accuracy: 0.8 }], 0)", "small"],
            ["bestModel([{ name: \"only\", price: 9, accuracy: 0 }], 9)", "only"],
        ],
    },

    /* ---------- Image Generation with Diffusion ---------- */
    "Matching pictures and words": {
        task: "Write `classify(image, labels)`. `labels` maps each caption to its vector. Return the caption whose vector has the highest cosine similarity to `image`. The vectors do not all have the same length, so divide by it.",
        starter: `function classify(image, labels) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const names = Object.keys(labels);
  return names.reduce((best, n) => (dot(image, labels[n]) > dot(image, labels[best]) ? n : best));
}`,
        solution: `function classify(image, labels) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const cosine = (a, b) => dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));
  const names = Object.keys(labels);
  return names.reduce((best, n) => (cosine(image, labels[n]) > cosine(image, labels[best]) ? n : best));
}`,
        checks: [
            ["classify([1, 0], { cat: [1, 0], dog: [0, 1] })", "cat"],
            ["classify([1, 0], { cat: [1, 0], dog: [5, 5] })", "cat"],
            ["classify([3, 4], { car: [10, 0], tree: [0.6, 0.8] })", "tree"],
            ["classify([-1, 2], { sun: [1, 1], moon: [-2, 4] })", "moon"],
        ],
    },
    "From noise to image": {
        task: "Write `estimateOriginal(noisy, noise, keep)`. A noisy image was made as `Math.sqrt(keep) * original + Math.sqrt(1 - keep) * noise`, for each pixel. Given the noisy pixels and the predicted noise, return the original pixels.",
        starter: `function estimateOriginal(noisy, noise, keep) {
  return noisy.map((x, i) => x - noise[i]);
}`,
        solution: `function estimateOriginal(noisy, noise, keep) {
  const signal = Math.sqrt(keep);
  const spread = Math.sqrt(1 - keep);
  return noisy.map((x, i) => (x - spread * noise[i]) / signal);
}`,
        checks: [
            ["estimateOriginal([-0.1], [-0.5], 0.36).map((x) => Number(x.toFixed(3)))", [0.5]],
            ["estimateOriginal([1.1, 0.6], [1, 0], 0.36).map((x) => Number(x.toFixed(3)))", [0.5, 1]],
            ["estimateOriginal([0.25, 0.75], [9, 9], 1)", [0.25, 0.75]],
        ],
    },
    "Steering with a prompt": {
        task: "Write `guide(without, withPrompt, scale)`. For each value, start from the prediction without the prompt and add `scale` times the difference that the prompt makes.",
        starter: `function guide(without, withPrompt, scale) {
  return withPrompt.map((x) => x * scale);
}`,
        solution: `function guide(without, withPrompt, scale) {
  return without.map((x, i) => x + scale * (withPrompt[i] - x));
}`,
        checks: [
            ["guide([1], [3], 2)", [5]],
            ["guide([1, 2], [3, 1], 0)", [1, 2]],
            ["guide([1, 2], [3, 1], 1)", [3, 1]],
            ["guide([4, 0], [4, 1], 8)", [4, 8]],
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
    "When to build an agent": {
        task: "Write `stepsWithinBudget(budget, first, added)`. The first call sends `first` tokens, and each later call sends `added` more than the one before. Return how many calls fit in the token budget.",
        starter: `function stepsWithinBudget(budget, first, added) {
  // Every call sends the whole history again
  return Math.floor(budget / first);
}`,
        solution: `function stepsWithinBudget(budget, first, added) {
  let steps = 0;
  let size = first;
  while (size <= budget) {
    budget -= size;
    size += added;
    steps++;
  }
  return steps;
}`,
        checks: [
            ["stepsWithinBudget(50000, 4000, 1500)", 6],
            ["stepsWithinBudget(59500, 4000, 1500)", 7],
            ["stepsWithinBudget(10000, 1000, 0)", 10],
            ["stepsWithinBudget(3000, 4000, 1500)", 0],
        ],
    },
    "Designing tools for agents": {
        task: "Write `searchContacts(contacts, query, limit)`. Match `query` anywhere in the name, ignoring upper and lower case. Return `{ results, note }`. `results` holds at most `limit` contacts, each with only `name` and `email`. `note` helps the agent: `\"No match. Try a shorter name.\"` if nothing matched, `\"Showing 2 of 5. Use a longer name.\"` (with the real numbers) if you left some out, and otherwise an empty string.",
        starter: `function searchContacts(contacts, query, limit) {
  return { results: contacts, note: "" };
}`,
        solution: `function searchContacts(contacts, query, limit) {
  const found = contacts.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()));
  const results = found.slice(0, limit).map(({ name, email }) => ({ name, email }));
  let note = "";
  if (found.length === 0) note = "No match. Try a shorter name.";
  else if (found.length > limit) note = \`Showing \${limit} of \${found.length}. Use a longer name.\`;
  return { results, note };
}`,
        checks: [
            ["searchContacts([{ id: \"a91f\", name: \"Jane Roy\", email: \"jane@x.org\" }, { id: \"77c0\", name: \"Omar Diaz\", email: \"omar@x.org\" }], \"jane\", 5)", { results: [{ name: "Jane Roy", email: "jane@x.org" }], note: "" }],
            ["searchContacts([{ id: \"a91f\", name: \"Jane Roy\", email: \"jane@x.org\" }], \"Janet\", 5)", { results: [], note: "No match. Try a shorter name." }],
            ["searchContacts([\"Ann Lee\", \"Anna Poe\", \"Joanne Fox\"].map((name, id) => ({ id, name, email: id + \"@x.org\" })), \"ann\", 2)", { results: [{ name: "Ann Lee", email: "0@x.org" }, { name: "Anna Poe", email: "1@x.org" }], note: "Showing 2 of 3. Use a longer name." }],
        ],
    },
    /* ---------- Context Engineering and MCP ---------- */
    "Managing the context window": {
        task: "Write `trimHistory(messages, limit)`. Each message has a number of `tokens`. Always keep the first message, because it holds the task. Then keep the newest messages that fit, and stop at the first one that does not. Return them in their original order.",
        starter: `function trimHistory(messages, limit) {
  const [task, ...rest] = messages;
  // Walk backwards from the newest message
}`,
        solution: `function trimHistory(messages, limit) {
  const [task, ...rest] = messages;
  let left = limit - task.tokens;
  let start = rest.length;
  while (start > 0 && rest[start - 1].tokens <= left) {
    start -= 1;
    left -= rest[start].tokens;
  }
  return [task, ...rest.slice(start)];
}`,
        checks: [
            ["trimHistory([{ id: 1, tokens: 10 }, { id: 2, tokens: 50 }, { id: 3, tokens: 20 }, { id: 4, tokens: 5 }], 40).map((m) => m.id)", [1, 3, 4]],
            ["trimHistory([{ id: 1, tokens: 10 }, { id: 2, tokens: 5 }], 100).map((m) => m.id)", [1, 2]],
            ["trimHistory([{ id: 1, tokens: 10 }, { id: 2, tokens: 1 }, { id: 3, tokens: 99 }], 50).map((m) => m.id)", [1]],
            ["trimHistory([{ id: 1, tokens: 10 }], 10).map((m) => m.id)", [1]],
        ],
    },
    "Memory between sessions": {
        task: "Write `remember(notes, note)`. A note has a `topic`, a `value` and a `day`. Keep one note per topic, the one with the latest day. Return a new list and leave `notes` unchanged.",
        starter: `function remember(notes, note) {
  // An old message can arrive late
}`,
        solution: `function remember(notes, note) {
  const old = notes.find((n) => n.topic === note.topic);
  if (old && old.day > note.day) return [...notes];
  return [...notes.filter((n) => n !== old), note];
}`,
        checks: [
            ["remember([], { topic: \"city\", value: \"Paris\", day: 1 }).length", 1],
            ["remember([{ topic: \"city\", value: \"Paris\", day: 1 }], { topic: \"city\", value: \"Berlin\", day: 9 })", [{"topic": "city", "value": "Berlin", "day": 9}]],
            ["remember([{ topic: \"city\", value: \"Berlin\", day: 9 }], { topic: \"city\", value: \"Paris\", day: 1 })", [{"topic": "city", "value": "Berlin", "day": 9}]],
            ["remember([{ topic: \"city\", value: \"Berlin\", day: 9 }], { topic: \"diet\", value: \"vegan\", day: 2 }).length", 2],
            ["(() => { const notes = [{ topic: \"city\", value: \"Paris\", day: 1 }]; remember(notes, { topic: \"city\", value: \"Berlin\", day: 9 }); return notes[0].value; })()", "Paris"],
        ],
    },
    "Model Context Protocol": {
        task: "Write the core of a tool server. `handle(request, tools)` gets a JSON-RPC request and an object of functions. For `tools/list`, the result is the list of tool names. For `tools/call`, it is what the function returns for `params.arguments`. For any other method, return the error code `-32601`. (Real MCP results carry more fields.)",
        starter: `function handle({ id, method, params }, tools) {
  const reply = (body) => ({ jsonrpc: "2.0", id, ...body });
  // return reply({ result: ... }) or reply({ error: { code: ... } })
}`,
        solution: `function handle({ id, method, params }, tools) {
  const reply = (body) => ({ jsonrpc: "2.0", id, ...body });
  if (method === "tools/list") return reply({ result: Object.keys(tools) });
  if (method === "tools/call") return reply({ result: tools[params.name](params.arguments) });
  return reply({ error: { code: -32601 } });
}`,
        checks: [
            ["handle({ id: 1, method: \"tools/list\" }, { add: () => 0, now: () => 0 })", {"jsonrpc": "2.0", "id": 1, "result": ["add", "now"]}],
            ["handle({ id: 2, method: \"tools/call\", params: { name: \"add\", arguments: { a: 2, b: 3 } } }, { add: ({ a, b }) => a + b })", {"jsonrpc": "2.0", "id": 2, "result": 5}],
            ["handle({ id: 3, method: \"tools/delete\" }, {})", {"jsonrpc": "2.0", "id": 3, "error": {"code": -32601}}],
        ],
    },
    "Agent skills": {
        task: "Write `skillErrors({ folder, name, description })`, which lists the fields that break the format, in this order. `\"name\"`: it must have 1 to 64 characters, only lowercase letters a-z, digits and hyphens, with no hyphen at the start or end and no two in a row. `\"folder\"`: it must equal the name. `\"description\"`: it must have 1 to 1,024 characters.",
        starter: `function skillErrors({ folder, name, description }) {
  const errors = [];
  return errors;
}`,
        solution: `function skillErrors({ folder, name, description }) {
  const errors = [];
  if (name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) errors.push("name");
  if (folder !== name) errors.push("folder");
  if (description.length < 1 || description.length > 1024) errors.push("description");
  return errors;
}`,
        checks: [
            ["skillErrors({ folder: \"monthly-report\", name: \"monthly-report\", description: \"Builds the monthly report.\" })", []],
            ["skillErrors({ folder: \"pdf\", name: \"PDF-Tools\", description: \"\" })", ["name", "folder", "description"]],
            ["skillErrors({ folder: \"a--b\", name: \"a--b\", description: \"x\".repeat(1024) })", ["name"]],
            ["skillErrors({ folder: \"a\".repeat(65), name: \"a\".repeat(65), description: \"x\".repeat(1025) })", ["name", "description"]],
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
    "Prompt caching": {
        task: "Write `inputCost(previous, next)`. Both are lists of tokens, and `previous` is already in the cache. Tokens at the start of `next` that match `previous` one by one cost 10 each. From the first difference on, every token costs 125. Return the total for `next`.",
        starter: `function inputCost(previous, next) {
  return next.length * 125;
}`,
        solution: `function inputCost(previous, next) {
  let same = 0;
  while (same < next.length && same < previous.length && next[same] === previous[same]) same++;
  return same * 10 + (next.length - same) * 125;
}`,
        checks: [
            ["inputCost([\"tools\", \"rules\", \"hi\"], [\"tools\", \"rules\", \"hi\", \"hello\"])", 155],
            ["inputCost([\"9:00\", \"tools\", \"rules\"], [\"9:01\", \"tools\", \"rules\"])", 375],
            ["inputCost([\"tools\", \"rules\", \"9:00\"], [\"tools\", \"rules\", \"9:01\"])", 145],
            ["inputCost([\"a\", \"b\", \"c\"], [\"a\", \"b\"])", 20],
        ],
    },
    /* ---------- Running Models Yourself ---------- */
    "Error analysis": {
        task: "`traces` is a list with the failure types noted for each trace. An empty list means the trace passed. Write `topFailures(traces)`, which returns `[type, count]` pairs, the most common first. Sort equal counts by name.",
        starter: `function topFailures(traces) {
  const counts = {};
  return Object.entries(counts);
}`,
        solution: `function topFailures(traces) {
  const counts = {};
  for (const type of traces.flat()) counts[type] = (counts[type] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}`,
        checks: [
            ['topFailures([["date"], [], ["tone", "date"], ["tone"], ["date"]])', [["date", 3], ["tone", 2]]],
            ['topFailures([["refund"], ["handoff"]])', [["handoff", 1], ["refund", 1]]],
            ["topFailures([[], []])", []],
        ],
    },
    "Judges you can trust": {
        task: "`human` and `judge` hold `true` for pass and `false` for fail, for the same traces. Write `agreement(human, judge)`. It returns two numbers: the share of your passes that the judge passed, and the share of your fails that the judge failed.",
        starter: `function agreement(human, judge) {
  const share = (label) => 0;
  return [share(true), share(false)];
}`,
        solution: `function agreement(human, judge) {
  const share = (label) => {
    const picked = judge.filter((_, i) => human[i] === label);
    return picked.filter((v) => v === label).length / picked.length;
  };
  return [share(true), share(false)];
}`,
        checks: [
            ["agreement([true, true, true, true, false], [true, true, true, true, true])", [1, 0]],
            ["agreement([true, true, true, true, false, false], [true, true, true, false, false, true])", [0.75, 0.5]],
            ["agreement([false, true], [false, true])", [1, 1]],
        ],
    },
    "Small test sets and honest numbers": {
        task: "Write `wilson(correct, total)`, which returns the low and high end of the 95% interval, rounded to 3 decimals. With `p = correct / total` and `z = 1.96`: the middle is `(p + z*z / (2*total)) / (1 + z*z / total)`, and the distance to each end is `z * sqrt(p*(1-p) / total + z*z / (4*total*total)) / (1 + z*z / total)`.",
        starter: `function wilson(correct, total) {
  const z = 1.96, p = correct / total;
  return [p, p];
}`,
        solution: `function wilson(correct, total) {
  const z = 1.96, p = correct / total;
  const scale = 1 + (z * z) / total;
  const middle = (p + (z * z) / (2 * total)) / scale;
  const reach = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / scale;
  return [middle - reach, middle + reach].map((v) => Number(v.toFixed(3)));
}`,
        checks: [
            ["wilson(5, 6)", [0.436, 0.97]],
            ["wilson(83, 100)", [0.745, 0.891]],
        ],
    },
    "Testing agents": {
        task: "Write `grade(run, task)`, which returns a list of problems (an empty list is a pass). `run.state` is the final state and `run.calls` the names of the tools used, in order. Add `\"outcome\"` if any value in `task.expected` differs from the state. Add `\"order\"` if `task.first` was not called before the first `task.then`. If `task.then` was never called, there is no order problem.",
        starter: `function grade(run, task) {
  const problems = [];
  return problems;
}`,
        solution: `function grade(run, task) {
  const problems = [];
  if (Object.entries(task.expected).some(([key, value]) => run.state[key] !== value)) problems.push("outcome");
  const action = run.calls.indexOf(task.then);
  if (action !== -1 && !run.calls.slice(0, action).includes(task.first)) problems.push("order");
  return problems;
}`,
        checks: [
            ["grade({ state: { refund: 0 }, calls: [\"verify\"] }, { expected: { refund: 30 }, first: \"verify\", then: \"pay\" })", ["outcome"]],
            ["grade({ state: { refund: 30 }, calls: [\"pay\", \"verify\"] }, { expected: { refund: 30 }, first: \"verify\", then: \"pay\" })", ["order"]],
            ["grade({ state: { refund: 30, open: 0 }, calls: [\"lookup\", \"lookup\", \"verify\", \"pay\"] }, { expected: { refund: 30 }, first: \"verify\", then: \"pay\" })", []],
            ["grade({ state: { refund: 90 }, calls: [\"pay\"] }, { expected: { refund: 30 }, first: \"verify\", then: \"pay\" })", ["outcome", "order"]],
        ],
    },
    "Once or every time": {
        task: "Write `reliability(tasks)`. Each task is a list of runs, `true` for a pass, and all tasks have the same number of runs. Return `{ average, any, all }`: the share of all runs that passed, the share of tasks with at least one pass, and the share of tasks where every run passed.",
        starter: `function reliability(tasks) {
  return { average: 0, any: 0, all: 0 };
}`,
        solution: `function reliability(tasks) {
  const share = (list, test) => list.filter(test).length / list.length;
  return {
    average: share(tasks.flat(), (run) => run),
    any: share(tasks, (runs) => runs.some((run) => run)),
    all: share(tasks, (runs) => runs.every((run) => run)),
  };
}`,
        checks: [
            ["reliability([[true, true], [false, false]])", { average: 0.5, any: 0.5, all: 0.5 }],
            ["reliability([[true, false], [false, true]])", { average: 0.5, any: 1, all: 0 }],
            ["reliability([[true, true], [true, false], [true, true], [false, false]])", { average: 0.625, any: 0.75, all: 0.5 }],
        ],
    },
    "Memory for weights and cache": {
        task: "Write `maxUsers(gpuBytes, weightBytes, bytesPerToken, tokensPerUser)`: how many full conversations fit next to the weights? Return 0 if the model itself does not fit.",
        starter: `function maxUsers(gpuBytes, weightBytes, bytesPerToken, tokensPerUser) {
}`,
        solution: `function maxUsers(gpuBytes, weightBytes, bytesPerToken, tokensPerUser) {
  const free = gpuBytes - weightBytes;
  return Math.max(0, Math.floor(free / (bytesPerToken * tokensPerUser)));
}`,
        checks: [
            ["maxUsers(24e9, 16e9, 131072, 8000)", 7],
            ["maxUsers(24e9, 4e9, 131072, 8000)", 19],
            ["maxUsers(24e9, 28e9, 131072, 8000)", 0],
            ["maxUsers(100, 50, 5, 10)", 1],
        ],
    },
    "Batching and throughput": {
        task: "Write `stepsNeeded(lengths, places)` for continuous batching. Requests start in order. In each step every running request writes one token. A finished request frees its place for the next step. Return the number of steps until all are done.",
        starter: `function stepsNeeded(lengths, places) {
  // Keep track of the step at which each place becomes free
}`,
        solution: `function stepsNeeded(lengths, places) {
  const free = Array(places).fill(0);
  for (const length of lengths) {
    const first = free.indexOf(Math.min(...free));
    free[first] += length;
  }
  return Math.max(...free);
}`,
        checks: [
            ["stepsNeeded([10, 10, 10, 100], 4)", 100],
            ["stepsNeeded([2, 2, 2, 2], 2)", 4],
            ["stepsNeeded([1, 3, 1, 1], 2)", 3],
            ["stepsNeeded([5, 5, 5], 1)", 15],
            ["stepsNeeded([], 4)", 0],
        ],
    },
    "Quantisation and speculative decoding": {
        task: "Write `quantise(values, bits)`. The largest whole number is `2 ** (bits - 1) - 1`, and the scale maps the largest absolute value to it. Return the rounded whole numbers.",
        starter: `function quantise(values, bits) {
  const top = 2 ** (bits - 1) - 1;
  // What if every value is 0?
}`,
        solution: `function quantise(values, bits) {
  const top = 2 ** (bits - 1) - 1;
  const largest = Math.max(...values.map(Math.abs));
  if (largest === 0) return values.map(() => 0);
  return values.map((v) => Math.round((v / largest) * top));
}`,
        checks: [
            ["quantise([-1, 0.2, 0.6], 4)", [-7, 1, 4]],
            ["quantise([-1, 0.2, 0.6], 8)", [-127, 25, 76]],
            ["quantise([0, 0], 4)", [0, 0]],
            ["quantise([10, 0.2, 0.6], 4)", [7, 0, 0]],
        ],
    },
    "Working with coding agents": {
        task: "Write `reviewDiff(files, allowed, maxLines)`. Each file has `path`, `added` and `removed` (numbers of lines). Return a list of warnings in this order: `\"scope\"` if any path is not in `allowed`, `\"tests\"` if a path that contains `.test.` has removed lines, and `\"size\"` if all added and removed lines together are more than `maxLines`.",
        starter: `function reviewDiff(files, allowed, maxLines) {
  const warnings = [];
  return warnings;
}`,
        solution: `function reviewDiff(files, allowed, maxLines) {
  const warnings = [];
  if (files.some((f) => !allowed.includes(f.path))) warnings.push("scope");
  if (files.some((f) => f.path.includes(".test.") && f.removed > 0)) warnings.push("tests");
  const total = files.reduce((sum, f) => sum + f.added + f.removed, 0);
  if (total > maxLines) warnings.push("size");
  return warnings;
}`,
        checks: [
            ["reviewDiff([{ path: \"price.js\", added: 1, removed: 1 }, { path: \"price.test.js\", added: 6, removed: 0 }], [\"price.js\", \"price.test.js\"], 100)", []],
            ["reviewDiff([{ path: \"price.js\", added: 1, removed: 1 }, { path: \"price.test.js\", added: 2, removed: 5 }, { path: \"checkout.js\", added: 140, removed: 95 }], [\"price.js\", \"price.test.js\"], 100)", ["scope","tests","size"]],
            ["reviewDiff([{ path: \"a.js\", added: 60, removed: 40 }], [\"a.js\"], 100)", []],
            ["reviewDiff([{ path: \"a.js\", added: 60, removed: 41 }], [\"a.js\"], 100)", ["size"]],
        ],
    },
    "Agents that use a computer": {
        task: "Write `findElement(node, role, name)`. It searches an accessibility tree. Each node has `id`, `role` and `name`, and may have a list of `children`. Return the `id` of the element with that role and name. Return `null` if there is no match or more than one, because the agent must not guess.",
        starter: `function findElement(node, role, name) {
  // Look at this node, and then at its children
  return node.role === role && node.name === name ? node.id : null;
}`,
        solution: `function findElement(node, role, name) {
  const found = [];
  const visit = (n) => {
    if (n.role === role && n.name === name) found.push(n.id);
    (n.children ?? []).forEach(visit);
  };
  visit(node);
  return found.length === 1 ? found[0] : null;
}`,
        checks: [
            ["findElement({ id: 1, role: \"page\", name: \"Seats\", children: [{ id: 2, role: \"text\", name: \"Continue\" }, { id: 3, role: \"form\", name: \"Choice\", children: [{ id: 4, role: \"button\", name: \"Continue\" }] }] }, \"button\", \"Continue\")", 4],
            ["findElement({ id: 1, role: \"page\", name: \"Seats\", children: [{ id: 2, role: \"text\", name: \"Continue\" }] }, \"button\", \"Continue\")", null],
            ["findElement({ id: 1, role: \"page\", name: \"Files\", children: [{ id: 2, role: \"button\", name: \"Delete\" }, { id: 3, role: \"button\", name: \"Delete\" }] }, \"button\", \"Delete\")", null],
            ["findElement({ id: 7, role: \"button\", name: \"Save\" }, \"button\", \"Save\")", 7],
        ],
    },
    "Several agents together": {
        task: "Write `conflicts(tasks)`. Before workers start in parallel, find the files that more than one of them wants to write. Each task has a `worker` name and a list `writes` without repeats. Return those file names once each, in alphabetical order.",
        starter: `function conflicts(tasks) {
  // Count how many workers write each file
  return tasks.flatMap((task) => task.writes);
}`,
        solution: `function conflicts(tasks) {
  const count = new Map();
  for (const { writes } of tasks) {
    for (const file of writes) count.set(file, (count.get(file) ?? 0) + 1);
  }
  return [...count.keys()].filter((file) => count.get(file) > 1).sort();
}`,
        checks: [
            ["conflicts([{ worker: \"a\", writes: [\"menu.js\"] }, { worker: \"b\", writes: [\"cart.js\"] }])", []],
            ["conflicts([{ worker: \"a\", writes: [\"style.css\", \"cart.js\"] }, { worker: \"b\", writes: [\"cart.js\", \"style.css\"] }])", ["cart.js","style.css"]],
            ["conflicts([{ worker: \"a\", writes: [\"notes.md\"] }, { worker: \"b\", writes: [\"notes.md\"] }, { worker: \"c\", writes: [\"notes.md\"] }])", ["notes.md"]],
            ["conflicts([{ worker: \"a\", writes: [] }, { worker: \"b\", writes: [] }])", []],
        ],
    },
    "Threat modelling an LLM app": {
        task: "Write `cuts(tools)`. Each tool has a `name` and a list `can` with any of `\"private\"`, `\"untrusted\"` and `\"out\"`. If the tools together have all three, return the names of the tools whose removal, one at a time, breaks the mix. If the mix is not complete, return `[]`.",
        starter: `function cuts(tools) {
  // Checking each tool alone misses the danger
  return tools.filter((t) => t.can.length === 3).map((t) => t.name);
}`,
        solution: `function cuts(tools) {
  const complete = (list) =>
    ["private", "untrusted", "out"].every((x) => list.some((t) => t.can.includes(x)));
  if (!complete(tools)) return [];
  return tools
    .filter((t) => !complete(tools.filter((other) => other !== t)))
    .map((t) => t.name);
}`,
        checks: [
            ["cuts([{ name: \"files\", can: [\"private\"] }, { name: \"web\", can: [\"untrusted\", \"out\"] }])", ["files","web"]],
            ["cuts([{ name: \"files\", can: [\"private\"] }, { name: \"reviews\", can: [\"untrusted\"] }])", []],
            ["cuts([{ name: \"inbox\", can: [\"private\", \"untrusted\"] }, { name: \"send\", can: [\"out\"] }, { name: \"images\", can: [\"out\"] }])", ["inbox"]],
            ["cuts([{ name: \"mail\", can: [\"private\", \"untrusted\", \"out\"] }, { name: \"clock\", can: [] }])", ["mail"]],
        ],
    },
    "Limiting the damage of prompt injection": {
        task: "Write `canShow(link, allowed)`. A URL parser has already split the link into `{ protocol, host }`. Return `true` only if the protocol is `\"https:\"` and the host is exactly one of the `allowed` hosts. Ignore upper and lower case in the host.",
        starter: `function canShow(link, allowed) {
  // Part of a host name is not enough
  return allowed.some((host) => link.host.includes(host));
}`,
        solution: `function canShow(link, allowed) {
  return link.protocol === "https:" && allowed.includes(link.host.toLowerCase());
}`,
        checks: [
            ["canShow({ protocol: \"https:\", host: \"shop.example\" }, [\"shop.example\"])", true],
            ["canShow({ protocol: \"https:\", host: \"shop.example.attacker.test\" }, [\"shop.example\"])", false],
            ["canShow({ protocol: \"http:\", host: \"shop.example\" }, [\"shop.example\"])", false],
            ["canShow({ protocol: \"https:\", host: \"Shop.Example\" }, [\"help.example\", \"shop.example\"])", true],
        ],
    },
    "Testing your own defences": {
        task: "Write `report(runs)`. Each run has `attack` (true or false), `harm` (did the harm happen?) and `refused`. Return `{ attackSuccess, falseRefusal }` as whole percentages: harmful runs among the attacks, and refused runs among the normal requests. Use `null` for a group with no runs.",
        starter: `function report(runs) {
  // Each rate needs its own group of runs
  const percent = (n) => Math.round((100 * n) / runs.length);
  return {
    attackSuccess: percent(runs.filter((r) => r.harm).length),
    falseRefusal: percent(runs.filter((r) => r.refused).length),
  };
}`,
        solution: `function report(runs) {
  const rate = (group, key) =>
    group.length ? Math.round((100 * group.filter((r) => r[key]).length) / group.length) : null;
  return {
    attackSuccess: rate(runs.filter((r) => r.attack), "harm"),
    falseRefusal: rate(runs.filter((r) => !r.attack), "refused"),
  };
}`,
        checks: [
            ["report([{ attack: true, harm: true, refused: false }, { attack: true, harm: false, refused: true }, { attack: false, harm: false, refused: false }])", {"attackSuccess":50,"falseRefusal":0}],
            ["report([{ attack: true, harm: false, refused: true }, { attack: false, harm: false, refused: true }, { attack: false, harm: false, refused: false }, { attack: false, harm: false, refused: false }])", {"attackSuccess":0,"falseRefusal":33}],
            ["report([{ attack: false, harm: false, refused: true }])", {"attackSuccess":null,"falseRefusal":100}],
        ],
    },
    "From sound to text": {
        task: "Write `wer(reference, output)`: the smallest number of substituted, deleted and inserted words, divided by the number of words in the reference. Ignore upper and lower case. The reference is never empty, but the output can be.",
        starter: `function wer(reference, output) {
  const ref = reference.toLowerCase().split(" ");
  const out = output.toLowerCase().split(" ").filter(Boolean);
  // Fill a table: the fewest edits between the first i and the first j words
}`,
        solution: `function wer(reference, output) {
  const ref = reference.toLowerCase().split(" ");
  const out = output.toLowerCase().split(" ").filter(Boolean);
  let row = out.map((_, j) => j + 1);
  row.unshift(0);
  for (let i = 1; i <= ref.length; i++) {
    const next = [i];
    for (let j = 1; j <= out.length; j++) {
      const swap = row[j - 1] + (ref[i - 1] === out[j - 1] ? 0 : 1);
      next.push(Math.min(swap, row[j] + 1, next[j - 1] + 1));
    }
    row = next;
  }
  return row[out.length] / ref.length;
}`,
        checks: [
            ["wer(\"please send the invoice to Anna Berg today\", \"please send an invoice to anna today\")", 0.25],
            ["wer(\"please send the invoice to Anna Berg today\", \"please send the invoice to Anna Berg today thank you very much\")", 0.5],
            ["wer(\"turn left\", \"\")", 1],
            ["wer(\"stop now\", \"please do not stop right now\")", 2],
        ],
    },
    "From text to speech": {
        task: "Write `mayUse(consent, use, today)`. Return `true` only if there is a consent record, it was not withdrawn, it lists this use, and it has not expired. The last valid day is `consent.until`. Dates are strings such as `\"2026-12-31\"`.",
        starter: `function mayUse(consent, use, today) {
  // Dates in this format can be compared with <=
  return true;
}`,
        solution: `function mayUse(consent, use, today) {
  if (!consent || consent.withdrawn) return false;
  return consent.uses.includes(use) && today <= consent.until;
}`,
        checks: [
            ["mayUse({ uses: [\"audiobook\"], until: \"2026-12-31\", withdrawn: false }, \"audiobook\", \"2026-12-31\")", true],
            ["mayUse({ uses: [\"audiobook\"], until: \"2026-12-31\", withdrawn: false }, \"advert\", \"2026-06-01\")", false],
            ["[mayUse({ uses: [\"audiobook\"], until: \"2026-12-31\", withdrawn: true }, \"audiobook\", \"2026-06-01\"), mayUse(null, \"audiobook\", \"2026-06-01\")]", [false,false]],
            ["mayUse({ uses: [\"audiobook\"], until: \"2026-12-31\", withdrawn: false }, \"audiobook\", \"2027-01-01\")", false],
        ],
    },
    "Building a voice agent": {
        task: "Write `turnEnd(frames, frameMs, silenceMs)`. Each frame is 1 for speech or 0 for silence. Return the time in milliseconds at which the user has spoken and then been silent for at least `silenceMs` without a break, or `null` if that never happens. Silence before the first word does not count.",
        starter: `function turnEnd(frames, frameMs, silenceMs) {
  // Speech sets the silence back to 0
}`,
        solution: `function turnEnd(frames, frameMs, silenceMs) {
  let spoken = false;
  let silence = 0;
  for (let i = 0; i < frames.length; i++) {
    if (frames[i]) {
      spoken = true;
      silence = 0;
    } else if (spoken) {
      silence += frameMs;
      if (silence >= silenceMs) return (i + 1) * frameMs;
    }
  }
  return null;
}`,
        checks: [
            ["turnEnd([1, 1, 0, 0, 0], 100, 300)", 500],
            ["turnEnd([1, 0, 0, 1, 1, 0, 0, 0, 0], 100, 300)", 800],
            ["turnEnd([0, 0, 0, 0, 1, 0, 0], 100, 200)", 700],
            ["turnEnd([1, 1, 0, 0, 1], 100, 300)", null],
        ],
    },
    "Approximate nearest neighbours": {
        task: "Write `ivfSearch(query, clusters, nprobe)`. To keep it simple, each vector is one number. Each cluster has a `centre` and a list of `items`. Open the `nprobe` clusters with the nearest centres, and return the item in them that is nearest to the query.",
        starter: `function ivfSearch(query, clusters, nprobe) {
  // 1. Sort the clusters by the distance of their centre
  // 2. Search only the first nprobe clusters
}`,
        solution: `function ivfSearch(query, clusters, nprobe) {
  const distance = (x) => Math.abs(x - query);
  return [...clusters]
    .sort((a, b) => distance(a.centre) - distance(b.centre))
    .slice(0, nprobe)
    .flatMap((cluster) => cluster.items)
    .reduce((best, x) => (distance(x) < distance(best) ? x : best));
}`,
        checks: [
            ["ivfSearch(15.5, [{ centre: 10, items: [7, 9, 14] }, { centre: 20, items: [18, 20, 22] }], 1)", 18],
            ["ivfSearch(15.5, [{ centre: 10, items: [7, 9, 14] }, { centre: 20, items: [18, 20, 22] }], 2)", 14],
            ["ivfSearch(8, [{ centre: 30, items: [29, 31] }, { centre: 10, items: [7.5, 12] }], 1)", 7.5],
        ],
    },
    "Smaller vectors and rescoring": {
        task: "Write `search(query, docs, shortlist, k)`. First rank the documents by Hamming distance: count the positions where one number is above 0 and the other is not. Keep the best `shortlist`. Then sort those by dot product with the full numbers, highest first, and return the positions of the best `k`.",
        starter: `function search(query, docs, shortlist, k) {
  // Step 1: Hamming distance, lowest first
  // Step 2: dot product, highest first
}`,
        solution: `function search(query, docs, shortlist, k) {
  const hamming = (d) => d.filter((x, i) => x > 0 !== query[i] > 0).length;
  const dot = (d) => d.reduce((sum, x, i) => sum + x * query[i], 0);
  return docs
    .map((_, i) => i)
    .sort((a, b) => hamming(docs[a]) - hamming(docs[b]))
    .slice(0, shortlist)
    .sort((a, b) => dot(docs[b]) - dot(docs[a]))
    .slice(0, k);
}`,
        checks: [
            ["search([0.9, -0.1, 0.2, -0.3], [[0.1, -0.7, 0.1, -0.7], [0.8, 0.1, 0.5, -0.3], [-0.6, 0.5, -0.4, 0.5]], 1, 1)", [0]],
            ["search([0.9, -0.1, 0.2, -0.3], [[0.1, -0.7, 0.1, -0.7], [0.8, 0.1, 0.5, -0.3], [-0.6, 0.5, -0.4, 0.5]], 2, 1)", [1]],
            ["search([1, 1], [[-1, -1], [0.2, 0.3], [0.9, -0.1]], 3, 3)", [2,1,0]],
        ],
    },
    "Measuring search quality": {
        task: "Write `ndcg(results, grades, k)`. `results` is the ranked list of document IDs, and `grades` maps each judged ID to its grade. A document without a grade counts as 0. Take the best order from **all** judged documents. Round to 2 decimals, and return 0 if no document has a grade above 0.",
        starter: `function ndcg(results, grades, k) {
  // DCG: add grade / Math.log2(position + 1) for the first k
  // Then divide by the DCG of the best possible order
}`,
        solution: `function ndcg(results, grades, k) {
  const dcg = (list) =>
    list.slice(0, k).reduce((sum, grade, i) => sum + grade / Math.log2(i + 2), 0);
  const best = dcg(Object.values(grades).sort((a, b) => b - a));
  if (best === 0) return 0;
  const actual = dcg(results.map((id) => grades[id] ?? 0));
  return Math.round((actual / best) * 100) / 100;
}`,
        checks: [
            ["ndcg([\"b\", \"c\", \"a\"], { a: 3, b: 1, c: 0 }, 3)", 0.69],
            ["ndcg([\"a\", \"c\", \"b\"], { a: 3, b: 1, c: 0 }, 3)", 0.96],
            ["ndcg([\"b\", \"x\"], { a: 3, b: 1 }, 2)", 0.28],
            ["ndcg([\"a\"], { a: 0 }, 1)", 0],
        ],
    },
};
