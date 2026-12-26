"use client";

import dynamic from "next/dynamic";

/** The editor is large, so pages load it after their text. */
export const CodeEditor = dynamic(() => import("./code-editor"), {
    ssr: false,
    loading: () => <div className="h-32 animate-pulse rounded-[var(--radius-md)] border border-border bg-surface" />,
});
