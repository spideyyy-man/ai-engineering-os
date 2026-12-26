import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | AI Engineering OS" };

export default function NotFound() {
    return (
        <div className="space-y-6">
            <PageHeader title="Page not found" description="The link may be old, or the lesson may have moved. Every course is still in the list, and search finds any lesson by name." />
            <div className="flex flex-wrap gap-3">
                <Button asChild><Link href="/courses">See all courses</Link></Button>
                <Button asChild variant="outline"><Link href="/">Go home</Link></Button>
            </div>
        </div>
    );
}
