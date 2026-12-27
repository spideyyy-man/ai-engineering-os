"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Links between the tools of one section, so moving on never needs the overview page. */
export function ToolTabs({ label, tabs }: {
    label: string;
    tabs: { href: string; name: string }[];
}) {
    const pathname = usePathname().replace(/\/$/, "");
    return (
        <nav aria-label={label} className="mb-6 flex gap-1 overflow-x-auto border-b border-border">
            {tabs.map(({ href, name }) => {
                const current = pathname === href;
                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={current ? "page" : undefined}
                        className={cn(
                            "flex h-11 shrink-0 items-center px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                            current ? "font-medium text-foreground shadow-[inset_0_-2px_0_hsl(var(--accent))]" : "text-foreground-muted hover:text-foreground"
                        )}
                    >
                        {name}
                    </Link>
                );
            })}
        </nav>
    );
}
