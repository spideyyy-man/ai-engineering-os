"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useSidebarStore } from "@/stores/ui-store";
import { Sidebar } from "./sidebar";

/**
 * Mobile sidebar drawer — renders on screens < lg.
 */
export function MobileSidebar() {
    const { isOpen, setOpen } = useSidebarStore();
    const pathname = usePathname();

    /* Any navigation (link, search, browser back) closes the drawer */
    useEffect(() => setOpen(false), [pathname, setOpen]);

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
                        // A link to the current page does not change the pathname
                        onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
                    >
                        <Sidebar />
                        <button
                            onClick={() => setOpen(false)}
                            aria-label="Close menu"
                            className="absolute right-3 top-4 z-50 rounded-[var(--radius-md)] p-1.5 text-foreground-muted hover:bg-surface-hover cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
