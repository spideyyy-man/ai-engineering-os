import { ToolTabs } from "@/components/labs/tool-tabs";

const TABS = [
    { href: "/labs", name: "All" },
    { href: "/labs/rag", name: "RAG" },
    { href: "/labs/fine-tuning", name: "Fine-tuning" },
    { href: "/labs/code", name: "Code" },
    { href: "/labs/notebook", name: "Notebook" },
];

export default function LabsLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ToolTabs label="Labs" tabs={TABS} />
            {children}
        </>
    );
}
