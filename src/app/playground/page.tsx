import { Boxes, Hash, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { HubCard } from "@/components/shared/hub-card";

const PLAYGROUNDS = [
    { href: "/playground/model", icon: SlidersHorizontal, title: "Model Playground", description: "Send one prompt to three small language models and compare what they write.", learn: "what temperature, top-p and context length change." },
    { href: "/playground/embedding", icon: Boxes, title: "Embedding Playground", description: "Turn sentences into vectors, plot them and compare them.", learn: "how cosine similarity works, and where simple embeddings fail." },
    { href: "/playground/tokenizer", icon: Hash, title: "Tokenizer", description: "See how different tokenizers split the same text.", learn: "how BPE builds tokens, and why token counts vary." },
];

export default function PlaygroundPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Playground" description="Small, real versions of the ideas behind language models. Everything runs in your browser." />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {PLAYGROUNDS.map((p) => <HubCard key={p.href} {...p} />)}
            </div>
        </div>
    );
}
