import Link from "next/link";
import { cn } from "@/lib/utils";

/** One tool on the first page of a section: a picture of what it does, and when to use it. `wide` puts the picture beside the text. */
export function HubCard({ href, title, description, when, picture, wide }: {
    href: string;
    title: string;
    description: string;
    /** Completes "Use it to…". */
    when: string;
    picture: React.ReactNode;
    wide?: boolean;
}) {
    return (
        <Link
            href={href}
            className={cn(
                "group grid overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface transition-colors hover:border-border-hover",
                wide ? "md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-center" : "content-start"
            )}
        >
            <span className={cn("flex items-center justify-center bg-background", wide ? "h-full px-4 py-8 sm:px-8" : "px-6 py-5")}>
                <span className={cn("w-full", wide ? "max-w-xl" : "max-w-72")}>{picture}</span>
            </span>
            <span className={cn("block p-5", wide && "sm:p-8")}>
                <span className={cn("block font-display font-bold tracking-tight text-foreground group-hover:text-accent", wide ? "text-3xl" : "text-xl")}>{title}</span>
                <span className="mt-1.5 block text-base text-foreground">{description}</span>
                <span className="mt-2 block text-base text-foreground-muted">Use it to {when}</span>
            </span>
        </Link>
    );
}
