import { Terminal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function RAGLabPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="RAG Lab" description="Build and test Retrieval-Augmented Generation pipelines." />
            <EmptyState icon={Terminal} title="RAG Lab" description="A visual RAG pipeline builder with document upload, chunking strategies, embedding selection, retrieval testing, and generation evaluation." />
        </div>
    );
}
