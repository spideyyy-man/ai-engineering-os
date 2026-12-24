import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function StatTile({ icon: Icon, label, value, sub }: { icon: LucideIcon; label: string; value: string; sub?: string }) {
    return (
        <Card>
            <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-accent/10">
                    <Icon className="h-5 w-5 text-accent" />
                </div>
                <div>
                    <p className="text-xs font-medium text-foreground-muted">{label}</p>
                    <p className="text-xl font-bold tracking-tight text-foreground">{value}</p>
                    {sub && <p className="text-xs text-foreground-muted">{sub}</p>}
                </div>
            </CardContent>
        </Card>
    );
}
