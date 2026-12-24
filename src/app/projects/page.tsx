import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function ProjectsPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Projects" description="Build real-world AI projects to solidify your knowledge.">
                <Button disabled title="Coming soon">New Project</Button>
            </PageHeader>
            <EmptyState icon={FolderKanban} title="No Projects Yet" description="Mini projects, production projects, research implementations, and open-source contributions — all tracked here." />
        </div>
    );
}
