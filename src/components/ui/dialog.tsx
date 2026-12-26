"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;

function DialogContent({ title, description, className, children }: {
    title: string;
    description: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
            <DialogPrimitive.Content
                className={cn(
                    "fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[var(--radius-xl)] border border-border bg-surface p-5 shadow-xl focus:outline-none",
                    className
                )}
            >
                <DialogPrimitive.Title className="pr-8 text-base font-semibold text-foreground">{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 text-sm text-foreground-muted">
                    {description}
                </DialogPrimitive.Description>
                <div className="mt-4">{children}</div>
                <DialogPrimitive.Close
                    aria-label="Close"
                    className="absolute right-2 top-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-md)] text-foreground-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <X className="h-4 w-4" />
                </DialogPrimitive.Close>
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
}

export { Dialog, DialogTrigger, DialogContent };
