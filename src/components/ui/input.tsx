import * as React from "react";
import { cn } from "@/lib/utils";

const fieldClasses =
    "w-full rounded-[var(--radius-md)] border border-border bg-background px-3 text-base text-foreground sm:text-sm placeholder:text-foreground-muted transition-colors hover:border-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive disabled:opacity-50";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => <input ref={ref} className={cn(fieldClasses, "h-9 pointer-coarse:h-11", className)} {...props} />
);
Input.displayName = "Input";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
    ({ className, ...props }, ref) => <textarea ref={ref} className={cn(fieldClasses, "py-2", className)} {...props} />
);
Textarea.displayName = "Textarea";

const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
    ({ className, ...props }, ref) => (
        <select ref={ref} className={cn(fieldClasses, "h-9 cursor-pointer pointer-coarse:h-11", className)} {...props} />
    )
);
Select.displayName = "Select";

/** Range input with its label and current value. */
function Slider({ label, value, onValueChange, ...props }: {
    label: string;
    value: number;
    onValueChange: (value: number) => void;
} & Pick<React.InputHTMLAttributes<HTMLInputElement>, "min" | "max" | "step">) {
    return (
        <label className="block text-sm font-medium text-foreground-muted">
            <span className="flex justify-between">
                {label}
                <span className="font-mono text-foreground">{value}</span>
            </span>
            <input
                type="range"
                value={value}
                onChange={(e) => onValueChange(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-accent"
                {...props}
            />
        </label>
    );
}

export { Input, Textarea, Select, Slider };
