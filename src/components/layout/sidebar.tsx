"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDueCount } from "@/hooks/use-due-count";
import { MAIN_NAV_ITEMS, MORE_NAV_ITEMS, REVIEW_HREF, type NavItem } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/stores/ui-store";
import { Logo } from "./logo";

const ROW = "flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-sidebar-foreground-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground";

/** The name of an icon-only control, on hover and on focus. */
function Hint({ label, show, children }: { label: string; show: boolean; children: React.ReactNode }) {
    if (!show) return children;
    return (
        <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
    );
}

function Item({ item, isMain, isCollapsed, isDrawer }: { item: NavItem; isMain: boolean; isCollapsed: boolean; isDrawer: boolean }) {
    const pathname = usePathname();
    const due = useDueCount();
    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
    const count = item.href === REVIEW_HREF ? due : 0;
    return (
        <Hint label={count ? `${item.label}, ${count} due` : item.label} show={isCollapsed}>
            <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={isCollapsed ? item.label : undefined}
                className={cn(
                    ROW,
                    "relative",
                    isMain ? "h-10 text-[0.9375rem] font-medium text-sidebar-foreground" : "h-8 text-sm",
                    isDrawer && "h-11",
                    isActive && "bg-sidebar-active text-sidebar-foreground"
                )}
            >
                <item.icon className={cn("shrink-0", isMain ? "h-5 w-5" : "mx-0.5 h-4 w-4", isActive && "text-accent")} aria-hidden />
                {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                {count > 0 && (isCollapsed
                    ? <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-[2px] bg-accent" />
                    : <span className="text-xs font-medium tabular-nums text-accent">{count} due</span>)}
            </Link>
        </Hint>
    );
}

export function SidebarNav({ isCollapsed = false, isDrawer = false }: { isCollapsed?: boolean; isDrawer?: boolean }) {
    const list = (items: NavItem[], label: string) => (
        <ul aria-label={label} className="space-y-0.5">
            {items.map((item) => <li key={item.href}><Item item={item} isMain={items === MAIN_NAV_ITEMS} isCollapsed={isCollapsed} isDrawer={isDrawer} /></li>)}
        </ul>
    );
    return (
        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-3">
            {list(MAIN_NAV_ITEMS, "Learn and practise")}
            <hr className="mx-3 my-4 shrink-0 border-sidebar-border" />
            {!isCollapsed && <p aria-hidden className="px-3 pb-1.5 text-sm text-sidebar-foreground-muted">When you need it</p>}
            {list(MORE_NAV_ITEMS, "When you need it")}
        </nav>
    );
}

export function Wordmark() {
    return (
        <Link href="/" className="flex items-center gap-2.5 rounded-[var(--radius-sm)] font-display text-[1.0625rem] font-semibold tracking-tight text-foreground">
            <Logo className="h-6 w-6 shrink-0" /> AI Engineering OS
        </Link>
    );
}

/** Shown from the `lg` breakpoint. Smaller screens have the drawer in mobile-sidebar.tsx. */
export function Sidebar() {
    const { isCollapsed, toggleCollapse } = useSidebarStore();
    const ToggleIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose;
    return (
        <aside
            className={cn(
                "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex",
                isCollapsed ? "w-[var(--sidebar-collapsed-width)]" : "w-[var(--sidebar-width)]"
            )}
        >
            <div className={cn("flex h-14 shrink-0 items-center", isCollapsed ? "justify-center" : "pl-6")}>
                {isCollapsed ? <Link href="/" aria-label="AI Engineering OS, home" className="rounded-[var(--radius-sm)] p-1"><Logo className="h-6 w-6" /></Link> : <Wordmark />}
            </div>
            <SidebarNav isCollapsed={isCollapsed} />
            <div className="shrink-0 px-3 pb-3">
                <Hint label="Expand sidebar" show={isCollapsed}>
                    <button onClick={toggleCollapse} aria-label={isCollapsed ? "Expand sidebar" : undefined} className={cn(ROW, "h-9 cursor-pointer text-sm")}>
                        <ToggleIcon className="mx-0.5 h-4 w-4 shrink-0" aria-hidden />
                        {!isCollapsed && "Collapse sidebar"}
                    </button>
                </Hint>
            </div>
        </aside>
    );
}
