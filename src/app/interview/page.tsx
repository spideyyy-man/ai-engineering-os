import { Mic } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function InterviewPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Interview Prep" description="Prepare for AI Engineering interviews at every level.">
                <Button disabled title="Coming soon">Start Mock Interview</Button>
            </PageHeader>
            <EmptyState icon={Mic} title="Interview Center" description="Coding interviews, theory questions, system design, behavioral prep, and AI-specific rounds — with progressive difficulty and detailed feedback." />
        </div>
    );
}
