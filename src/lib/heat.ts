/** The colour of a value from -1 (cold) through 0 to 1 (warm). */
export const heat = (t: number) =>
    `color-mix(in oklab, hsl(var(${t < 0 ? "--cell-low" : "--cell-high"})) ${Math.round(Math.min(1, Math.abs(t)) * 85)}%, hsl(var(--cell-zero)))`;

/** The colour of text on it, with at least 4.5:1. In the dark theme only the strongest colours are light enough for black. */
export const onHeat = (t: number) => (Math.abs(t) > 0.83 ? "text-foreground [.dark_&]:text-black" : "text-foreground [.dark_&]:text-white");
