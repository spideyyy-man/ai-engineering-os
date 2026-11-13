import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function AnalyticsPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Analytics" description="Deep insights into your learning journey." />
            <EmptyState icon={BarChart3} title="Analytics Dashboard" description="Learning heatmaps, mastery progression, time tracking, coding metrics, quiz performance, and readiness scores — all visualized with interactive charts." />
        </div>
    );
}
