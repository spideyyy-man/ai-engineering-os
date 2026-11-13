import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function PlaygroundPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Playground" description="Experiment with models, embeddings, and tokenizers." />
            <EmptyState icon={FlaskConical} title="Playground" description="Interactive playgrounds for testing models, exploring embedding spaces, and visualizing tokenization — all in one place." />
        </div>
    );
}
