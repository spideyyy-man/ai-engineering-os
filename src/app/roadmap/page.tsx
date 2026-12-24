import Link from "next/link";
import { Map } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function RoadmapPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Learning Roadmap"
                description="Your personalized path from beginner to elite AI Engineer."
            />
            <EmptyState
                icon={Map}
                title="Roadmap Coming Soon"
                description="Your interactive, dependency-driven learning roadmap will appear here. It will visualize every concept, prerequisite, and milestone on your journey."
                action={<Button variant="secondary" asChild><Link href="/courses">Explore Courses</Link></Button>}
            />
        </div>
    );
}
