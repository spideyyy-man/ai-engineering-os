import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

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
            <Card className="h-full transition-all hover:border-border-hover hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-accent/10">
                            <Icon className="h-5 w-5 text-accent" />
                        </div>
                        <CardTitle>{title}</CardTitle>
                        {badge && <Badge variant="secondary">{badge}</Badge>}
                        <ArrowRight className="ml-auto h-4 w-4 text-foreground-subtle transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="text-sm text-foreground-muted">{description}</p>
                    <p className="mt-auto text-xs text-foreground-muted">
                        <span className="font-semibold text-foreground">You&apos;ll learn:</span> {learn}
                    </p>
                </CardContent>
            </Card>
        </Link>
    );
}
