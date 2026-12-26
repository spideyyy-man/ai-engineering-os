/** Plain text in which `backticks` become code. For short texts such as questions, options and objectives. */
export function InlineCode({ children }: { children: string }) {
    return children.split(/`([^`]+)`/).map((part, i) =>
        i % 2 ? <code key={i} className="rounded bg-foreground/5 px-1 py-0.5 font-mono text-[0.85em] [overflow-wrap:anywhere]">{part}</code> : part
    );
}
