import { ToolTabs } from "@/components/labs/tool-tabs";

const TABS = [
    { href: "/playground", name: "All" },
    { href: "/playground/arrays", name: "Arrays" },
    { href: "/playground/tokenizer", name: "Tokenizer" },
    { href: "/playground/embedding", name: "Embeddings" },
    { href: "/playground/model", name: "Language model" },
];

export default function PlaygroundLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ToolTabs label="Playgrounds" tabs={TABS} />
            {children}
        </>
    );
}
