"use client";

import { useMemo } from "react";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import CodeMirror from "@uiw/react-codemirror";
import { cn } from "@/lib/utils";

const LOOK = EditorView.theme({
    "&": { backgroundColor: "transparent", color: "hsl(var(--foreground))", fontSize: "13px" },
    "&.cm-focused": { outline: "none" },
    ".cm-content": { fontFamily: "var(--font-mono)", padding: "12px 0", caretColor: "hsl(var(--foreground))" },
    ".cm-cursor": { borderLeftColor: "hsl(var(--foreground))" },
    ".cm-gutters": { backgroundColor: "transparent", color: "hsl(var(--foreground-muted))", border: "none", fontFamily: "var(--font-mono)" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
    "&.cm-focused .cm-activeLine, &.cm-focused .cm-activeLineGutter": { backgroundColor: "hsl(var(--foreground) / 0.04)" },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "hsl(var(--accent) / 0.25)" },
    ".cm-tooltip": { backgroundColor: "hsl(var(--surface))", border: "1px solid hsl(var(--border))" },
});

const COLORS = syntaxHighlighting(
    HighlightStyle.define([
        { tag: [t.keyword, t.operatorKeyword, t.controlKeyword], color: "hsl(var(--syntax-keyword))" },
        { tag: [t.string, t.special(t.string), t.regexp], color: "hsl(var(--syntax-string))" },
        { tag: [t.number, t.bool, t.null], color: "hsl(var(--syntax-number))" },
        { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))], color: "hsl(var(--syntax-function))" },
        { tag: t.comment, color: "hsl(var(--foreground-muted))", fontStyle: "italic" },
    ])
);

const LANGUAGES = { javascript: [javascript()], python: [python(), indentUnit.of("    ")] };

/** Tab keeps moving the focus, so keyboard users are never stuck; Ctrl/⌘+] indents. */
export default function CodeEditor({ value, onChange, onRun, label, language = "javascript", minHeight = "8rem", maxHeight, bare }: {
    value: string;
    onChange: (value: string) => void;
    /** Ctrl/⌘+Enter */
    onRun?: () => void;
    label: string;
    language?: keyof typeof LANGUAGES;
    minHeight?: string;
    /** Longer code scrolls inside the editor. */
    maxHeight?: string;
    /** Without a border, for inside a panel. */
    bare?: boolean;
}) {
    const extensions = useMemo(
        () => [
            ...LANGUAGES[language],
            LOOK,
            COLORS,
            EditorView.contentAttributes.of({ "aria-label": label }),
        ],
        [label, language]
    );
    return (
        <CodeMirror
            value={value}
            onChange={onChange}
            /* Not a CodeMirror keymap: a new onRun on every keystroke would set the editor up again. */
            onKeyDownCapture={(e) => {
                if (!onRun || e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
                e.preventDefault();
                onRun();
            }}
            extensions={extensions}
            theme="none"
            indentWithTab={false}
            minHeight={minHeight}
            maxHeight={maxHeight}
            basicSetup={{ foldGutter: false, autocompletion: false, highlightSelectionMatches: false }}
            className={cn("overflow-hidden focus-within:ring-2 focus-within:ring-ring", bare ? "focus-within:ring-inset" : "rounded-[var(--radius-md)] border border-border bg-surface")}
        />
    );
}
