"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/stores/ui-store";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";
import { MobileSidebar } from "./mobile-sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * AppShell — the main application frame.
 * Renders sidebar (desktop), mobile sidebar (drawer), topbar, command palette,
 * and a main content area that adapts to sidebar collapse state.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
    const isCollapsed = useSidebarStore((s) => s.isCollapsed);

    return (
        <TooltipProvider>
            <div className="flex h-screen overflow-hidden bg-background">
                {/* Desktop sidebar */}
                <div className="hidden lg:block">
                    <Sidebar />
                </div>

                {/* Mobile sidebar drawer */}
                <MobileSidebar />

                {/* Main content area: one tree for every width, so page state survives a resize */}
                <div
                    className={cn(
                        "flex min-w-0 flex-1 flex-col overflow-hidden transition-[margin] duration-200",
                        isCollapsed
                            ? "lg:ml-[var(--sidebar-collapsed-width)]"
                            : "lg:ml-[var(--sidebar-width)]"
                    )}
                >
                    <Topbar />
                    <main className="flex-1 overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 }}
                            className="mx-auto w-full max-w-7xl p-4 lg:p-6"
                        >
                            {children}
                        </motion.div>
                    </main>
                </div>

                {/* Command Palette (global) */}
                <CommandPalette />
            </div>
        </TooltipProvider>
    );
}
