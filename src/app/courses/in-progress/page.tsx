import type { Metadata } from "next";
import { Catalogue } from "../catalogue";

export const metadata: Metadata = { title: "Courses in progress | AI Engineering OS" };

export default function InProgressPage() {
    return <Catalogue initialStatus="In progress" />;
}
