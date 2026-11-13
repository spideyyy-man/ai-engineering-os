import { Terminal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function NotebookPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Notebook" description="Jupyter-style interactive notebook for experimentation." />
            <EmptyState icon={Terminal} title="Notebook" description="An interactive notebook with code cells, markdown, visualizations, and inline AI assistance." />
        </div>
    );
}
