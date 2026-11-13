import { User } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function ProfilePage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Profile" description="Your AI Engineering identity and achievements." />
            <EmptyState icon={User} title="Your Profile" description="XP level, badges, achievements, learning timeline, skills radar chart, and public portfolio — all in one place." />
        </div>
    );
}
