"use client";

import { useEffect, useRef } from "react";

/** A thin line at the top of the page that grows as the reader gets through the element with the id `of`. */
export function ReadingProgress({ of }: { of: string }) {
    const line = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const text = document.getElementById(of)!;
        const update = () => {
            const { top, height } = text.getBoundingClientRect();
            line.current!.style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * 0.7 - top) / height))})`;
        };
        update();
        /* In the capture phase, because the page scrolls inside <main> and not in the window. */
        document.addEventListener("scroll", update, { capture: true, passive: true });
        const size = new ResizeObserver(update);
        size.observe(text);
        return () => {
            document.removeEventListener("scroll", update, { capture: true });
            size.disconnect();
        };
    }, [of]);
    return (
        <div aria-hidden className="pointer-events-none sticky top-0 z-30 -mx-4 -mt-6 mb-6 h-1 lg:-mx-8 lg:-mt-8 lg:mb-8">
            <div ref={line} className="h-full origin-left bg-stage" style={{ transform: "scaleX(0)" }} />
        </div>
    );
}
