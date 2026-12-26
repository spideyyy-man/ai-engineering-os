import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PROJECT_TYPES } from "@/lib/content/types";
import type { OutputLine } from "@/lib/js-runner";
import { migrateWorkspace } from "@/lib/migrate";

export { PROJECT_TYPES };
export const PROJECT_STATUSES = ["Idea", "Building", "Shipped"] as const;

export interface Project {
    id: string;
    title: string;
    description: string;
    type: (typeof PROJECT_TYPES)[number];
    status: (typeof PROJECT_STATUSES)[number];
    tags: string[];
    link: string;
    /** ID of the guided project this came from, and the steps finished so far. */
    guide?: string;
    steps?: number[];
}

export interface CodeFile {
    name: string;
    content: string;
}

export interface Cell {
    id: string;
    type: "code" | "markdown";
    /** Code cells without it are JavaScript, from before the notebook used Python. */
    language?: "python";
    source: string;
    output: OutputLine[];
}

interface WorkspaceState {
    projects: Project[];
    addProject: (project: Omit<Project, "id">) => void;
    updateProject: (id: string, patch: Partial<Project>) => void;
    removeProject: (id: string) => void;

    files: CodeFile[];
    saveFile: (name: string, content: string) => void;
    removeFile: (name: string) => void;

    /** Exercise code in progress, by "course/lesson". */
    drafts: Record<string, string>;
    saveDraft: (lessonId: string, code: string) => void;

    cells: Cell[];
    addCell: (type: Cell["type"]) => void;
    updateCell: (id: string, patch: Partial<Cell>) => void;
    moveCell: (id: string, by: 1 | -1) => void;
    removeCell: (id: string) => void;
}

const STARTER_FILES: CodeFile[] = [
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
];

const STARTER_CELLS: Cell[] = [
    { id: "intro", type: "markdown", source: "## Cosine similarity\n\nTwo vectors that point the same way score **1**. Run the cells in order with `Shift+Enter`.", output: [] },
    { id: "define", type: "code", language: "python", source: "import math\n\ndef dot(a, b):\n    return sum(x * y for x, y in zip(a, b))\n\ndef cosine(a, b):\n    return dot(a, b) / math.sqrt(dot(a, a) * dot(b, b))", output: [] },
    { id: "use", type: "code", language: "python", source: "print(\"same direction:\", cosine([1, 2], [2, 4]))\ncosine([1, 0], [0, 1])", output: [] },
];

/** The learner's own projects, code files and notebook, saved in this browser. */
export const useWorkspaceStore = create<WorkspaceState>()(
    persist(
        (set) => ({
            projects: [],
            addProject: (project) => set((s) => ({ projects: [{ ...project, id: crypto.randomUUID() }, ...s.projects] })),
            updateProject: (id, patch) =>
                set((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
            removeProject: (id) => set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),

            files: STARTER_FILES,
            saveFile: (name, content) =>
                set((s) => ({
                    files: s.files.some((f) => f.name === name)
                        ? s.files.map((f) => (f.name === name ? { name, content } : f))
                        : [...s.files, { name, content }],
                })),
            removeFile: (name) => set((s) => ({ files: s.files.filter((f) => f.name !== name) })),

            drafts: {},
            saveDraft: (lessonId, code) => set((s) => ({ drafts: { ...s.drafts, [lessonId]: code } })),

            cells: STARTER_CELLS,
            addCell: (type) =>
                set((s) => ({ cells: [...s.cells, { id: crypto.randomUUID(), type, ...(type === "code" && { language: "python" }), source: "", output: [] }] })),
            updateCell: (id, patch) =>
                set((s) => ({ cells: s.cells.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
            moveCell: (id, by) =>
                set((s) => {
                    const from = s.cells.findIndex((c) => c.id === id);
                    const to = from + by;
                    if (from < 0 || to < 0 || to >= s.cells.length) return s;
                    return { cells: s.cells.toSpliced(from, 1).toSpliced(to, 0, s.cells[from]) };
                }),
            removeCell: (id) => set((s) => ({ cells: s.cells.filter((c) => c.id !== id) })),
        }),
        { name: "aios-workspace", version: 1, migrate: (saved) => migrateWorkspace(saved) as unknown as WorkspaceState }
    )
);
