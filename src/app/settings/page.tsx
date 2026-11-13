"use client";

import React from "react";
import { Sun, Moon, Monitor, Bell, Shield, Database, Palette } from "lucide-react";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/use-mounted";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function ThemeCard({ name, icon: Icon, value }: { name: string; icon: React.ElementType; value: string }) {
    const { theme, setTheme } = useTheme();
    const mounted = useMounted();

    const isActive = mounted && theme === value;

    return (
        <button
            onClick={() => setTheme(value)}
            disabled={!mounted}
            className={cn(
                "flex flex-col items-center gap-2 rounded-[var(--radius-lg)] border p-4 transition-all cursor-pointer w-full justify-center",
                isActive
                    ? "border-accent bg-accent/5 text-accent"
                    : "border-border text-foreground-muted hover:border-border-hover hover:bg-surface-hover"
            )}
        >
            <Icon className="h-5 w-5" />
            <span className="text-xs font-medium">{name}</span>
        </button>
    );
}

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Settings" description="Configure your AI Engineering OS experience." />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Appearance */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Palette className="h-4 w-4 text-accent" />
                            <CardTitle>Appearance</CardTitle>
                        </div>
                        <CardDescription>Choose your preferred theme</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-3 gap-3">
                            <ThemeCard name="Light" icon={Sun} value="light" />
                            <ThemeCard name="Dark" icon={Moon} value="dark" />
                            <ThemeCard name="System" icon={Monitor} value="system" />
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Bell className="h-4 w-4 text-accent" />
                            <CardTitle>Notifications</CardTitle>
                        </div>
                        <CardDescription>Manage reminder and notification preferences</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-foreground-muted">Notification settings will be available once the backend is connected.</p>
                    </CardContent>
                </Card>

                {/* API Keys */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-accent" />
                            <CardTitle>API Keys</CardTitle>
                        </div>
                        <CardDescription>Manage your OpenAI, HuggingFace, and other API keys</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-foreground-muted">API key management will be available in a future update.</p>
                    </CardContent>
                </Card>

                {/* Data */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Database className="h-4 w-4 text-accent" />
                            <CardTitle>Data & Storage</CardTitle>
                        </div>
                        <CardDescription>Manage your learning data and exports</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-foreground-muted">Data export and reset options will be available once the backend is connected.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
