import type { Metadata } from "next";
import { Catalogue } from "../catalogue";

export const metadata: Metadata = { title: "Completed courses | AI Engineering OS" };

export default function CompletedPage() {
    return <Catalogue initialStatus="Completed" />;
}
