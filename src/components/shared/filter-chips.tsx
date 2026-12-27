import { cn } from "@/lib/utils";

/** A row of single-choice filter buttons. */
export function FilterChips<T extends string>({ label, options, value, onChange }: {
    label: string;
    options: readonly T[];
    value: T;
    onChange: (value: T) => void;
}) {
    return (
        <div role="group" aria-label={label} className="flex flex-wrap gap-2 sm:gap-1.5">
            {options.map((option) => (
                <button
                    key={option}
                    type="button"
                    aria-pressed={option === value}
                    onClick={() => onChange(option)}
                    className={cn(
                        "min-h-11 cursor-pointer rounded-[var(--radius-sm)] border px-3.5 text-sm transition-colors sm:min-h-8 sm:px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        option === value
                            ? "border-accent bg-accent-muted font-medium text-accent"
                            : "border-border bg-surface text-foreground-muted hover:border-border-hover hover:text-foreground"
                    )}
                >
                    {option}
                </button>
            ))}
        </div>
    );
}
