import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | AI Engineering OS" };

/* 404, written in cells. */
const DIGITS = ["#.#.###.#.#", "#.#.#.#.#.#", "###.#.#.###", "..#.#.#...#", "..#.###...#"];

export default function NotFound() {
    return (
        <div className="grid items-center gap-10 py-6 lg:grid-cols-2 lg:py-16">
            <div>
                <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">This page is not here</h1>
                <p className="mt-4 max-w-[52ch] text-lg text-foreground-muted">The link may be old, or the lesson may have moved. Every course is still in the list, and search finds any lesson by name.</p>
                <div className="mt-7 flex flex-wrap gap-3">
                    <Button asChild size="lg"><Link href="/courses">See all courses</Link></Button>
                    <Button asChild size="lg" variant="outline"><Link href="/">Go home</Link></Button>
                </div>
            </div>
            <svg aria-hidden viewBox="0 0 109 49" className="order-first w-full max-w-md lg:order-last">
                {DIGITS.flatMap((row, r) => [...row].map((cell, c) => (
                    <rect
                        key={`${r}-${c}`}
                        x={c * 10}
                        y={r * 10}
                        width={9}
                        height={9}
                        rx={2}
                        className="animate-pop origin-center [transform-box:fill-box]"
                        style={{ fill: `hsl(var(${cell === "." ? "--cell-zero" : c > 3 && c < 7 ? "--cell-high" : "--cell-low"}))`, "--i": r + c } as React.CSSProperties}
                    />
                )))}
            </svg>
        </div>
    );
}
