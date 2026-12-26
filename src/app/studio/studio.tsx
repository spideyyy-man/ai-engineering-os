"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { EditorView } from "@codemirror/view";
import { Check, Circle, CircleAlert, Copy, Download, ExternalLink, Play } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { COURSE_FILES } from "@/lib/content/generated/files";
import { slugOf } from "@/lib/content/parse";
import { cn } from "@/lib/utils";
import { WIDGET_NAMES, WIDGETS } from "@/lib/widgets/names";
import { NEW_LESSON, useDraftStore } from "./draft-store";
import { testExercise, type ExerciseTest } from "./exercise-test";
import { bodyOf, checkLesson, hasExample, lessonPath, placeSnippet, proposal, titleOf } from "./lesson-file";
import { Preview } from "./preview";
import { SNIPPETS, widgetSnippet } from "./snippets";

const MarkdownEditor = dynamic(() => import("./markdown-editor"), {
    ssr: false,
    loading: () => <p className="p-4 text-sm text-foreground-muted">Loading the editor…</p>,
});

const PANE = "h-[70dvh] min-h-96 rounded-[var(--radius-lg)] border border-border bg-surface";
const TOUCH = "h-11 sm:h-9";
const END = "end";
const START = "start";

export function Studio() {
    /* The draft lives in the browser, so there is nothing to show before that. */
    const mounted = useMounted();
    return (
        <div className="space-y-5">
            <PageHeader title="Lesson studio" description="Write a lesson, see it as learners will, and propose it on GitHub. Your draft is saved in this browser." />
            {mounted ? <Workspace /> : <div className={PANE} />}
        </div>
    );
}

function Workspace() {
    const { source, course, after, set } = useDraftStore();
    const [side, setSide] = useState<"edit" | "preview">("edit");
    const view = useRef<EditorView>(null);
    const preview = useRef<HTMLElement>(null);
    const text = useDeferredValue(source);
    const { lesson, problem } = useMemo(() => checkLesson(text), [text]);
    const title = titleOf(text);
    const files = COURSE_FILES.find((c) => c.course === course)?.files ?? [];
    const titles = new Map(CATALOG.find((c) => c.slug === course)?.lessons.map((l) => [l.slug, l.title]));
    const { path, reason } = lessonPath(course, after, title);

    const insert = (snippet: string) => {
        const editor = view.current;
        if (!editor) return;
        const { at, insert } = placeSnippet(editor.state.doc.toString(), editor.state.selection.main.head, snippet);
        editor.dispatch({ changes: { from: at, insert }, selection: { anchor: at + 2, head: at + 2 + snippet.length }, scrollIntoView: true });
        editor.focus();
        /* Bring about the same place into view in the preview, once it shows the new text. */
        setTimeout(() => {
            const pane = preview.current;
            if (pane) pane.scrollTop = (at / editor.state.doc.length) * pane.scrollHeight - pane.clientHeight / 4;
        }, 400);
    };

    const goTo = (line: number) => {
        setSide("edit");
        /* On a phone the editor is hidden until the next frame. */
        requestAnimationFrame(() => {
            const editor = view.current;
            if (!editor || line > editor.state.doc.lines) return;
            const { from, to } = editor.state.doc.line(line);
            editor.dispatch({ selection: { anchor: from, head: to }, scrollIntoView: true });
            editor.focus();
        });
    };

    return (
        <>
            <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm text-foreground-muted">
                    Course
                    <Select className="mt-1 h-11 text-base text-foreground sm:h-9 sm:text-sm" value={course} onChange={(e) => set({ course: e.target.value, after: null })}>
                        {CATALOG.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                    </Select>
                </label>
                <label className="text-sm text-foreground-muted">
                    Position
                    <Select
                        className="mt-1 h-11 text-base text-foreground sm:h-9 sm:text-sm"
                        value={after === null ? END : after || START}
                        onChange={(e) => set({ after: e.target.value === END ? null : e.target.value === START ? "" : e.target.value })}
                    >
                        <option value={END}>At the end of the course</option>
                        <option value={START}>At the start of the course</option>
                        {files.slice(0, -1).map((file) => <option key={file} value={file}>After “{titles.get(slugOf(file)) ?? file}”</option>)}
                    </Select>
                </label>
            </div>

            <div role="status" className="flex min-h-11 flex-wrap items-center gap-x-3 text-sm">
                {problem ? (
                    <>
                        <p className="flex min-w-0 flex-1 basis-60 items-start gap-2 text-foreground">
                            <CircleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                            <span className="min-w-0 break-words">{problem.line && <strong className="font-semibold">Line {problem.line}: </strong>}{problem.message}</span>
                        </p>
                        {problem.line && <Button variant="outline" className={TOUCH} onClick={() => goTo(problem.line!)}>Go to line {problem.line}</Button>}
                    </>
                ) : (
                    <p className="flex items-center gap-2 text-foreground-muted"><Check aria-hidden className="h-4 w-4 text-success" /> No problems in the format.</p>
                )}
            </div>

            <div role="group" aria-label="Show" className="grid grid-cols-2 gap-1 rounded-[var(--radius-md)] bg-background-tertiary p-1 lg:hidden">
                {(["edit", "preview"] as const).map((s) => (
                    <button
                        key={s}
                        type="button"
                        aria-pressed={side === s}
                        onClick={() => setSide(s)}
                        className={cn("h-11 cursor-pointer rounded-[var(--radius-sm)] text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", side === s ? "bg-surface text-foreground shadow-xs" : "text-foreground-muted")}
                    >
                        {s === "edit" ? "Edit" : "Preview"}
                    </button>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <section aria-label="Editor" className={cn("min-w-0 flex-col", PANE, side === "edit" ? "flex" : "hidden lg:flex")}>
                    <div className="flex flex-wrap items-center gap-1 border-b border-border p-2">
                        <span className="px-1 text-sm text-foreground-muted">Insert</span>
                        {Object.entries(SNIPPETS).map(([name, snippet]) => (
                            <Button key={name} variant="ghost" size="sm" className="h-11 px-2 sm:h-8" onClick={() => insert(snippet)}>{name}</Button>
                        ))}
                        <Select
                            aria-label="Insert an interactive widget"
                            className="h-11 w-auto max-w-32 border-transparent bg-transparent px-1 text-xs font-medium sm:h-8"
                            value=""
                            onChange={(e) => insert(widgetSnippet(e.target.value))}
                        >
                            <option value="" disabled>Widget…</option>
                            {WIDGET_NAMES.map((name) => <option key={name} value={name}>{WIDGETS[name]}</option>)}
                        </Select>
                    </div>
                    <div className="min-h-0 flex-1 overflow-hidden rounded-b-[var(--radius-lg)] focus-within:ring-2 focus-within:ring-inset focus-within:ring-ring">
                        <MarkdownEditor value={source} onChange={(value) => set({ source: value })} onReady={(editor) => (view.current = editor)} />
                    </div>
                </section>
                <section
                    ref={preview}
                    aria-label="Preview"
                    tabIndex={0}
                    className={cn("min-w-0 overflow-y-auto p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6", PANE, side === "preview" ? "block" : "hidden lg:block")}
                >
                    <Preview title={title} body={lesson?.body ?? bodyOf(text)} lesson={lesson} />
                </section>
            </div>

            <Finish
                source={source}
                path={path}
                reason={reason}
                exercise={lesson?.exercise}
                onReset={() => {
                    if (source === NEW_LESSON || window.confirm("Replace your draft with a new example lesson? This cannot be undone.")) set({ source: NEW_LESSON });
                }}
            />
        </>
    );
}

/** What has to be true before a lesson can be proposed, and the ways to take it out of the browser. */
function Finish({ source, path, reason, exercise, onReset }: {
    source: string;
    path?: string;
    reason?: string;
    exercise?: Parameters<typeof testExercise>[0];
    onReset: () => void;
}) {
    const [test, setTest] = useState<ExerciseTest & { of: string }>();
    const [testing, setTesting] = useState(false);
    const [message, setMessage] = useState("");
    /* A result counts only for the code it was made with. */
    const code = JSON.stringify(exercise && [exercise.starter, exercise.solution, exercise.checks]);
    const result = exercise && test?.of === code ? test : undefined;
    const example = hasExample(source);
    const ready = Boolean(path && exercise && result?.ok && !example);
    const link = path ? proposal(path, source) : undefined;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(source);
            return true;
        } catch {
            setMessage("The browser did not allow copying. Use the download instead.");
            return false;
        }
    };

    const download = () => {
        const url = URL.createObjectURL(new Blob([source], { type: "text/markdown" }));
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = path?.split("/").at(-1) ?? "lesson.md";
        anchor.click();
        URL.revokeObjectURL(url);
    };

    const steps: { done: boolean; failed?: boolean; text: React.ReactNode }[] = [
        { done: Boolean(exercise), text: exercise ? "The format is right." : "Fix the problem in the format, shown above the editor." },
        { done: !example, text: example ? "Replace the example with your own lesson, including the note at the top." : "The example text is gone." },
        {
            done: Boolean(result?.ok),
            failed: result && !result.ok,
            text: (
                <>
                    {result ? result.message : "Test the exercise: the solution must pass every check, and the starter code must not."}
                    {result && result.details.length > 0 && (
                        <span className="mt-1 block space-y-1 font-mono text-xs text-foreground-muted">
                            {result.details.map((d) => <span key={d} className="block break-words">{d}</span>)}
                        </span>
                    )}
                </>
            ),
        },
        { done: Boolean(path), text: path ? <>The file will be <code className="break-all font-mono text-[0.8125rem]">{path}</code></> : reason },
    ];

    return (
        <section aria-labelledby="finish" className="max-w-3xl space-y-4 border-t border-border pt-5">
            <h2 id="finish" className="text-base font-semibold text-foreground">Before you propose it</h2>
            <ul className="space-y-2.5 text-sm text-foreground">
                {steps.map(({ done, failed, text }, i) => (
                    <li key={i} className="flex gap-2.5">
                        {done ? <Check aria-label="Done" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                            : failed ? <CircleAlert aria-label="Not right yet" className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                                : <Circle aria-label="To do" className="mt-0.5 h-4 w-4 shrink-0 text-foreground-muted" />}
                        <span className="min-w-0">{text}</span>
                    </li>
                ))}
            </ul>
            <div className="flex flex-wrap gap-2">
                {ready && link?.complete ? (
                    <Button asChild className={TOUCH}><a href={link.url} target="_blank" rel="noopener noreferrer">Propose on GitHub <ExternalLink className="h-3.5 w-3.5" /></a></Button>
                ) : (
                    <Button
                        className={TOUCH}
                        disabled={!ready}
                        onClick={async () => {
                            /* Open the page at once: after waiting, browsers treat it as a pop-up. */
                            const copying = copy();
                            window.open(link!.url, "_blank", "noopener");
                            if (await copying) setMessage("The lesson is copied. Paste it into the empty file on GitHub.");
                        }}
                    >
                        {ready ? "Copy and open GitHub" : "Propose on GitHub"} <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                )}
                <Button
                    variant="outline"
                    className={TOUCH}
                    disabled={!exercise || testing}
                    onClick={async () => {
                        setTesting(true);
                        setTest({ ...(await testExercise(exercise!)), of: code });
                        setTesting(false);
                    }}
                >
                    <Play className="h-3.5 w-3.5" /> {testing ? "Testing…" : "Test the exercise"}
                </Button>
                <Button variant="outline" className={TOUCH} onClick={async () => (await copy()) && setMessage("Copied.")}><Copy className="h-3.5 w-3.5" /> Copy</Button>
                <Button variant="outline" className={TOUCH} onClick={download}><Download className="h-3.5 w-3.5" /> Download .md</Button>
                <Button variant="ghost" className={TOUCH} onClick={onReset}>Start again</Button>
            </div>
            <p role="status" className="text-sm text-foreground">{message}</p>
            <p className="text-sm text-foreground-muted">
                {ready && !link?.complete ? "This lesson is too long to fit in a link, so you paste it on GitHub yourself. " : ""}
                GitHub asks you to sign in, makes your own copy of the project, and leads you to a pull request. Someone reads it before it goes live. Suggest a question for the course quiz there too.
            </p>
        </section>
    );
}
