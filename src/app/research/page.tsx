import { FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function ResearchPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Research" description="Read, annotate, and track research papers.">
                <Button variant="secondary" disabled title="Coming soon">Add Paper</Button>
            </PageHeader>
            <EmptyState icon={FileText} title="Research Library" description="A dedicated research environment with paper viewer, AI summaries, model timelines, comparison tables, and state-of-the-art tracking." />
        </div>
    );
}
