import { Brain } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";

export default function AITutorPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="AI Tutor"
                description="Your personal AI mentor for all things AI Engineering."
            >
                <Badge>AI-Powered</Badge>
            </PageHeader>
            <EmptyState
                icon={Brain}
                title="AI Tutor Activating..."
                description="Your AI tutor will explain concepts, review code, generate quizzes, detect weak areas, and act as your personal mentor. Powered by LangGraph with long-term memory."
            />
        </div>
    );
}
