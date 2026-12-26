"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useSidebarStore } from "@/stores/ui-store";
import { SidebarNav, Wordmark } from "./sidebar";

/** The navigation on screens below `lg`. */
export function MobileSidebar() {
    const { isOpen, setOpen } = useSidebarStore();
    return (
        <Dialog.Root open={isOpen} onOpenChange={setOpen}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 lg:hidden" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="animate-drawer-in fixed inset-y-0 left-0 z-50 flex w-[min(300px,85vw)] flex-col border-r border-sidebar-border bg-sidebar outline-none lg:hidden"
                    onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
                >
                    <Dialog.Title className="sr-only">Menu</Dialog.Title>
                    <div className="flex h-14 shrink-0 items-center justify-between pl-6 pr-2">
                        <Wordmark />
                        <Dialog.Close aria-label="Close menu" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-md)] text-sidebar-foreground-muted hover:text-sidebar-foreground">
                            <X className="h-5 w-5" />
                        </Dialog.Close>
                    </div>
                    <SidebarNav isDrawer />
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
