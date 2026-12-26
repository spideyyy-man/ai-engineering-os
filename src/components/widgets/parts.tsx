"use client";

import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

export const format = (value: number, digits = 2) => value.toLocaleString("en-GB", { maximumFractionDigits: digits }).replace(/^-/, "−");

export const percent = (share: number, digits = 0) => `${format(share * 100, digits)}%`;

/** Says what to do. One line, above the controls. */
export function Instruction({ children }: { children: React.ReactNode }) {
    return <p className="text-foreground-muted">{children}</p>;
}

export function Controls({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={cn("grid gap-x-6 gap-y-2 sm:grid-cols-2", className)}>{children}</div>;
}

/** Says in words what just happened. Screen readers hear it once the reader pauses, not on every small move. */
export function Caption({ children: text }: { children: string }) {
    const [spoken, setSpoken] = useState({ text, changed: false });
    useEffect(() => {
        const timer = setTimeout(() => setSpoken((s) => (s.text === text ? s : { text, changed: true })), 900);
        return () => clearTimeout(timer);
    }, [text]);
    return (
        <>
            <p className="border-t border-border pt-3 leading-relaxed text-foreground">{text}</p>
            <p role="status" className="sr-only">{spoken.changed && spoken.text}</p>
        </>
    );
}

/** A slider. With `values` it steps through that list, for sizes that double. */
export function Range({ label, value, onChange, show = (v) => format(v), values, min = 0, max = 0, step = 1 }: {
    label: string;
    value: number;
    onChange: (value: number) => void;
    /** How the value is written, for example with a unit. */
    show?: (value: number) => string;
    values?: readonly number[];
    min?: number;
    max?: number;
    step?: number;
}) {
    return (
        <label className="block min-w-0">
            <span className="flex justify-between gap-2">
                <span className="text-foreground-muted">{label}</span>
                <span className="font-medium tabular-nums text-foreground">{show(value)}</span>
            </span>
            <input
                type="range"
                min={values ? 0 : min}
                max={values ? values.length - 1 : max}
                step={values ? 1 : step}
                value={values ? values.indexOf(value) : value}
                aria-valuetext={show(value)}
                onChange={(e) => onChange(values ? values[Number(e.target.value)] : Number(e.target.value))}
                className="h-11 w-full cursor-pointer rounded accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8"
            />
        </label>
    );
}

/** A few options side by side. Arrow keys move between them. */
export function Choice<T extends string | number>({ label, value, options, onChange }: {
    label: string;
    value: T;
    options: readonly { value: T; label: string }[];
    onChange: (value: T) => void;
}) {
    const name = useId();
    return (
        <fieldset className="min-w-0">
            <legend className="mb-1 text-foreground-muted">{label}</legend>
            <div className="flex flex-wrap gap-1">
                {options.map((option) => (
                    <label
                        key={option.value}
                        className="flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface px-2.5 text-foreground hover:border-border-hover has-checked:bg-accent/10 has-checked:font-medium has-checked:ring-2 has-checked:ring-inset has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring sm:h-9 sm:min-w-9"
                    >
                        <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} className="sr-only" />
                        {option.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

/** A labelled bar from 0 to 1. `ghost` marks an earlier value to compare with. */
export function Bar({ share, ghost, muted }: { share: number; ghost?: number; muted?: boolean }) {
    return (
        <div aria-hidden className="relative h-4 min-w-0 flex-1 rounded-r bg-foreground/5">
            <div className={cn("h-full rounded-r transition-[width] duration-200 motion-reduce:transition-none", muted ? "bg-foreground-subtle" : "bg-accent")} style={{ width: `${share * 100}%` }} />
            {ghost !== undefined && <div className="absolute -inset-y-0.5 w-0.5 bg-foreground" style={{ left: `calc(${ghost * 100}% - 1px)` }} />}
        </div>
    );
}
