import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function ModelPlaygroundPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Model Playground" description="Test and compare LLM outputs side-by-side." />
            <EmptyState icon={FlaskConical} title="Model Playground" description="Send prompts to multiple models, compare outputs, adjust parameters, and analyze tokenization and latency." />
        </div>
    );
}
