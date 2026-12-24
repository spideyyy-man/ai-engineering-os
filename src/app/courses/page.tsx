import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function CoursesPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Courses"
                description="Structured learning modules across every AI Engineering domain."
            >
                <Button disabled title="Coming soon">Browse Catalog</Button>
            </PageHeader>
            <EmptyState
                icon={BookOpen}
                title="Course Library Loading"
                description="Interactive courses with visual intuition, sandbox coding, quizzes, and projects will be available here. Each lesson is a deep, hands-on experience."
            />
        </div>
    );
}
