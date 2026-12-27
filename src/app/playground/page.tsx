import type { Metadata } from "next";
import Link from "next/link";
import { ArraysPicture, EmbeddingPicture, ModelPicture, TokenizerPicture } from "@/components/labs/pictures";
import { PageHeader } from "@/components/layout/page-header";
import { HubCard } from "@/components/shared/hub-card";

export const metadata: Metadata = { title: "Playground | AI Engineering OS", description: "Change something and see what happens: NumPy arrays, tokens, embeddings and next-word odds." };

const TOOLS = [
    { href: "/playground/tokenizer", title: "Tokenizer", description: "Type a sentence and watch five tokenizers cut it up.", when: "find out what a model reads in place of letters.", picture: <TokenizerPicture /> },
    { href: "/playground/embedding", title: "Embeddings", description: "Turn sentences into vectors and see which lie close together.", when: "understand search by similarity, and where it fails.", picture: <EmbeddingPicture /> },
    { href: "/playground/model", title: "Language model", description: "See the odds of the next word, and what temperature and top-p do to them.", when: "understand why a model answers differently each time.", picture: <ModelPicture /> },
];

export default function PlaygroundPage() {
    return (
        <div className="space-y-12">
            <PageHeader hero title="Playground" description="Change one thing, see what happens. There is nothing to finish here and nothing you can break." />
            <section aria-label="Play with arrays">
                <HubCard wide href="/playground/arrays" title="Arrays" description="Write NumPy and see every number as a coloured cell. 24 ready experiments to load and change, or start from nothing." when="learn NumPy by trying, or to check what a line of code does." picture={<ArraysPicture />} />
            </section>
            <section aria-label="Play with language">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">How models handle language</h2>
                <p className="mt-1 max-w-[60ch] text-base text-foreground-muted">No code needed. In this order they follow a sentence through a model: cut up, turned into numbers, continued.</p>
                <div className="mt-5 grid gap-5 md:grid-cols-3">{TOOLS.map((tool) => <HubCard key={tool.href} {...tool} />)}</div>
            </section>
            <p className="text-base text-foreground-muted">
                Want to keep your code and add notes? Use the <Link href="/labs/notebook" className="text-accent underline underline-offset-4">notebook</Link>.
            </p>
        </div>
    );
}
