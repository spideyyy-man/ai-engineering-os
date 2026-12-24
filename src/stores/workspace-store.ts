import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OutputLine } from "@/lib/js-runner";

export const PROJECT_TYPES = ["Mini project", "Production", "Research", "Open source"] as const;
export const PROJECT_STATUSES = ["Idea", "Building", "Shipped"] as const;

export interface Project {
    id: string;
    title: string;
    description: string;
    type: (typeof PROJECT_TYPES)[number];
    status: (typeof PROJECT_STATUSES)[number];
    tags: string[];
    link: string;
}

export interface CodeFile {
    name: string;
    content: string;
}

export interface Cell {
    id: string;
    type: "code" | "markdown";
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

    /** Exercise code in progress, by lesson title. */
    drafts: Record<string, string>;
    saveDraft: (title: string, code: string) => void;

    cells: Cell[];
    addCell: (type: Cell["type"]) => void;
    updateCell: (id: string, patch: Partial<Cell>) => void;
    moveCell: (id: string, by: 1 | -1) => void;
    removeCell: (id: string) => void;
}

const STARTER_PROJECTS: Project[] = [
    { id: "starter-search", title: "Semantic search over your notes", description: "Embed your own notes and build a search box that finds them by meaning.", type: "Mini project", status: "Idea", tags: ["Embeddings"], link: "" },
    { id: "starter-rag", title: "Support bot with citations", description: "Answer questions from a product manual, cite the source and measure recall@k.", type: "Production", status: "Idea", tags: ["RAG", "Evals"], link: "" },
    { id: "starter-lora", title: "LoRA from scratch", description: "Add low-rank adapters to a small transformer and compare them with full fine-tuning.", type: "Research", status: "Idea", tags: ["LoRA"], link: "" },
];

const STARTER_FILES: CodeFile[] = [
    {
        name: "softmax.js",
        content: `// Turn scores into probabilities. Lower temperature = sharper.
function softmax(scores, temperature = 1) {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp((s - max) / temperature));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => +(e / total).toFixed(3));
}

for (const t of [0.5, 1, 2]) {
  console.log("temperature", t, softmax([2, 1, 0.1], t));
}
`,
    },
    {
        name: "gradient-descent.js",
        content: `// Fit y = w * x + b with gradient descent.
const data = [[1, 3], [2, 5], [3, 7], [4, 9]]; // y = 2x + 1
let w = 0;
let b = 0;
const rate = 0.05;

for (let step = 0; step <= 1000; step++) {
  let dw = 0, db = 0, loss = 0;
  for (const [x, y] of data) {
    const error = w * x + b - y;
    loss += error ** 2 / data.length;
    dw += (2 * error * x) / data.length;
    db += (2 * error) / data.length;
  }
  if (step % 250 === 0) console.log(\`step \${step}: loss \${loss.toFixed(4)}, w \${w.toFixed(2)}, b \${b.toFixed(2)}\`);
  w -= rate * dw;
  b -= rate * db;
}
`,
    },
];

const STARTER_CELLS: Cell[] = [
    { id: "intro", type: "markdown", source: "## Cosine similarity\n\nTwo vectors that point the same way score **1**. Run the cells in order with `Shift+Enter`.", output: [] },
    { id: "define", type: "code", source: "const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);\nconst cosine = (a, b) => dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));", output: [] },
    { id: "use", type: "code", source: "console.log(\"same direction:\", cosine([1, 2], [2, 4]));\ncosine([1, 0], [0, 1])", output: [] },
];

/** The learner's own projects, code files and notebook, saved in this browser. */
export const useWorkspaceStore = create<WorkspaceState>()(
    persist(
        (set) => ({
            projects: STARTER_PROJECTS,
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
            saveDraft: (title, code) => set((s) => ({ drafts: { ...s.drafts, [title]: code } })),

            cells: STARTER_CELLS,
            addCell: (type) =>
                set((s) => ({ cells: [...s.cells, { id: crypto.randomUUID(), type, source: "", output: [] }] })),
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
        { name: "aios-workspace" }
    )
);
