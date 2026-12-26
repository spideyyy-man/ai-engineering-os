import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
    className?: string;
}

/** Says why a page or a list is empty, and what to do about it. */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
    return (
        <div className={cn("flex flex-col items-center py-14 text-center", className)}>
            {Icon && <Icon aria-hidden className="mb-3 h-6 w-6 text-foreground-muted" />}
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-1 max-w-sm text-sm text-foreground-muted">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
