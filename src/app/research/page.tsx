import type { Metadata } from "next";
import { Research } from "./research";

export const metadata: Metadata = { title: "Research papers | AI Engineering OS", description: "Landmark AI papers, each with a short summary and the idea to remember." };

export default function ResearchPage() {
    return <Research />;
}
