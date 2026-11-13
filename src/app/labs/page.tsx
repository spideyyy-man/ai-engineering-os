import { Terminal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function LabsPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Labs"
                description="Hands-on coding environments for building and experimenting."
            />
            <EmptyState
                icon={Terminal}
                title="Labs Opening Soon"
                description="Code Lab, Notebook, RAG Lab, and Fine-Tuning Lab — each with sandboxed execution, visual debugging, and AI-assisted development."
            />
        </div>
    );
}
