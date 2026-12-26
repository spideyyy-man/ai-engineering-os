"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useLearnerStore } from "@/stores/learner-store";

const GROUPS = [
    {
        title: "Run an experiment",
        tools: [
            { href: "/labs/rag", title: "RAG lab", description: "Chunk a document, search it three ways and measure which settings find the answers." },
            { href: "/labs/fine-tuning", title: "Fine-tuning lab", description: "Train a small network, teach it a second task with LoRA, and see what it forgets." },
        ],
    },
    {
        title: "Play with an idea",
        tools: [
            { href: "/playground/tokenizer", title: "Tokenizer", description: "Type a sentence and see how five tokenizers cut it up." },
            { href: "/playground/embedding", title: "Embeddings", description: "Turn sentences into vectors, map them, and find where simple ones fail." },
            { href: "/playground/model", title: "Language model", description: "See the next-word odds of a tiny model, and what temperature and top-p do to them." },
        ],
    },
    {
        title: "Write code",
        tools: [
            { href: "/labs/code", title: "Code lab", description: "JavaScript files that run in your browser. Softmax and gradient descent are there to start from." },
            { href: "/labs/notebook", title: "Notebook", description: "Notes and code cells that share variables, for working through an idea step by step." },
        ],
    },
];

export default function LabsPage() {
    const activities = useLearnerStore((s) => s.activities);
    const recent = activities.filter((a) => a.kind === "lab").slice(-5).reverse();

    return (
        <div className="max-w-3xl space-y-10">
            <PageHeader title="Labs" description="Try things out. Everything here really computes, in your browser, with nothing to install." />
            {GROUPS.map(({ title, tools }) => (
                <section key={title} aria-label={title}>
                    <h2 className="text-base font-semibold text-foreground">{title}</h2>
                    <ul className="mt-2 divide-y divide-border border-y border-border">
                        {tools.map((tool) => (
                            <li key={tool.href}>
                                <Link href={tool.href} className="group flex items-center gap-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-base font-medium text-foreground group-hover:text-accent">{tool.title}</span>
                                        <span className="mt-0.5 block text-base leading-relaxed text-foreground-muted">{tool.description}</span>
                                    </span>
                                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-foreground-subtle" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
            {recent.length > 0 && (
                <section aria-label="Recently used">
                    <h2 className="text-base font-semibold text-foreground">Recently used</h2>
                    <ul className="mt-2 space-y-2 text-sm">
                        {recent.map((a) => (
                            <li key={a.at} className="flex justify-between gap-4">
                                <span className="text-foreground">{a.label}</span>
                                <span className="text-foreground-muted">{new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
