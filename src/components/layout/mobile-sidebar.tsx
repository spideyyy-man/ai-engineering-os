"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useSidebarStore } from "@/stores/ui-store";
import { Sidebar } from "./sidebar";

/**
 * Mobile sidebar drawer — renders on screens < lg.
 */
export function MobileSidebar() {
    const { isOpen, setOpen } = useSidebarStore();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
                        onClick={() => setOpen(false)}
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed left-0 top-0 z-50 h-full w-[280px] lg:hidden"
                    >
                        <Sidebar />
                        <button
                            onClick={() => setOpen(false)}
                            className="absolute right-3 top-4 rounded-[var(--radius-md)] p-1.5 text-foreground-muted hover:bg-surface-hover cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
