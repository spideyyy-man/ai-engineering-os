"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ChevronLeft, CircleUserRound, Menu, Monitor, Moon, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { PAGES } from "@/lib/constants";
import { CATALOG } from "@/lib/content/generated/catalog";
import { crumbs } from "@/lib/crumbs";
import { cn } from "@/lib/utils";
import { useCommandPaletteStore, useSidebarStore } from "@/stores/ui-store";

/** Top-level pages have none: their heading already says where you are. Small screens show the way back up, or the name of the app. */
function Breadcrumbs() {
    const trail = crumbs(usePathname(), PAGES, CATALOG);
    if (trail.length < 2) return <Link href="/" className="flex h-11 items-center text-sm font-semibold tracking-tight lg:hidden">AI Engineering OS</Link>;
    return (
        <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex min-w-0 items-center text-sm text-foreground-muted">
                {trail.map(({ label, href }, i) => {
                    const isLast = i === trail.length - 1;
                    const isParent = i === trail.length - 2;
                    return (
                        <li key={href} className={cn("items-center", isLast ? "hidden min-w-0 lg:flex" : isParent ? "flex min-w-0" : "hidden shrink-0 lg:flex")}>
                            {i > 0 && <span aria-hidden className="mx-2 hidden text-foreground-subtle lg:inline">/</span>}
                            {isLast ? (
                                <span aria-current="page" className="truncate text-foreground">{label}</span>
                            ) : (
                                <Link href={href} className="flex h-11 min-w-0 items-center gap-1 rounded-[var(--radius-sm)] hover:text-foreground">
                                    <ChevronLeft className="h-4 w-4 shrink-0 lg:hidden" aria-hidden />
                                    <span className="truncate">{label}</span>
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

const THEMES = [
    { value: "light", icon: Sun, next: "dark" },
    { value: "dark", icon: Moon, next: "system" },
    { value: "system", icon: Monitor, next: "light" },
];

function ThemeSwitcher() {
    const { theme, setTheme } = useTheme();
    const mounted = useMounted();
    const current = THEMES.find((t) => t.value === theme) ?? THEMES[1];
    const label = `Theme: ${current.value}. Change to ${current.next}`;
    return (
        <Button
            variant="ghost"
            size="icon"
            disabled={!mounted}
            onClick={() => setTheme(current.next)}
            aria-label={mounted ? label : "Theme"}
            title={mounted ? label : undefined}
        >
            {mounted && <current.icon className="h-[18px] w-[18px]" />}
        </Button>
    );
}

export function Topbar() {
    const openSearch = useCommandPaletteStore((s) => s.setOpen);
    const openMenu = useSidebarStore((s) => s.setOpen);
    return (
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-2 lg:px-8">
            <div className="flex min-w-0 items-center gap-1">
                <Button variant="ghost" size="icon" className="h-11 w-11 lg:hidden" onClick={() => openMenu(true)} aria-label="Open menu">
                    <Menu className="h-5 w-5" />
                </Button>
                <Breadcrumbs />
            </div>
            <div className="flex shrink-0 items-center lg:-mr-2 lg:gap-1">
                <Button variant="ghost" size="icon" className="h-11 w-11 lg:hidden" onClick={() => openSearch(true)} aria-label="Search">
                    <Search className="h-[18px] w-[18px]" />
                </Button>
                <ThemeSwitcher />
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/profile" aria-label="Profile" title="Profile"><CircleUserRound className="h-[18px] w-[18px]" /></Link>
                </Button>
            </div>
        </header>
    );
}
