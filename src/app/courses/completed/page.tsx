import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function CoursesCompletedPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Completed"
                description="Courses you've finished — revisit any time."
            />
            <EmptyState
                icon={BookOpen}
                title="Nothing Completed Yet"
                description="Completed courses will show here with your mastery scores and certificates."
            />
        </div>
    );
}
