"use client";

import { useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { useCommandPaletteStore } from "@/stores/ui-store";
import { COMMAND_ACTIONS } from "@/lib/constants";

export function CommandPalette() {
    const { isOpen, setOpen } = useCommandPaletteStore();
    const router = useRouter();
    const lastG = useRef(0);

    /* Keyboard shortcut: Cmd/Ctrl + K */
    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setOpen(!isOpen);
            }
            if (e.key === "Escape") {
                setOpen(false);
            }

            /* "G D"-style shortcuts: G, then the letter within a second, outside text fields */
            const typing = (e.target as Element).closest?.("input, textarea, select, [contenteditable]");
            if (isOpen || typing || e.metaKey || e.ctrlKey || e.altKey) return;
            const key = e.key.toUpperCase();
            const action = COMMAND_ACTIONS.find((a) => a.shortcut === `G ${key}`);
            if (action?.href && Date.now() - lastG.current < 1000) router.push(action.href);
            lastG.current = key === "G" ? Date.now() : 0;
        },
        [isOpen, setOpen, router]
    );

    useEffect(() => {
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    const handleSelect = (href: string) => {
        setOpen(false);
        router.push(href);
    };

    /* Group actions */
    const groups = COMMAND_ACTIONS.reduce<Record<string, typeof COMMAND_ACTIONS>>((acc, action) => {
        if (!acc[action.group]) acc[action.group] = [];
        acc[action.group].push(action);
        return acc;
    }, {});

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                    />

                    {/* Palette */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: -10 }}
                        transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
                        className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2"
                    >
                        <Command className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface shadow-xl">
                            {/* Input */}
                            <div className="flex items-center gap-3 border-b border-border px-4">
                                <Search className="h-4 w-4 shrink-0 text-foreground-muted" />
                                <Command.Input
                                    autoFocus
                                    placeholder="Type a command or search..."
                                    className="flex h-12 w-full bg-transparent text-sm text-foreground placeholder:text-foreground-subtle outline-none"
                                />
                                <kbd className="shrink-0 rounded border border-border bg-background-secondary px-1.5 py-0.5 text-[10px] font-mono text-foreground-muted">
                                    ESC
                                </kbd>
                            </div>

                            {/* Results */}
                            <Command.List className="max-h-72 overflow-y-auto p-2">
                                <Command.Empty className="py-8 text-center text-sm text-foreground-muted">
                                    No results found.
                                </Command.Empty>

                                {Object.entries(groups).map(([group, actions]) => (
                                    <Command.Group
                                        key={group}
                                        heading={group}
                                        className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-foreground-subtle"
                                    >
                                        {actions.map((action) => (
                                            <Command.Item
                                                key={action.id}
                                                value={action.label}
                                                onSelect={() => action.href && handleSelect(action.href)}
                                                className="flex cursor-pointer items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-foreground-muted transition-colors aria-selected:bg-surface-hover aria-selected:text-foreground"
                                            >
                                                <action.icon className="h-4 w-4 shrink-0" />
                                                <span className="flex-1">{action.label}</span>
                                                {action.shortcut && (
                                                    <span className="ml-auto text-[10px] font-mono text-foreground-subtle">
                                                        {action.shortcut}
                                                    </span>
                                                )}
                                            </Command.Item>
                                        ))}
                                    </Command.Group>
                                ))}
                            </Command.List>

                            {/* Footer */}
                            <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[10px] text-foreground-subtle">
                                <span>Navigate with ↑↓ keys</span>
                                <span>Press ↵ to select</span>
                            </div>
                        </Command>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
