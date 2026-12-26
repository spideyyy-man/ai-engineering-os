import type { OutputLine } from "@/lib/js-runner";
import { cn } from "@/lib/utils";

const COLORS: Record<OutputLine["level"], string> = {
    log: "text-foreground",
    warn: "text-warning",
    error: "text-destructive",
    result: "text-accent",
};

/** What a run of JsRunner or PythonRunner gives. */
export function CodeOutput({ lines }: { lines: OutputLine[] }) {
    return (
        <div className="overflow-x-auto font-mono text-xs leading-relaxed">
            {lines.map((line, i) => (
                <div key={i} className={cn("whitespace-pre-wrap break-words", COLORS[line.level])}>
                    {line.level === "result" && "→ "}{line.text}
                </div>
            ))}
        </div>
    );
}
