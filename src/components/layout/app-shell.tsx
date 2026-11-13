"use client";

import { motion } from "framer-motion";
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

                {/* Main content area */}
                <motion.div
                    initial={false}
                    animate={{
                        marginLeft: isCollapsed
                            ? "var(--sidebar-collapsed-width)"
                            : "var(--sidebar-width)",
                    }}
                    transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                    className="hidden lg:flex flex-1 flex-col overflow-hidden"
                >
                    <Topbar />
                    <main className="flex-1 overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 }}
                            className="mx-auto w-full max-w-7xl px-6 py-6"
                        >
                            {children}
                        </motion.div>
                    </main>
                </motion.div>

                {/* Mobile content (no left margin) */}
                <div className="flex flex-1 flex-col overflow-hidden lg:hidden">
                    <Topbar />
                    <main className="flex-1 overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 }}
                            className="mx-auto w-full max-w-7xl px-4 py-4"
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
