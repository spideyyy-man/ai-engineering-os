import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function CoursesInProgressPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="In Progress"
                description="Courses you're currently working through."
            />
            <EmptyState
                icon={BookOpen}
                title="No Courses Started"
                description="Start a course from the catalog and it will appear here with your progress."
            />
        </div>
    );
}
