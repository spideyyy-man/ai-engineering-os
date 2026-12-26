import { ToolTabs } from "@/components/labs/tool-tabs";

const TABS = [
    { href: "/labs", name: "All" },
    { href: "/labs/notebook", name: "Notebook" },
    { href: "/labs/code", name: "Code" },
    { href: "/labs/rag", name: "RAG" },
    { href: "/labs/fine-tuning", name: "Fine-tuning" },
];

export default function LabsLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ToolTabs label="Labs" tabs={TABS} />
            {children}
        </>
    );
}
