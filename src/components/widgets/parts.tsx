"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const format = (value: number, digits = 2) => value.toLocaleString("en-GB", { maximumFractionDigits: digits }).replace(/^-/, "−");

export const percent = (share: number, digits = 0) => `${format(share * 100, digits)}%`;

/** The colour of a value from -1 to 1: cold through neutral to warm, as in ArrayView. */
export const heat = (t: number) =>
    `color-mix(in oklab, hsl(var(${t < 0 ? "--cell-low" : "--cell-high"})) ${Math.round(Math.min(1, Math.abs(t)) * 85)}%, hsl(var(--cell-zero)))`;

/** Text on a cell, with at least 4.5:1. In the dark theme only the strongest colours are light enough for black. */
export const onHeat = (t: number) => (Math.abs(t) > 0.83 ? "text-foreground [.dark_&]:text-black" : "text-foreground [.dark_&]:text-white");

/** One value of an array. `t` from -1 to 1 sets its colour. */
export function Cell({ t, className, children }: { t: number; className?: string; children?: React.ReactNode }) {
    return (
        <span className={cn("flex items-center justify-center rounded-[var(--radius-xs)] font-mono tabular-nums transition-colors duration-300", onHeat(t), className)} style={{ backgroundColor: heat(t) }}>
            {children}
        </span>
    );
}

/** Plays a simulation step by step. It starts when the reader reaches it, unless they prefer less motion, and rests while it is off the screen. */
export function usePlayer({ every, done, onStep, onRestart, waits = false }: {
    /** Milliseconds between two steps. */
    every: number;
    done: boolean;
    onStep: () => void;
    onRestart: () => void;
    /** Only starts when the reader presses Play. */
    waits?: boolean;
}) {
    const place = useRef<HTMLDivElement>(null);
    const [wanted, setWanted] = useState(false);
    const [visible, setVisible] = useState(false);
    const playing = wanted && !done;
    const step = useEffectEvent(onStep);

    useEffect(() => {
        let fresh = !waits && !matchMedia("(prefers-reduced-motion: reduce)").matches;
        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[entries.length - 1];
                setVisible(entry.isIntersecting);
                if (fresh && entry.intersectionRatio >= 0.5) {
                    fresh = false;
                    setWanted(true);
                }
            },
            { threshold: [0, 0.5] }
        );
        observer.observe(place.current!.closest("section")!);
        return () => observer.disconnect();
    }, [waits]);

    useEffect(() => {
        if (!playing || !visible) return;
        const timer = setInterval(() => document.hidden || step(), every);
        return () => clearInterval(timer);
    }, [playing, visible, every]);

    return {
        playing,
        place,
        done,
        pause: () => setWanted(false),
        toggle: () => {
            if (done) onRestart();
            setWanted(!playing);
        },
        step: () => {
            setWanted(false);
            onStep();
        },
    };
}

/** Play, pause and step. `children` are more buttons. */
export function PlayerControls({ player: { playing, place, done, toggle, step }, children }: { player: ReturnType<typeof usePlayer>; children?: React.ReactNode }) {
    const Icon = playing ? Pause : done ? RotateCcw : Play;
    return (
        <div ref={place} className="flex flex-wrap gap-2">
            <Button className="h-11 px-3 sm:h-9 sm:min-w-28 sm:px-4" onClick={toggle}>
                <Icon aria-hidden className="h-4 w-4" /> {playing ? "Pause" : done ? "Replay" : "Play"}
            </Button>
            <Button className="h-11 px-3 sm:h-9 sm:px-4" variant="outline" disabled={done} onClick={step}>
                <StepForward aria-hidden className="hidden h-4 w-4 sm:block" /> Step
            </Button>
            {children}
        </div>
    );
}

/** Says what to do. One line, above the controls. */
export function Instruction({ children }: { children: React.ReactNode }) {
    return <p className="text-foreground-muted">{children}</p>;
}

export function Controls({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={cn("grid gap-x-6 gap-y-2 sm:grid-cols-2", className)}>{children}</div>;
}

/** Says in words what just happened. Screen readers hear it once the reader pauses, not on every small move. `quiet` while it plays by itself. */
export function Caption({ children: text, quiet = false }: { children: string; quiet?: boolean }) {
    const [spoken, setSpoken] = useState({ text, changed: false });
    useEffect(() => {
        if (quiet) return;
        const timer = setTimeout(() => setSpoken((s) => (s.text === text ? s : { text, changed: true })), 900);
        return () => clearTimeout(timer);
    }, [text, quiet]);
    return (
        <div className="border-t border-border pt-3 text-base leading-relaxed text-foreground">
            {/* Room for the longer sentences, so the lesson below does not move while it plays. */}
            <p className="min-h-[6.5rem] sm:min-h-[3.25rem]">{text}</p>
            <p role="status" className="sr-only">{spoken.changed && spoken.text}</p>
        </div>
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
                className="block h-11 w-full cursor-pointer rounded accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8"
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

/** A row of 10 cells that fills up from 0 to 1. `ghost` marks an earlier value to compare with. */
export function Bar({ share, ghost, muted }: { share: number; ghost?: number; muted?: boolean }) {
    return (
        <div aria-hidden className="relative h-5 min-w-0 flex-1">
            <div className="h-full bg-foreground/10 [mask-image:repeating-linear-gradient(to_right,#000_0_calc(10%_-_2px),transparent_calc(10%_-_2px)_10%)]">
                <div className={cn("h-full transition-[width] duration-300", muted ? "bg-foreground-subtle" : "bg-stage")} style={{ width: `${share * 100}%` }} />
            </div>
            {ghost !== undefined && <div className="absolute -inset-y-0.5 w-0.5 bg-foreground" style={{ left: `calc(${ghost * 100}% - 1px)` }} />}
        </div>
    );
}
