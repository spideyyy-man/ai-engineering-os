import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PROJECT_TYPES } from "@/lib/content/types";
import { FILE_EXAMPLES, NOTEBOOK_EXAMPLES, type NotebookExample } from "@/components/labs/starters";
import type { ArrayView } from "@/lib/exercise";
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
    /** The NumPy arrays in the value, to draw. */
    arrays?: ArrayView[];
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
    addExample: (example: NotebookExample) => void;
    updateCell: (id: string, patch: Partial<Cell>) => void;
    moveCell: (id: string, by: 1 | -1) => void;
    removeCell: (id: string) => void;
}

const newCells = ({ note, code }: NotebookExample, id: string): Cell[] => [
    { id: `${id}-note`, type: "markdown", source: note, output: [] },
    ...code.map((source, i): Cell => ({ id: `${id}-${i}`, type: "code", language: "python", source, output: [] })),
];

/* Arrays larger than this are left out of what is saved: the browser gives a site only a few megabytes. */
const MAX_SAVED_VALUES = 600;

const forSaving = (cell: Cell): Cell =>
    (cell.arrays ?? []).reduce((sum, a) => sum + a.data.length, 0) > MAX_SAVED_VALUES ? { ...cell, arrays: undefined } : cell;

/** The learner's own projects, code files and notebook, saved in this browser. */
export const useWorkspaceStore = create<WorkspaceState>()(
    persist(
        (set) => ({
            projects: [],
            addProject: (project) => set((s) => ({ projects: [{ ...project, id: crypto.randomUUID() }, ...s.projects] })),
            updateProject: (id, patch) =>
                set((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
            removeProject: (id) => set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),

            files: FILE_EXAMPLES.slice(0, 3),
            saveFile: (name, content) =>
                set((s) => ({
                    files: s.files.some((f) => f.name === name)
                        ? s.files.map((f) => (f.name === name ? { name, content } : f))
                        : [...s.files, { name, content }],
                })),
            removeFile: (name) => set((s) => ({ files: s.files.filter((f) => f.name !== name) })),

            drafts: {},
            saveDraft: (lessonId, code) => set((s) => ({ drafts: { ...s.drafts, [lessonId]: code } })),

            cells: newCells(NOTEBOOK_EXAMPLES[0], "start"),
            addCell: (type) =>
                set((s) => ({ cells: [...s.cells, { id: crypto.randomUUID(), type, ...(type === "code" && { language: "python" }), source: "", output: [] }] })),
            addExample: (example) => set((s) => ({ cells: [...s.cells, ...newCells(example, crypto.randomUUID())] })),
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
        { name: "aios-workspace", version: 1, partialize: (s) => ({ ...s, cells: s.cells.map(forSaving) }), migrate: (saved) => migrateWorkspace(saved) as unknown as WorkspaceState }
    )
);
