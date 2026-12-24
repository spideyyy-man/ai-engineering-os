import Link from "next/link";
import { cn } from "@/lib/utils";

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:\/|https?:\/\/)[^)\s]*\))/g;

const LISTS = [["ul", /^[-*] /, "list-disc"], ["ol", /^\d+\. /, "list-decimal"]] as const;

function inline(text: string) {
    return text.split(INLINE).map((part, i) => {
        if (part.startsWith("**") && part.length > 4) return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
        if (part.startsWith("`") && part.length > 2) {
            return <code key={i} className="rounded bg-foreground/5 px-1 py-0.5 font-mono text-[0.85em] text-foreground">{part.slice(1, -1)}</code>;
        }
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (link) return <Link key={i} href={link[2]} className="text-accent underline-offset-4 hover:underline">{link[1]}</Link>;
        return part;
    });
}

/**
 * Renders headings, lists, paragraphs, code blocks, bold, inline code and links.
 * shortcut: no tables or nesting; use a Markdown library when content needs them.
 */
export function Markdown({ children, className }: { children: string; className?: string }) {
    const blocks = children.split(/(```[\s\S]*?(?:```|$))/g).flatMap((part) =>
        part.startsWith("```") ? [part] : part.split(/\n\s*\n/).filter((block) => block.trim())
    );
    return (
        <div className={cn("space-y-3 text-sm leading-relaxed text-foreground-muted", className)}>
            {blocks.map((block, i) => {
                if (block.startsWith("```")) {
                    return (
                        <pre key={i} tabIndex={0} className="overflow-x-auto rounded-[var(--radius-md)] border border-border bg-background-secondary p-3 font-mono text-xs text-foreground">
                            {block.replace(/^```.*\n?/, "").replace(/\n?```$/, "")}
                        </pre>
                    );
                }
                const lines = block.trim().split("\n");
                const list = LISTS.find(([, marker]) => lines.every((line) => marker.test(line)));
                if (list) {
                    const [Tag, marker, style] = list;
                    return (
                        <Tag key={i} className={cn("space-y-1 pl-5", style)}>
                            {lines.map((line, j) => <li key={j}>{inline(line.replace(marker, ""))}</li>)}
                        </Tag>
                    );
                }
                const heading = lines[0].match(/^#{1,6} (.*)/);
                return (
                    <div key={i}>
                        {heading && <p role="heading" aria-level={3} className="text-base font-semibold text-foreground">{inline(heading[1])}</p>}
                        {(heading ? lines.slice(1) : lines).length > 0 && <p>{inline((heading ? lines.slice(1) : lines).join("\n"))}</p>}
                    </div>
                );
            })}
        </div>
    );
}
