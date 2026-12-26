import type { LucideIcon } from "lucide-react";

/** One number with its name. Lay several out in a grid. */
export function StatTile({ icon: Icon, label, value, sub }: { icon?: LucideIcon; label: string; value: string; sub?: string }) {
    return (
        <div>
            <p className="flex items-center gap-1.5 text-sm text-foreground-muted">
                {Icon && <Icon aria-hidden className="h-3.5 w-3.5" />} {label}
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
            {sub && <p className="mt-0.5 text-sm text-foreground-muted">{sub}</p>}
        </div>
    );
}
