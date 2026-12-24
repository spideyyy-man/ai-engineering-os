"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronLeft,
    ChevronDown,
    ChevronRight,
    Search,
    Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, BOTTOM_NAV_ITEMS, type NavItem } from "@/lib/constants";
import { useSidebarStore, useCommandPaletteStore } from "@/stores/ui-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------- Single nav item ------- */
function SidebarItem({ item, isCollapsed }: { item: NavItem; isCollapsed: boolean }) {
    const pathname = usePathname();
    const [isExpanded, setIsExpanded] = useState(false);
    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
    const hasChildren = item.children && item.children.length > 0;

    const Row = hasChildren ? "button" : "div";
    const content = (
        <Row
            className={cn(
                "group flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm font-medium transition-all duration-200 cursor-pointer select-none",
                isActive
                    ? "bg-sidebar-active text-accent"
                    : "text-sidebar-foreground-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
            )}
            {...(hasChildren && { onClick: () => setIsExpanded(!isExpanded), "aria-expanded": isExpanded })}
        >
            <item.icon
                className={cn(
                    "h-[18px] w-[18px] shrink-0 transition-colors",
                    isActive ? "text-accent" : "text-sidebar-foreground-muted group-hover:text-sidebar-foreground"
                )}
            />
            {!isCollapsed && (
                <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && <Badge className="ml-auto text-[9px]">{item.badge}</Badge>}
                    {hasChildren && (
                        <ChevronDown
                            className={cn(
                                "h-3.5 w-3.5 text-sidebar-foreground-muted transition-transform duration-200",
                                isExpanded && "rotate-180"
                            )}
                        />
                    )}
                </>
            )}
        </Row>
    );

    const wrappedContent = hasChildren ? (
        <div>{content}</div>
    ) : (
        <Link href={item.href}>{content}</Link>
    );

    if (isCollapsed) {
        return (
            <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                    <Link href={item.href} aria-label={item.label}>
                        <div
                            className={cn(
                                "flex items-center justify-center rounded-[var(--radius-md)] p-2.5 transition-all duration-200 cursor-pointer",
                                isActive
                                    ? "bg-sidebar-active text-accent"
                                    : "text-sidebar-foreground-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
                            )}
                        >
                            <item.icon className="h-[18px] w-[18px]" />
                        </div>
                    </Link>
                </TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
        );
    }

    return (
        <div>
            {wrappedContent}
            <AnimatePresence>
                {hasChildren && isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <div className="ml-4 mt-0.5 space-y-0.5 border-l border-sidebar-border pl-3">
                            {item.children!.map((child) => (
                                <Link key={child.href} href={child.href}>
                                    <div
                                        className={cn(
                                            "rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer",
                                            pathname === child.href
                                                ? "text-accent bg-sidebar-active"
                                                : "text-sidebar-foreground-muted hover:text-sidebar-foreground hover:bg-sidebar-hover"
                                        )}
                                    >
                                        {child.label}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/* ------- Sidebar ------- */
export function Sidebar() {
    const { isCollapsed, toggleCollapse } = useSidebarStore();
    const openCommandPalette = useCommandPaletteStore((s) => s.setOpen);

    return (
        <motion.aside
            initial={false}
            animate={{ width: isCollapsed ? "var(--sidebar-collapsed-width)" : "var(--sidebar-width)" }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-sidebar-border bg-sidebar"
        >
            {/* Logo */}
            <div className="flex h-14 items-center gap-3 border-b border-sidebar-border px-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent">
                    <Sparkles className="h-4 w-4 text-white" />
                </div>
                {!isCollapsed && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col"
                    >
                        <span className="text-sm font-bold tracking-tight text-sidebar-foreground">
                            AI Engineering
                        </span>
                        <span className="text-[10px] font-medium uppercase tracking-widest text-sidebar-foreground-muted">
                            OS
                        </span>
                    </motion.div>
                )}
            </div>

            {/* Search trigger */}
            {!isCollapsed ? (
                <div className="px-3 pt-3">
                    <button
                        onClick={() => openCommandPalette(true)}
                        className="flex w-full items-center gap-2 rounded-[var(--radius-md)] border border-sidebar-border bg-sidebar-hover/50 px-3 py-2 text-xs text-sidebar-foreground-muted transition-colors hover:bg-sidebar-hover cursor-pointer"
                    >
                        <Search className="h-3.5 w-3.5" />
                        <span>Search...</span>
                        <kbd className="ml-auto rounded border border-sidebar-border bg-sidebar px-1.5 py-0.5 text-[10px] font-mono">
                            ⌘K
                        </kbd>
                    </button>
                </div>
            ) : (
                <div className="flex justify-center px-2 pt-3">
                    <Tooltip delayDuration={0}>
                        <TooltipTrigger asChild>
                            <button
                                onClick={() => openCommandPalette(true)}
                                aria-label="Open search"
                                className="flex items-center justify-center rounded-[var(--radius-md)] p-2.5 text-sidebar-foreground-muted hover:bg-sidebar-hover cursor-pointer"
                            >
                                <Search className="h-[18px] w-[18px]" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent side="right">Search (⌘K)</TooltipContent>
                    </Tooltip>
                </div>
            )}

            {/* Main nav */}
            <ScrollArea className="flex-1 px-3 py-3">
                <div className="space-y-0.5">
                    {NAV_ITEMS.map((item) => (
                        <SidebarItem key={item.href} item={item} isCollapsed={isCollapsed} />
                    ))}
                </div>
            </ScrollArea>

            {/* Bottom nav */}
            <div className="border-t border-sidebar-border px-3 py-3 space-y-0.5">
                {BOTTOM_NAV_ITEMS.map((item) => (
                    <SidebarItem key={item.href} item={item} isCollapsed={isCollapsed} />
                ))}
            </div>

            {/* Collapse button */}
            <div className="border-t border-sidebar-border p-2">
                <button
                    onClick={toggleCollapse}
                    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className="flex w-full items-center justify-center rounded-[var(--radius-md)] p-2 text-sidebar-foreground-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground cursor-pointer"
                >
                    {isCollapsed ? (
                        <ChevronRight className="h-4 w-4" />
                    ) : (
                        <ChevronLeft className="h-4 w-4" />
                    )}
                </button>
            </div>
        </motion.aside>
    );
}
