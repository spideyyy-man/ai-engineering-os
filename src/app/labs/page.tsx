"use client";

import { Database, NotebookPen, SlidersHorizontal, Terminal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { HubCard } from "@/components/shared/hub-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLearnerStore } from "@/stores/learner-store";

const LABS = [
    { href: "/labs/code", icon: Terminal, title: "Code Lab", description: "Write JavaScript in files and run it in your browser.", learn: "softmax, gradient descent and other building blocks in plain code." },
    { href: "/labs/notebook", icon: NotebookPen, title: "Notebook", description: "Mix notes and code cells that share variables.", learn: "how to explore an idea step by step and keep your reasoning next to it." },
    { href: "/labs/rag", icon: Database, title: "RAG Lab", description: "Build and test Retrieval-Augmented Generation pipelines.", learn: "how chunking and retrieval affect an answer.", badge: "Coming soon" },
    { href: "/labs/fine-tuning", icon: SlidersHorizontal, title: "Fine-Tuning Lab", description: "Prepare a dataset and configure a fine-tuning run.", learn: "what the training settings do.", badge: "Coming soon" },
];

export default function LabsPage() {
    const activities = useLearnerStore((s) => s.activities);
    const recent = activities.filter((a) => a.kind === "lab").slice(-5).reverse();

    return (
        <div className="space-y-6">
            <PageHeader title="Labs" description="Hands-on coding environments for building and experimenting." />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {LABS.map((lab) => <HubCard key={lab.href} {...lab} />)}
            </div>
            <Card>
                <CardHeader><CardTitle>Recent lab activity</CardTitle></CardHeader>
                <CardContent>
                    {recent.length === 0 ? (
                        <p className="text-sm text-foreground-muted">Run some code or a playground and it will be listed here.</p>
                    ) : (
                        <ul className="space-y-2 text-sm">
                            {recent.map((a) => (
                                <li key={a.at} className="flex justify-between gap-4">
                                    <span className="text-foreground">{a.label}</span>
                                    <span className="text-foreground-muted">{new Date(a.at).toLocaleDateString()}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
