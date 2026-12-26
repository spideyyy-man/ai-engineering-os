"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Links between the tools of one section, so moving on never needs the overview page. */
export function ToolTabs({ label, tabs }: {
    label: string;
    /** `also` is a second address that shows the same tool. */
    tabs: { href: string; name: string; also?: string }[];
}) {
    const pathname = usePathname().replace(/\/$/, "");
    return (
        <nav aria-label={label} className="mb-6 flex gap-1 overflow-x-auto border-b border-border">
            {tabs.map(({ href, name, also }) => {
                const current = pathname === href || pathname === also;
                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={current ? "page" : undefined}
                        className={cn(
                            "flex h-11 shrink-0 items-center border-b-2 px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                            current ? "border-accent font-medium text-foreground" : "border-transparent text-foreground-muted hover:text-foreground"
                        )}
                    >
                        {name}
                    </Link>
                );
            })}
        </nav>
    );
}
