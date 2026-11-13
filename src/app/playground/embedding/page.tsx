import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function EmbeddingPlaygroundPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Embedding Playground" description="Visualize and explore embedding spaces." />
            <EmptyState icon={FlaskConical} title="Embedding Playground" description="Generate embeddings for text, visualize them in 2D/3D space, compute similarity scores, and understand how embedding models represent meaning." />
        </div>
    );
}
