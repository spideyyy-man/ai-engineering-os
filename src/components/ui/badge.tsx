import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
    "inline-flex items-center rounded-[var(--radius-full)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition-colors",
    {
        variants: {
            variant: {
                default: "bg-accent/15 text-accent border border-accent/20",
                secondary: "bg-surface text-foreground-muted border border-border",
                success: "bg-success-muted text-success border border-success/20",
                warning: "bg-warning-muted text-warning border border-warning/20",
                destructive: "bg-destructive-muted text-destructive border border-destructive/20",
                info: "bg-info-muted text-info border border-info/20",
                outline: "border border-border text-foreground-muted",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
    return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
