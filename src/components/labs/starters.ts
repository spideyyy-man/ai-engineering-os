/* Code to begin from, in the code lab and the notebook. The last line of a NumPy example is a value, so it is drawn. */

export const FILE_EXAMPLES: { name: string; content: string }[] = [
    {
        name: "attention.py",
        content: `# Every word shares out its attention over all words.
import numpy as np

words = ["the", "cat", "sat"]
vectors = np.array([
    [1.0, 0.0, 0.0],
    [0.0, 2.0, 1.0],
    [0.0, 1.0, 2.0],
])

scores = vectors @ vectors.T
exps = np.exp(scores - scores.max(axis=1, keepdims=True))
weights = exps / exps.sum(axis=1, keepdims=True)

for word, row in zip(words, weights):
    print(word, row.round(2))

scores, weights
`,
    },
    {
        name: "softmax.py",
        content: `# Turn scores into probabilities. Lower temperature = sharper.
import math


def softmax(scores, temperature=1.0):
    top = max(scores)
    exps = [math.exp((s - top) / temperature) for s in scores]
    total = sum(exps)
    return [round(e / total, 3) for e in exps]


for t in (0.5, 1, 2):
    print("temperature", t, softmax([2, 1, 0.1], t))
`,
    },
    {
        name: "gradient-descent.py",
        content: `# Fit y = w * x + b with gradient descent.
data = [(1, 3), (2, 5), (3, 7), (4, 9)]  # y = 2x + 1
w = b = 0.0
rate = 0.05

for step in range(1001):
    errors = [w * x + b - y for x, y in data]
    if step % 250 == 0:
        loss = sum(e**2 for e in errors) / len(data)
        print(f"step {step}: loss {loss:.4f}, w {w:.2f}, b {b:.2f}")
    dw = 2 * sum(e * x for e, (x, _) in zip(errors, data)) / len(data)
    db = 2 * sum(errors) / len(data)
    w -= rate * dw
    b -= rate * db
`,
    },
    {
        name: "edges.py",
        content: `# Find the edges of a shape by sliding a small filter over it.
import numpy as np

picture = np.zeros((10, 10))
picture[3:7, 3:7] = 1

edge = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]])

result = np.zeros((8, 8))
for row in range(8):
    for column in range(8):
        result[row, column] = (picture[row:row + 3, column:column + 3] * edge).sum()

picture, result
`,
    },
    {
        name: "nearest.py",
        content: `# Which stored vector is closest to the query?
import numpy as np

names = ["cat", "kitten", "car"]
stored = np.array([[0.9, 0.8, 0.1], [0.8, 0.9, 0.2], [0.1, 0.2, 0.9]])
query = np.array([1.0, 0.9, 0.1])

lengths = np.linalg.norm(stored, axis=1) * np.linalg.norm(query)
similarity = stored @ query / lengths
print("closest:", names[similarity.argmax()])

stored, query, similarity
`,
    },
];

export interface NotebookExample {
    title: string;
    note: string;
    code: string[];
}

export const NOTEBOOK_EXAMPLES: NotebookExample[] = [
    {
        title: "Centre a table",
        note: "## Centre each column of a table\n\nEach row is a person, each column a measurement. Models learn better when every column has mean 0 and spread 1. Run the cells in order with `Shift+Enter`, then change a number and run them again.",
        code: [
            "import numpy as np\n\n# Height in cm, weight in kg, age in years\npeople = np.array([\n    [160, 55, 24],\n    [172, 70, 31],\n    [181, 84, 45],\n    [168, 61, 38],\n])\npeople",
            "mean = people.mean(axis=0)\nspread = people.std(axis=0)\nmean, spread",
            "# (4, 3) minus (3,): the row of means is used for every person\nscaled = (people - mean) / spread\nscaled",
        ],
    },
    {
        title: "Attention in five lines",
        note: "## Attention in five lines\n\nEvery word scores every word. Softmax turns each row of scores into shares that add up to 1. The mask hides the words that come later.",
        code: [
            "import numpy as np\n\nrng = np.random.default_rng(0)\nwords = rng.normal(size=(5, 4)).round(1)  # 5 words, 4 numbers each\nwords",
            "scores = words @ words.T / np.sqrt(4)\nlater = np.triu(np.ones((5, 5), dtype=bool), k=1)\nmasked = np.where(later, -1e9, scores)\nlater",
            "exps = np.exp(masked - masked.max(axis=1, keepdims=True))\nweights = exps / exps.sum(axis=1, keepdims=True)\nweights, weights @ words",
        ],
    },
    {
        title: "Fit a line",
        note: "## Fit a line with matrices\n\nThe points come from `y = 2x + 1` with some noise. Can least squares find the 2 and the 1 again?",
        code: [
            "import numpy as np\n\nrng = np.random.default_rng(1)\nx = np.arange(6.0)\ny = 2 * x + 1 + rng.normal(scale=0.3, size=6)\nx, y",
            "# One column for x, one column of ones for the constant\ntable = np.stack([x, np.ones(6)], axis=1)\nanswer, *_ = np.linalg.lstsq(table, y)\nprint(\"slope and constant:\", answer.round(2))\ntable, table @ answer - y",
        ],
    },
];
