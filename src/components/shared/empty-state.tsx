import { Grid, Picture } from "@/components/labs/cells";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    title: string;
    description: string;
    action?: React.ReactNode;
    className?: string;
}

/** Says why a page or a list is empty, and what to do about it. */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
    return (
        <div className={cn("flex flex-col items-start gap-x-8 gap-y-5 rounded-[var(--radius-xl)] border-2 border-dashed border-border p-6 sm:flex-row sm:items-center sm:p-8", className)}>
            <Picture width={76} height={58} className="w-28 shrink-0">
                <Grid rows={[[0, 0, 0, 0], [0, 0.9, 0, 0], [0, 0, 0, 0]]} x={2} y={2} size={15} />
            </Picture>
            <div>
                <h2 className="text-xl font-bold text-foreground">{title}</h2>
                <p className="mt-1 max-w-[52ch] text-base text-foreground-muted">{description}</p>
                {action && <div className="mt-4">{action}</div>}
            </div>
        </div>
    );
}
