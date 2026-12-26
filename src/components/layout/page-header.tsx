import { cn } from "@/lib/utils";

interface PageHeaderProps {
    title: string;
    description?: string;
    /** Actions, on the right where there is room. */
    children?: React.ReactNode;
    className?: string;
}

/** The heading of a page. */
export function PageHeader({ title, description, children, className }: PageHeaderProps) {
    return (
        <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8", className)}>
            <div className="min-w-0">
                <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
                {description && <p className="mt-1.5 max-w-[68ch] text-pretty text-base text-foreground-muted">{description}</p>}
            </div>
            {children && <div className="shrink-0">{children}</div>}
        </div>
    );
}
