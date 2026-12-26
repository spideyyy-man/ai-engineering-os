"use client";

import { type CSSProperties, type ReactNode } from "react";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";

/** Uses the theme tokens in place of the colours that come with sonner. */
function Toasts() {
    const { resolvedTheme } = useTheme();
    return (
        <Toaster
            theme={resolvedTheme === "light" ? "light" : "dark"}
            position="bottom-right"
            style={{
                "--normal-bg": "hsl(var(--surface))",
                "--normal-text": "hsl(var(--foreground))",
                "--normal-border": "hsl(var(--border))",
            } as CSSProperties}
        />
    );
}

export function AppProviders({ children }: { children: ReactNode }) {
    return (
        <ThemeProvider>
            {children}
            <Toasts />
        </ThemeProvider>
    );
}
