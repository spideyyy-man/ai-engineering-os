"use client";

import { useSyncExternalStore } from "react";
import { InlineCode } from "@/components/shared/inline-code";
import { cn } from "@/lib/utils";

export interface Section {
    id: string;
    title: string;
}

/* Listens in the capture phase, because the page scrolls inside <main> and not in the window. */
const subscribe = (onChange: () => void) => {
    document.addEventListener("scroll", onChange, { capture: true, passive: true });
    window.addEventListener("resize", onChange);
    return () => {
        document.removeEventListener("scroll", onChange, { capture: true });
        window.removeEventListener("resize", onChange);
    };
};

export function OnThisPage({ sections }: { sections: Section[] }) {
    const current = useSyncExternalStore(
        subscribe,
        () => sections.findLast(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight / 3)?.id,
        () => undefined
    );
    return (
        <nav aria-labelledby="on-this-page">
            <p id="on-this-page" className="mb-2 text-sm font-medium text-foreground">On this page</p>
            <ul className="border-l-2 border-border">
                {sections.map(({ id, title }) => (
                    <li key={id}>
                        <a
                            href={`#${id}`}
                            aria-current={id === current ? "location" : undefined}
                            className={cn(
                                "-ml-0.5 block border-l-2 py-1.5 pl-3 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                id === current ? "border-stage text-foreground" : "border-transparent text-foreground-muted hover:text-foreground"
                            )}
                        >
                            <InlineCode>{title}</InlineCode>
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
