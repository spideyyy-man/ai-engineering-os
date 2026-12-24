"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import {
    Sun,
    Moon,
    Monitor,
    Bell,
    Search,
    Menu,
    ChevronRight,
    User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSidebarStore, useCommandPaletteStore } from "@/stores/ui-store";
import { useMounted } from "@/hooks/use-mounted";

const ACRONYMS = ["ai", "llm", "mcp", "rag"];

/* ------- Breadcrumbs from pathname ------- */
function Breadcrumbs() {
    const pathname = usePathname();
    const segments = pathname.split("/").filter(Boolean);

    if (segments.length === 0) {
        return <span className="text-sm font-medium text-foreground">Dashboard</span>;
    }

    return (
        <div className="flex min-w-0 items-center gap-1.5 text-sm">
            {segments.map((segment: string, i: number) => {
                const label = segment
                    .split("-")
                    .map((w: string) => (ACRONYMS.includes(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
                    .join(" ");
                const isLast = i === segments.length - 1;
                return (
                    <div key={segment} className={cn("flex items-center gap-1.5", isLast ? "min-w-0" : "shrink-0")}>
                        {i > 0 && <ChevronRight className="h-3 w-3 text-foreground-subtle" />}
                        <span
                            className={cn(
                                "truncate font-medium",
                                isLast ? "text-foreground" : "text-foreground-muted"
                            )}
                        >
                            {label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

/* ------- Theme Cycler ------- */
function ThemeSwitcher() {
    const { theme, setTheme } = useTheme();
    const mounted = useMounted();

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon-sm" disabled>
                <div className="h-4 w-4 shrink-0 rounded-full bg-foreground/5 animate-pulse" />
            </Button>
        );
    }

    const cycleTheme = () => {
        if (theme === "dark") setTheme("light");
        else if (theme === "light") setTheme("system");
        else setTheme("dark");
    };

    const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

    return (
        <Button variant="ghost" size="icon-sm" onClick={cycleTheme} aria-label="Toggle theme">
            <ThemeIcon className="h-4 w-4" />
        </Button>
    );
}

/* ------- Topbar ------- */
export function Topbar() {
    const openCommandPalette = useCommandPaletteStore((s) => s.setOpen);
    const toggleSidebar = useSidebarStore((s) => s.toggle);

    return (
        <motion.header
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/80 px-6 backdrop-blur-lg"
        >
            {/* Left: mobile menu + breadcrumbs */}
            <div className="flex min-w-0 items-center gap-3">
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="lg:hidden"
                    onClick={toggleSidebar}
                    aria-label="Toggle sidebar"
                >
                    <Menu className="h-4 w-4" />
                </Button>
                <Breadcrumbs />
            </div>

            {/* Right: actions */}
            <div className="flex shrink-0 items-center gap-1">
                {/* Search */}
                <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => openCommandPalette(true)}
                    aria-label="Open search"
                    className="hidden sm:flex"
                >
                    <Search className="h-4 w-4" />
                </Button>

                {/* Notifications */}
                <Button variant="ghost" size="icon-sm" asChild>
                    <Link href="/settings" aria-label="Notification settings">
                        <Bell className="h-4 w-4" />
                    </Link>
                </Button>

                <ThemeSwitcher />

                {/* Profile avatar */}
                <Link
                    href="/profile"
                    aria-label="Profile"
                    className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-accent transition-colors hover:bg-accent/25 cursor-pointer"
                >
                    <User className="h-4 w-4" />
                </Link>
            </div>
        </motion.header>
    );
}
