"use client";

import Link from "next/link";
import { CodePicture, LoraPicture, NotebookPicture, RagPicture } from "@/components/labs/pictures";
import { PageHeader } from "@/components/layout/page-header";
import { HubCard } from "@/components/shared/hub-card";
import { useLearnerStore } from "@/stores/learner-store";

const GROUPS = [
    {
        title: "Write your own code",
        about: "A blank page with Python and NumPy behind it. What you write is saved in this browser.",
        tools: [
            { href: "/labs/notebook", title: "Notebook", description: "Notes and Python cells that share their variables. Arrays are drawn under the cell that made them.", when: "work through an idea step by step, and keep your notes with it.", picture: <NotebookPicture /> },
            { href: "/labs/code", title: "Code lab", description: "Whole Python files, each run from the top. Start from attention, softmax or edge detection.", when: "write something you want to run again as one piece.", picture: <CodePicture /> },
        ],
    },
    {
        title: "Run an experiment",
        about: "A real system with its settings laid out. Change one, measure, and compare with the run before.",
        tools: [
            { href: "/labs/rag", title: "RAG lab", description: "Cut a document into chunks, search it three ways and count how often the answer is found.", when: "see why chunk size and search method matter.", picture: <RagPicture /> },
            { href: "/labs/fine-tuning", title: "Fine-tuning lab", description: "Train a small network, then teach it a second task in full or with LoRA.", when: "see what a model forgets when it learns.", picture: <LoraPicture /> },
        ],
    },
];

export default function LabsPage() {
    const activities = useLearnerStore((s) => s.activities);
    const recent = activities.filter((a) => a.kind === "lab").slice(-5).reverse();

    return (
        <div className="space-y-12">
            <PageHeader hero title="Labs" description="Build and measure. Everything here really computes, in your browser, with nothing to install." />
            {GROUPS.map(({ title, about, tools }) => (
                <section key={title} aria-label={title}>
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
                    <p className="mt-1 max-w-[60ch] text-base text-foreground-muted">{about}</p>
                    <div className="mt-5 grid gap-5 md:grid-cols-2">{tools.map((tool) => <HubCard key={tool.href} {...tool} />)}</div>
                </section>
            ))}
            <p className="text-base text-foreground-muted">
                Want to try one line of NumPy and see it at once? The <Link href="/playground/arrays" className="text-accent underline underline-offset-4">array playground</Link> is quicker.
            </p>
            {recent.length > 0 && (
                <section aria-label="Recently used">
                    <h2 className="text-lg font-semibold text-foreground">Recently used</h2>
                    <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-base">
                        {recent.map((a) => (
                            <li key={a.at}>
                                <span className="text-foreground">{a.label}</span> <span className="text-foreground-muted">{new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
