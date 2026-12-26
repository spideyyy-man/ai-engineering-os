"use client";

import dynamic from "next/dynamic";

/** The editor is large, so pages load it after their text. */
export const CodeEditor = dynamic(() => import("./code-editor"), {
    ssr: false,
    loading: () => <div className="h-48 motion-safe:animate-pulse rounded-[var(--radius-md)] border border-border bg-surface" />,
});
