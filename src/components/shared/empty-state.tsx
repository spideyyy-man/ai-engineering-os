import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
    className?: string;
}

/**
 * EmptyState — shown on pages that have no content yet (placeholder pages, empty lists).
 */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center py-20 text-center", className)}>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10">
                <Icon className="h-6 w-6 text-accent" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
            <p className="mt-1 max-w-sm text-sm text-foreground-muted">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
