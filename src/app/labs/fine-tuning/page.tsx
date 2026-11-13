import { Terminal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function FineTuningLabPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Fine-Tuning Lab" description="Fine-tune models on custom datasets." />
            <EmptyState icon={Terminal} title="Fine-Tuning Lab" description="Dataset preparation, training configuration, monitoring, and evaluation for fine-tuning LLMs and smaller models." />
        </div>
    );
}
