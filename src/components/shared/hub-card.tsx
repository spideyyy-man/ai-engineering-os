import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

/** Card on an overview page that links to one tool. */
export function HubCard({ href, icon: Icon, title, description, learn, badge }: {
    href: string;
    icon: LucideIcon;
    title: string;
    description: string;
    learn: string;
    badge?: string;
}) {
    return (
        <Link href={href} className="group rounded-[var(--radius-lg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Card className="h-full shadow-none transition-colors hover:border-border-hover hover:bg-surface-hover">
                <CardContent className="flex h-full flex-col gap-2">
                    <div className="flex items-center gap-2.5">
                        <Icon aria-hidden className="h-4 w-4 shrink-0 text-foreground-muted" />
                        <h2 className="text-base font-semibold text-foreground">{title}</h2>
                        {badge && <span className="text-sm text-foreground-muted">{badge}</span>}
                        <ArrowRight aria-hidden className="ml-auto h-4 w-4 shrink-0 text-foreground-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </div>
                    <p className="text-sm text-foreground-muted">{description}</p>
                    <p className="mt-auto pt-1 text-sm text-foreground-muted">
                        <span className="font-medium text-foreground">You learn:</span> {learn}
                    </p>
                </CardContent>
            </Card>
        </Link>
    );
}
