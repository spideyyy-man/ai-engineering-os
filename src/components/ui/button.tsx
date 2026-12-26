import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] text-sm font-medium transition-[color,background-color,border-color,box-shadow,transform] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    {
        variants: {
            variant: {
                default: "bg-accent text-accent-foreground font-semibold shadow-[0_3px_0_hsl(var(--accent-edge))] hover:bg-accent-hover active:translate-y-[3px] active:shadow-none",
                secondary: "bg-surface text-foreground border border-border hover:bg-surface-hover",
                outline: "border border-border bg-surface text-foreground shadow-[0_2px_0_hsl(var(--border))] hover:bg-surface-hover active:translate-y-[2px] active:shadow-none",
                ghost: "hover:bg-surface-hover text-foreground",
                destructive: "bg-destructive-muted text-destructive border border-destructive/30 hover:border-destructive",
                link: "text-accent underline-offset-4 hover:underline",
            },
            size: {
                sm: "h-8 px-3 text-sm pointer-coarse:min-h-11",
                md: "h-9 px-4 text-sm pointer-coarse:min-h-11",
                lg: "h-11 px-6 text-base",
                xl: "h-12 px-8 text-base",
                icon: "h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11",
                "icon-sm": "h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "md",
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button";
        return (
            <Comp
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { Button, buttonVariants };
