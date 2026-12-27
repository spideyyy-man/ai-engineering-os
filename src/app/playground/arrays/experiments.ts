export interface ArrayExperiment {
    title: string;
    code: string;
    /** To answer by changing the code. */
    question: string;
    answer: string;
    /** Changes to make with one click: what to replace in the code, and with what. Some are meant to fail. */
    tries: [from: string, to: string][];
}

export interface Idea {
    name: string;
    /** When to reach for it. */
    about: string;
    experiments: ArrayExperiment[];
}

/* Ready experiments, by idea. experiments.test.ts runs each one and all its changes. */
export const IDEAS: Idea[] = [
    {
        name: "Making",
        about: "Build an array from nothing, and give it a shape.",
        experiments: [
            {
                title: "Count, then fold",
                code: `import numpy as np

a = np.arange(12)
a, a.reshape(3, 4)`,
                question: "Which other shapes can hold these 12 numbers? What happens with a shape that cannot?",
                answer: "Any shape whose sides multiply to 12. Write -1 for one side and NumPy works it out. With 5 rows, 12 numbers do not fit, so you get a ValueError.",
                tries: [["reshape(3, 4)", "reshape(2, 6)"], ["reshape(3, 4)", "reshape(6, -1)"], ["reshape(3, 4)", "reshape(2, 2, 3)"], ["reshape(3, 4)", "reshape(5, 2)"]],
            },
            {
                title: "Even steps",
                code: `import numpy as np

np.linspace(-1, 1, 9)`,
                question: "How many numbers do you need for a step of exactly 0.5?",
                answer: "Five: -1, -0.5, 0, 0.5 and 1. linspace includes both ends, so 5 numbers make 4 steps. arange works the other way round: you choose the step, and the end is left out.",
                tries: [["1, 9)", "1, 4)"], ["1, 9)", "1, 5)"], ["linspace(-1, 1, 9)", "arange(-1, 1, 0.5)"]],
            },
            {
                title: "Start from a pattern",
                code: `import numpy as np

np.eye(6)`,
                question: "Can you move the line of ones up, or repeat a small pattern into a chessboard?",
                answer: "The k in eye moves the line: k=1 is one step above the diagonal. tile repeats a small array, here a 2 by 2 block, three times each way.",
                tries: [["eye(6)", "eye(6, k=2)"], ["eye(6)", "tri(6)"], ["eye(6)", "tile([[0, 1], [1, 0]], (3, 3))"]],
            },
        ],
    },
    {
        name: "Slicing",
        about: "Take out rows, columns and blocks by position.",
        experiments: [
            {
                title: "Rows and columns",
                code: `import numpy as np

a = np.arange(30).reshape(5, 6)
a, a[1:3, 2:5]`,
                question: "How do you take only the last column? And every second row?",
                answer: "a[:, -1] is the last column: a colon alone means everything along that axis. a[::2] takes every second row. One number in place of a slice also removes that axis, so the column comes back with one axis.",
                tries: [["a[1:3, 2:5]", "a[:, -1]"], ["a[1:3, 2:5]", "a[:, -1:]"], ["a[1:3, 2:5]", "a[::2]"], ["a[1:3, 2:5]", "a[::-1, ::-1]"]],
            },
            {
                title: "A slice is a window",
                code: `import numpy as np

a = np.zeros((4, 5))
part = a[1:3, 1:4]
part[:] = 7
a, part`,
                question: "The code only changes part. Why did a change too, and how do you stop that?",
                answer: "A slice does not copy. It looks at the same numbers in memory, so writing to it writes to a. Add .copy() when you want your own numbers.",
                tries: [["a[1:3, 1:4]", "a[1:3, 1:4].copy()"], ["part[:] = 7", "part[0] = 7"], ["part[:] = 7", "part += 7"]],
            },
            {
                title: "Pick by a list",
                code: `import numpy as np

a = np.arange(20).reshape(4, 5)
a, a[[3, 0, 0]]`,
                question: "What do you get from two lists, one for rows and one for columns?",
                answer: "Single cells, not a block: a[[0, 1, 2], [4, 3, 2]] takes (0, 4), (1, 3) and (2, 2). An embedding layer is the first form: a list of token numbers picks rows from a table.",
                tries: [["a[[3, 0, 0]]", "a[[0, 1, 2], [4, 3, 2]]"], ["a[[3, 0, 0]]", "a[:, [4, 0]]"], ["a[[3, 0, 0]]", "a[[4]]"]],
            },
        ],
    },
    {
        name: "Masks",
        about: "Choose by a condition, not by a position.",
        experiments: [
            {
                title: "Ask every cell",
                code: `import numpy as np

a = np.arange(-6, 6).reshape(3, 4)
a, a > 0, a[a > 0]`,
                question: "Why does the last array lose its rows and columns?",
                answer: "The cells that pass can lie anywhere, so in general they do not fill a rectangle. NumPy gives them back in one line, row by row. Use & for and, | for or, with brackets around each part.",
                tries: [["a > 0, a[a > 0]", "a % 2 == 0, a[a % 2 == 0]"], ["a > 0, a[a > 0]", "abs(a) < 3, a[abs(a) < 3]"], ["a > 0, a[a > 0]", "(a > -4) & (a < 2), a[(a > -4) & (a < 2)]"]],
            },
            {
                title: "Keep or replace",
                code: `import numpy as np

a = np.arange(-6, 6).reshape(3, 4)
a, np.where(a > 0, a, 0)`,
                question: "This is ReLU, a step inside many neural networks. Can you make a version that keeps a little of the negative side?",
                answer: "Replace the 0 with 0.1 * a. That is called leaky ReLU. where picks from the second value if the condition is true and from the third if it is false, cell by cell.",
                tries: [["where(a > 0, a, 0)", "where(a > 0, a, 0.1 * a)"], ["where(a > 0, a, 0)", "where(a > 0, 1, -1)"], ["where(a > 0, a, 0)", "clip(a, -2, 2)"]],
            },
            {
                title: "Hide the future",
                code: `import numpy as np

scores = np.ones((6, 6))
later = np.triu(scores, k=1) == 1
scores[later] = -5
scores`,
                question: "A language model must not look at later words. Which words can row 2 see? What changes with k=0?",
                answer: "Row 2 sees columns 0, 1 and 2: the words before it, and itself. With k=0 the diagonal is hidden too, so row 0 sees nothing at all.",
                tries: [["k=1", "k=0"], ["k=1", "k=3"], ["np.triu(scores, k=1)", "np.tril(scores, k=-1)"]],
            },
        ],
    },
    {
        name: "Axes",
        about: "Add up, average or find the largest, along one direction.",
        experiments: [
            {
                title: "Which way does it add?",
                code: `import numpy as np

a = np.arange(1, 13).reshape(3, 4)
a, a.sum(axis=0)`,
                question: "Before you run it: does axis=1 give 3 numbers or 4?",
                answer: "Three. The axis you name is the one that disappears: from (3, 4), axis=1 removes the 4 and leaves one sum for each row. keepdims=True keeps it with length 1.",
                tries: [["axis=0", "axis=1"], ["axis=0", "axis=1, keepdims=True"], ["sum(axis=0)", "max(axis=0)"], ["sum(axis=0)", "cumsum(axis=1)"]],
            },
            {
                title: "Swap the axes",
                code: `import numpy as np

a = np.arange(6).reshape(2, 3)
a, a.T, a.reshape(3, 2)`,
                question: "The last two have the same shape. Are they the same array?",
                answer: "No. .T turns rows into columns, so each number keeps its neighbours in the other direction. reshape reads the numbers in order and folds them again. Mixing them up gives no error, only wrong results.",
                tries: [["a.T, a.reshape(3, 2)", "a.T.reshape(2, 3)"], ["a.T, a.reshape(3, 2)", "a.T.ravel(), a.ravel()"], ["reshape(2, 3)", "reshape(1, 6)"]],
            },
            {
                title: "Three axes",
                code: `import numpy as np

# 2 sentences, 3 words each, 4 numbers per word
batch = np.arange(24).reshape(2, 3, 4)
batch, batch.mean(axis=1)`,
                question: "Which axis do you average over to get one vector for each sentence?",
                answer: "Axis 1, the words. (2, 3, 4) becomes (2, 4): one row of 4 numbers per sentence. Axis 0 would mix the sentences, and axis 2 would leave one number per word.",
                tries: [["axis=1", "axis=0"], ["axis=1", "axis=2"], ["axis=1", "axis=(1, 2)"]],
            },
        ],
    },
    {
        name: "Broadcasting",
        about: "Combine arrays of different shapes without a loop.",
        experiments: [
            {
                title: "Stretch a row",
                code: `import numpy as np

a = np.zeros((3, 4))
b = np.array([1, 2, 3, 4])
a, b, a + b`,
                question: "What must b look like to add a different number to each row, and not to each column?",
                answer: "A column with shape (3, 1). NumPy compares shapes from the right, and stretches a side of length 1. A plain list of 3 numbers has shape (3,), which meets the 4 and fails.",
                tries: [["[1, 2, 3, 4]", "[[1], [2], [3]]"], ["[1, 2, 3, 4]", "[1, 2, 3]"], ["[1, 2, 3, 4]", "[5]"]],
            },
            {
                title: "A row meets a column",
                code: `import numpy as np

row = np.arange(1, 7)
column = row.reshape(-1, 1)
column, row, column * row`,
                question: "Both have 6 numbers. Where do the 36 come from? What does + or == show?",
                answer: "Each side of length 1 stretches: (6, 1) and (6,) both become (6, 6), so every number meets every other. With == you see where they are equal, which is the diagonal.",
                tries: [["column * row", "column - row"], ["column * row", "column == row"], ["column * row", "column % row == 0"]],
            },
            {
                title: "Centre the columns",
                code: `import numpy as np

a = np.array([[1, 20, 300], [2, 30, 100], [3, 40, 500]])
a, a - a.mean(axis=0)`,
                question: "Try the same for the rows, with axis=1. Is the result right?",
                answer: "It runs and it is wrong. The three row means have shape (3,), so they line up with the columns. Add keepdims=True to keep them as a column of shape (3, 1).",
                tries: [["axis=0", "axis=1"], ["axis=0", "axis=1, keepdims=True"], ["a - a.mean(axis=0)", "(a - a.mean(axis=0)) / a.std(axis=0)"]],
            },
        ],
    },
    {
        name: "Random",
        about: "Draw numbers, and get the same ones again.",
        experiments: [
            {
                title: "The same luck twice",
                code: `import numpy as np

rng = np.random.default_rng(7)
rng.integers(0, 10, size=(4, 6))`,
                question: "Run it a few times. Then take the 7 out and run it again. What changed?",
                answer: "With a seed the numbers are the same on every run, so others can repeat your work. Without one they are new each time. A different seed gives a different set, which is again always the same.",
                tries: [["default_rng(7)", "default_rng()"], ["default_rng(7)", "default_rng(8)"], ["integers(0, 10, size=(4, 6))", "random((4, 6))"]],
            },
            {
                title: "The bell curve",
                code: `import numpy as np

rng = np.random.default_rng(0)
x = rng.normal(size=1000)
counts, edges = np.histogram(x, bins=12, range=(-3, 3))
counts`,
                question: "Where do most of the numbers fall? What happens with only 20 of them?",
                answer: "Near 0, in the middle, and fewer and fewer towards the ends. With 20 numbers the shape is hard to see: small samples mislead. uniform gives every bin about the same count.",
                tries: [["size=1000", "size=20"], ["size=1000", "size=100_000"], ["normal(size=1000)", "uniform(-3, 3, size=1000)"], ["normal(size=1000)", "normal(loc=1, scale=0.5, size=1000)"]],
            },
            {
                title: "Shuffle and choose",
                code: `import numpy as np

rng = np.random.default_rng(3)
a = np.arange(16).reshape(4, 4)
a, rng.permutation(a)`,
                question: "Did the numbers mix, or only the rows? How do you pick 6 numbers with no repeats?",
                answer: "Only the rows moved: each row is still in order. This is how a data set is shuffled without tearing examples apart. choice with replace=False picks without repeats.",
                tries: [["permutation(a)", "permutation(a, axis=1)"], ["permutation(a)", "permuted(a)"], ["permutation(a)", "choice(16, size=6, replace=False)"]],
            },
        ],
    },
    {
        name: "Matrices",
        about: "Linear algebra: multiply, transform and solve.",
        experiments: [
            {
                title: "Multiply two matrices",
                code: `import numpy as np

a = np.array([[1, 2, 0], [0, 1, 3]])
b = np.array([[1, 0], [2, 1], [0, 4]])
a, b, a @ b`,
                question: "Which row and which column make the bottom right number? When does @ fail?",
                answer: "Row 1 of a and column 1 of b: 0×0 + 1×1 + 3×4 = 13. The inner sides must be equal: (2, 3) @ (3, 2) works, and a @ a does not. a * b is another thing: cell by cell, so it needs shapes that match.",
                tries: [["a @ b", "b @ a"], ["a @ b", "a @ a"], ["a @ b", "a * b.T"]],
            },
            {
                title: "Turn the points",
                code: `import numpy as np

angle = np.radians(90)
turn = np.array([[np.cos(angle), -np.sin(angle)],
                 [np.sin(angle), np.cos(angle)]]).round(3)
points = np.array([[1, 2, 3], [0, 0, 1]])  # x above, y below
turn, points, turn @ points`,
                question: "What does half a turn do to every number? Which angle changes nothing?",
                answer: "180 degrees flips every sign. 360 degrees gives the points back, because the matrix becomes the identity: ones on the diagonal, zeros elsewhere.",
                tries: [["radians(90)", "radians(180)"], ["radians(90)", "radians(360)"], ["radians(90)", "radians(45)"]],
            },
            {
                title: "Keep the main part",
                code: `import numpy as np

a = np.add.outer(np.arange(6.0), np.arange(6.0))
a[2, 3] = 0
u, s, v = np.linalg.svd(a)
keep = 1
a, s, u[:, :keep] * s[:keep] @ v[:keep]`,
                question: "How many parts do you have to keep to get every number back exactly, the hole at (2, 3) too?",
                answer: "Three. The sums need two parts and the hole adds one more, so the first three values in s are above zero and the rest are not. LoRA rests on the same idea: a few parts can say most of what matters.",
                tries: [["keep = 1", "keep = 2"], ["keep = 1", "keep = 3"], ["a[2, 3] = 0", "a[2, 3] = 5"]],
            },
        ],
    },
    {
        name: "Pictures",
        about: "An image is an array too: rows, columns and colours.",
        experiments: [
            {
                title: "Paint with slices",
                code: `import numpy as np

picture = np.zeros((24, 24, 3))
picture[:, :] = [0.1, 0.2, 0.5]
picture[4:12, 4:12] = [1, 0.8, 0.2]
picture[16:, :] = [0.2, 0.6, 0.3]
picture`,
                question: "The three numbers are red, green and blue, from 0 to 1. Can you make the square red and move it to the right?",
                answer: "Change the colour to [1, 0, 0] and the second slice to 12:20. Rows come first, so the first slice moves things down and the second moves them right.",
                tries: [["[1, 0.8, 0.2]", "[1, 0, 0]"], ["[4:12, 4:12]", "[4:12, 12:20]"], ["picture[16:, :]", "picture[16::2, :]"]],
            },
            {
                title: "Draw a circle",
                code: `import numpy as np

y, x = np.mgrid[-1:1:40j, -1:1:40j]
distance = np.sqrt(x**2 + y**2)
distance < 0.8`,
                question: "There is no loop here. How would you get a ring? And soft edges?",
                answer: "A ring is two conditions at once: closer than 0.8 and further than 0.5. For soft edges, show a number and not a yes or no: 1 - distance fades out from the middle.",
                tries: [["distance < 0.8", "(distance < 0.8) & (distance > 0.5)"], ["distance < 0.8", "1 - distance"], ["distance < 0.8", "np.sin(12 * distance)"]],
            },
            {
                title: "Mix the colours",
                code: `import numpy as np

y, x = np.mgrid[0:1:32j, 0:1:32j]
red, green, blue = x, y, np.full((32, 32), 0.5)
np.stack([red, green, blue], axis=2)`,
                question: "Which corner is the brightest, and why? What does x * y do as the blue part?",
                answer: "The bottom right: there both x and y are 1, so red and green are full. Rows count downwards, so y grows towards the bottom. With x * y, blue is strong only where both are large.",
                tries: [["np.full((32, 32), 0.5)", "x * y"], ["= x, y,", "= 1 - x, y,"], ["= x, y,", "= np.sin(20 * x) > 0, np.sin(20 * y) > 0,"]],
            },
        ],
    },
];
