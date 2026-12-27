"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type Editor from "./code-editor";

let loaded: typeof Editor | undefined;

/** The editor is large, so it loads after the page. Until then the code is there as plain text, in the same place and size. */
export function CodeEditor(props: React.ComponentProps<typeof Editor>) {
    const [Loaded, setLoaded] = useState<typeof Editor | undefined>(() => loaded);
    useEffect(() => {
        if (loaded) return;
        void import("./code-editor").then((module) => {
            loaded = module.default;
            setLoaded(() => loaded);
        });
    }, []);
    if (Loaded) return <Loaded {...props} />;
    const { value, minHeight = "8rem", maxHeight, bare } = props;
    return (
        <div className={cn("flex overflow-hidden py-3 font-mono text-[13px] leading-[1.4] text-foreground", !bare && "rounded-[var(--radius-md)] border border-border bg-surface")} style={{ minHeight, maxHeight }}>
            <pre aria-hidden className="shrink-0 pl-[5px] pr-[3px] text-right text-foreground-muted">{value.split("\n").map((_, i) => i + 1).join("\n")}</pre>
            <pre className="min-w-0 overflow-hidden pl-1.5">{value}</pre>
        </div>
    );
}
