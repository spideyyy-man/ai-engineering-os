"use client";

import { HighlightStyle, StreamLanguage, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import CodeMirror from "@uiw/react-codemirror";

/* Enough colour to see the parts of a lesson: headings, fences, callouts and the details at the top. */
const LESSON = StreamLanguage.define<{ fence: boolean; details: boolean; started: boolean }>({
    startState: () => ({ fence: false, details: false, started: false }),
    token(stream, state) {
        if (stream.sol()) {
            const line = stream.string;
            const styled =
                line === "---" ? "keyword"
                    : /^\s*```/.test(line) ? "keyword"
                        : state.fence ? null
                            : /^#{1,6} /.test(line) ? "heading"
                                : line.startsWith(">") ? "comment"
                                    : undefined;
            if (line === "---") state.details = !state.started;
            state.started = true;
            if (/^\s*```/.test(line)) state.fence = !state.fence;
            if (styled !== undefined) {
                stream.skipToEnd();
                return styled;
            }
            if (state.details && stream.match(/^\w+:/)) return "keyword";
            if (stream.match(/^\s*- \[[ xX]\]/) || stream.match(/^\s*- /)) return "keyword";
        }
        if (stream.match(/^\*\*[^*]+\*\*/)) return "strong";
        if (stream.match(/^`[^`]+`/)) return "string";
        stream.next();
        return null;
    },
});

const EXTENSIONS = [
    LESSON,
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({ "aria-label": "Lesson text", spellcheck: "true" }),
    EditorView.theme({
        "&": { backgroundColor: "transparent", color: "hsl(var(--foreground))", fontSize: "inherit", height: "100%" },
        "&.cm-focused": { outline: "none" },
        ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
        ".cm-content": { padding: "12px 0", caretColor: "hsl(var(--foreground))" },
        ".cm-cursor": { borderLeftColor: "hsl(var(--foreground))" },
        ".cm-gutters": { backgroundColor: "transparent", color: "hsl(var(--foreground-muted))", border: "none" },
        ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "hsl(var(--foreground) / 0.04)" },
        "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "hsl(var(--accent) / 0.25)" },
    }),
    syntaxHighlighting(
        HighlightStyle.define([
            { tag: t.heading, color: "hsl(var(--syntax-function))", fontWeight: "600" },
            { tag: t.keyword, color: "hsl(var(--syntax-keyword))" },
            { tag: t.string, color: "hsl(var(--syntax-string))" },
            { tag: t.strong, fontWeight: "600" },
            { tag: t.comment, color: "hsl(var(--foreground-muted))" },
        ])
    ),
];

/** Tab moves the focus on, so keyboard users are never stuck. */
export default function MarkdownEditor({ value, onChange, onReady }: { value: string; onChange: (value: string) => void; onReady: (view: EditorView) => void }) {
    return (
        <CodeMirror
            value={value}
            onChange={onChange}
            onCreateEditor={onReady}
            extensions={EXTENSIONS}
            theme="none"
            indentWithTab={false}
            height="100%"
            basicSetup={{ foldGutter: false, autocompletion: false, highlightSelectionMatches: false, bracketMatching: false, closeBrackets: false }}
            className="h-full text-base sm:text-[13px]"
        />
    );
}
