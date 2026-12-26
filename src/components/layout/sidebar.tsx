"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDueCount } from "@/hooks/use-due-count";
import { useMounted } from "@/hooks/use-mounted";
import { BOTTOM_NAV_ITEMS, NAV_GROUPS, REVIEW_HREF, type NavItem } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useCommandPaletteStore, useSidebarStore } from "@/stores/ui-store";

const ROW = "flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm text-sidebar-foreground-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground";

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

function Item({ item, isCollapsed, isDrawer }: { item: NavItem; isCollapsed: boolean; isDrawer: boolean }) {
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
                className={cn(ROW, "relative", isDrawer ? "h-11" : "h-9", isActive && "bg-sidebar-active font-medium text-sidebar-foreground")}
            >
                <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
                {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                {count > 0 && (isCollapsed
                    ? <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />
                    : <span className="text-xs font-medium tabular-nums text-accent">{count} due</span>)}
            </Link>
        </Hint>
    );
}

export function SidebarNav({ isCollapsed = false, isDrawer = false }: { isCollapsed?: boolean; isDrawer?: boolean }) {
    const list = (items: NavItem[], label?: string) => (
        <ul aria-label={label} className="space-y-0.5">
            {items.map((item) => <li key={item.href}><Item item={item} isCollapsed={isCollapsed} isDrawer={isDrawer} /></li>)}
        </ul>
    );
    return (
        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-3">
            {NAV_GROUPS.map((group) => (
                <div key={group.label} className="pt-4">
                    {isCollapsed
                        ? <hr className="mx-2 mb-3 border-sidebar-border" />
                        : <p aria-hidden className="px-3 pb-1 text-xs text-sidebar-foreground-muted">{group.label}</p>}
                    {list(group.items, group.label)}
                </div>
            ))}
            <div className="mt-auto pt-6">{list(BOTTOM_NAV_ITEMS)}</div>
        </nav>
    );
}

export function Wordmark() {
    return <Link href="/" className="rounded-[var(--radius-sm)] text-sm font-semibold tracking-tight text-sidebar-foreground">AI Engineering OS</Link>;
}

/** Shown from the `lg` breakpoint. Smaller screens have the drawer in mobile-sidebar.tsx. */
export function Sidebar() {
    const { isCollapsed, toggleCollapse } = useSidebarStore();
    const openSearch = useCommandPaletteStore((s) => s.setOpen);
    const mounted = useMounted();
    const isMac = mounted && /Mac|iPhone|iPad/.test(navigator.userAgent);
    const toggleLabel = isCollapsed ? "Expand sidebar" : "Collapse sidebar";
    const ToggleIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose;

    return (
        <aside
            className={cn(
                "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex",
                isCollapsed ? "w-[var(--sidebar-collapsed-width)]" : "w-[var(--sidebar-width)]"
            )}
        >
            <div className={cn("flex h-14 shrink-0 items-center", isCollapsed ? "justify-center" : "justify-between pl-6 pr-3")}>
                {!isCollapsed && <Wordmark />}
                <Hint label={toggleLabel} show>
                    <button
                        onClick={toggleCollapse}
                        aria-label={toggleLabel}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] text-sidebar-foreground-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
                    >
                        <ToggleIcon className="h-4 w-4" />
                    </button>
                </Hint>
            </div>
            <div className="px-3 pt-1">
                <Hint label="Search" show={isCollapsed}>
                    <button onClick={() => openSearch(true)} aria-label={isCollapsed ? "Search" : undefined} className={cn(ROW, "h-9 cursor-pointer border border-sidebar-border")}>
                        <Search className="-ml-px h-[18px] w-[18px] shrink-0" aria-hidden />
                        {!isCollapsed && (
                            <>
                                <span className="flex-1 text-left">Search</span>
                                {mounted && <kbd className="font-sans text-xs">{isMac ? "⌘ K" : "Ctrl K"}</kbd>}
                            </>
                        )}
                    </button>
                </Hint>
            </div>
            <SidebarNav isCollapsed={isCollapsed} />
        </aside>
    );
}
