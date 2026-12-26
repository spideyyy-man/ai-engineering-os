"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { useScrollOnNavigation } from "@/hooks/use-scroll-on-navigation";
import { CommandPalette } from "./command-palette";
import { MobileSidebar } from "./mobile-sidebar";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/** The frame around every page: sidebar (a drawer on small screens), top bar and search. Only `main` scrolls. */
export function AppShell({ children }: { children: React.ReactNode }) {
    const main = useScrollOnNavigation();

    return (
        <TooltipProvider>
            <a
                href="#content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-accent focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-accent-foreground"
            >
                Skip to content
            </a>
            <div className="flex h-dvh overflow-hidden bg-background">
                <Sidebar />
                <MobileSidebar />
                <div className="flex min-w-0 flex-1 flex-col">
                    <Topbar />
                    <main ref={main} id="content" tabIndex={-1} className="relative flex-1 overflow-y-auto outline-none">
                        <div className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8 lg:py-8">{children}</div>
                    </main>
                </div>
                <CommandPalette />
            </div>
        </TooltipProvider>
    );
}
