import { Terminal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function CodeLabPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Code Lab" description="Write, run, and debug code in a sandboxed environment." />
            <EmptyState icon={Terminal} title="Code Lab" description="A VS Code-like coding environment with execution, debugging, and AI pair-programming." />
        </div>
    );
}
