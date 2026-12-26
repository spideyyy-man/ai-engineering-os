import type { Metadata } from "next";
import { Catalogue } from "./catalogue";

export const metadata: Metadata = { title: "Courses | AI Engineering OS" };

export default function CoursesPage() {
    return <Catalogue initialStatus="All courses" />;
}
