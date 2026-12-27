import { valueNames } from "@/components/labs/value-names";
import { ArrayView } from "@/components/shared/array-view";
import type { ArrayView as View } from "@/lib/exercise";
import type { OutputLine } from "@/lib/js-runner";
import { cn } from "@/lib/utils";

const COLORS: Record<OutputLine["level"], string> = {
    log: "text-foreground",
    warn: "text-warning",
    error: "text-destructive",
    result: "text-accent",
};

const TEXT = "overflow-x-auto whitespace-pre-wrap break-words font-mono text-[0.8125rem] leading-relaxed";

/** What a run of JsRunner or PythonRunner gives. NumPy arrays are drawn, under the names the last line of `code` gives them. */
export function CodeOutput({ lines, arrays = [], code = "" }: { lines: OutputLine[]; arrays?: View[]; code?: string }) {
    const names = valueNames(code);
    const named = names.length === arrays.length;
    return (
        <div className="space-y-3">
            {lines.map((line, i) => {
                const text = <pre className={cn(TEXT, COLORS[line.level])}>{line.level === "result" && !arrays.length && "→ "}{line.text}</pre>;
                if (line.level !== "result" || !arrays.length) return <div key={i}>{text}</div>;
                return (
                    <div key={i} className="space-y-2">
                        <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
                            {arrays.map((view, n) => (
                                /* Pictures and large arrays fill their width. */
                                <div key={n} className={cn("min-w-0 max-w-full", view.data.length > 576 && "w-80")}>
                                    {named && <p className="mb-1.5 break-words font-mono text-sm font-semibold text-foreground">{names[n]}</p>}
                                    <ArrayView view={view} />
                                </div>
                            ))}
                        </div>
                        {/* Without a name for each array, some of the value may not be an array, so it stays in view. */}
                        {named ? (
                            <details>
                                <summary className="flex min-h-11 w-fit cursor-pointer items-center rounded-[var(--radius-sm)] text-sm text-foreground-muted hover:text-foreground sm:min-h-8">As text</summary>
                                {text}
                            </details>
                        ) : text}
                    </div>
                );
            })}
        </div>
    );
}
