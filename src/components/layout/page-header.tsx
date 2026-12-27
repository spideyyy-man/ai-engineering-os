import { cn } from "@/lib/utils";

interface PageHeaderProps {
    title: string;
    description?: string;
    /** For the first page of a section. Tools keep the quiet size. */
    hero?: boolean;
    /** Actions, on the right where there is room. */
    children?: React.ReactNode;
    className?: string;
}

/** The heading of a page. It starts at the left edge of the content on every page, so nothing moves from page to page. */
export function PageHeader({ title, description, hero, children, className }: PageHeaderProps) {
    return (
        <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8", className)}>
            <div className="min-w-0">
                <h1 className={cn("text-balance font-bold tracking-tight text-foreground", hero ? "text-4xl leading-[1.05] sm:text-5xl" : "text-3xl leading-tight")}>{title}</h1>
                {description && <p className={cn("mt-2 max-w-[68ch] text-pretty text-foreground-muted", hero ? "text-lg" : "text-base")}>{description}</p>}
            </div>
            {children && <div className="shrink-0">{children}</div>}
        </div>
    );
}
