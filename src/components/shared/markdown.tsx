"use client";

import { isValidElement, memo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, Copy, Info, Lightbulb } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { LiveCode, LiveLesson } from "@/components/shared/live-code";
import { LessonCheck } from "@/components/shared/lesson-check";
import { Widget } from "@/components/widgets";
import { parseCheck, slugify } from "@/lib/content/parse";
import { cn } from "@/lib/utils";
import { isWidget, type WidgetName } from "@/lib/widgets/names";

const textOf = (node: React.ReactNode): string => {
    if (Array.isArray(node)) return node.map(textOf).join("");
    if (isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
    return typeof node === "string" || typeof node === "number" ? String(node) : "";
};

function CodeBlock({ language, code, children }: { language: string; code: string; children: React.ReactNode }) {
    const [copied, setCopied] = useState(false);
    return (
        <figure className="group overflow-hidden rounded-[var(--radius-md)] border border-border bg-background-secondary">
            <figcaption className="flex items-center justify-between border-b border-border py-1 pl-3 pr-1 text-xs text-foreground-muted">
                <span>{language || "text"}</span>
                <button
                    type="button"
                    onClick={async () => {
                        await navigator.clipboard.writeText(code);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                    }}
                    className="flex cursor-pointer items-center gap-1 rounded px-2 py-1.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied" : "Copy"}
                </button>
            </figcaption>
            <pre tabIndex={0} className="overflow-x-auto p-3 font-mono text-[0.8125rem] leading-relaxed text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring in-data-[size=lesson]:p-4 in-data-[size=lesson]:text-sm in-data-[size=lesson]:leading-relaxed">{children}</pre>
        </figure>
    );
}

const CALLOUTS = {
    NOTE: { icon: Info, label: "Note", style: "border-info bg-info-muted", text: "text-info" },
    TIP: { icon: Lightbulb, label: "Tip", style: "border-success bg-success-muted", text: "text-success" },
    WARNING: { icon: AlertTriangle, label: "Watch out", style: "border-warning bg-warning-muted", text: "text-warning" },
} as const;

/** `> [!NOTE]`, `> [!TIP]` and `> [!WARNING]` become callouts, as on GitHub. */
function Quote({ children }: { children?: React.ReactNode }) {
    const kind = textOf(children).trim().match(/^\[!(NOTE|TIP|WARNING)\]/)?.[1] as keyof typeof CALLOUTS | undefined;
    if (!kind) return <blockquote className="border-l-2 border-border-hover pl-4 italic">{children}</blockquote>;
    const { icon: Icon, label, style, text } = CALLOUTS[kind];
    const strip = (node: React.ReactNode): React.ReactNode => {
        if (Array.isArray(node)) return node.map(strip);
        if (typeof node === "string") return node.replace(/^\s*\[!\w+\]\s*/, "");
        return isValidElement<{ children?: React.ReactNode }>(node) && textOf(node).startsWith("[!") ? <p key={node.key}>{strip(node.props.children)}</p> : node;
    };
    return (
        <aside className={cn("space-y-1 rounded-[var(--radius-md)] border-l-4 px-4 py-3 text-foreground", style)}>
            <p className={cn("flex items-center gap-1.5 text-xs font-semibold in-data-[size=lesson]:text-sm", text)}><Icon className="h-4 w-4" /> {label}</p>
            {strip(children)}
        </aside>
    );
}

const heading = (Tag: "h2" | "h3") =>
    function Heading({ children }: { children?: React.ReactNode }) {
        return <Tag id={slugify(textOf(children))} className={cn("scroll-mt-20 font-semibold text-foreground", Tag === "h2" ? "pt-3 text-lg in-data-[size=lesson]:pt-6 in-data-[size=lesson]:text-2xl in-data-[size=lesson]:tracking-tight" : "pt-1 text-base in-data-[size=lesson]:pt-3 in-data-[size=lesson]:text-lg")}>{children}</Tag>;
    };

const COMPONENTS: Components = {
    h1: heading("h2"),
    h2: heading("h2"),
    h3: heading("h3"),
    ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-5">{children}</ul>,
    ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-5">{children}</ol>,
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
    code: ({ children, className }) =>
        className ? <code className={className}>{children}</code> : <code className="rounded bg-foreground/5 px-1 py-0.5 font-mono text-[0.85em] text-foreground [overflow-wrap:anywhere]">{children}</code>,
    blockquote: Quote,
    table: ({ children }) => <div tabIndex={0} role="region" aria-label="Table" className="overflow-x-auto"><table className="w-full text-left text-[0.9em]">{children}</table></div>,
    th: ({ children }) => <th scope="col" className="border-b border-border-hover py-2 pr-4 font-semibold text-foreground">{children}</th>,
    td: ({ children }) => <td className="border-b border-border py-2 pr-4 align-top">{children}</td>,
    a: ({ href = "", children }) =>
        href.startsWith("/") || href.startsWith("#") ? (
            <Link href={href} className="text-accent underline underline-offset-4">{children}</Link>
        ) : (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">{children}</a>
        ),
};

/**
 * Renders GitHub-flavoured Markdown, with callouts, ```check questions and ```python run blocks that the reader can run. HTML in the text is shown, not run.
 * `course` ties the answers to checks to the learner's review schedule; without it they are not saved.
 * `size="lesson"` is for long reading. Memoised, because rendering again would reset the questions inside.
 */
export const Markdown = memo(function Markdown({ children, className, course, size }: { children: string; className?: string; course?: string; size?: "lesson" }) {
    return (
        <LiveLesson><div data-size={size} className={cn(size === "lesson" ? "space-y-5 text-[1.0625rem] leading-[1.7] text-foreground/90" : "space-y-3 text-sm leading-relaxed text-foreground-muted", className)}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[[rehypeHighlight, { plainText: ["check"] }]]}
                components={{
                    ...COMPONENTS,
                    pre: ({ node, children: code }) => {
                        const props = isValidElement<{ className?: string; children?: React.ReactNode }>(code) ? code.props : {};
                        const language = props.className?.match(/language-(\S+)/)?.[1] ?? "";
                        const text = textOf(props.children).replace(/\n$/, "");
                        const child = node?.children[0];
                        const meta = child?.type === "element" ? (child.data as { meta?: string } | undefined)?.meta : undefined;
                        if (language === "python" && meta === "run") return <LiveCode code={text} />;
                        if (language === "check") {
                            try {
                                return <LessonCheck question={parseCheck(text)} course={course} />;
                            } catch {
                                /* Half-written in the studio: show the source. The compiler reports it for real lessons. */
                            }
                        }
                        if (language === "widget" && isWidget(text.trim())) return <Widget name={text.trim() as WidgetName} />;
                        /* The class makes the fence without a language look like a block, not inline code. */
                        return <CodeBlock language={language} code={text}>{props.className ? code : <code className="hljs">{props.children}</code>}</CodeBlock>;
                    },
                }}
            >
                {children}
            </ReactMarkdown>
        </div></LiveLesson>
    );
});
