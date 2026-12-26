import type { Metadata } from "next";
import { Projects } from "./projects";

export const metadata: Metadata = { title: "Projects | AI Engineering OS", description: "Guided AI projects with clear steps, and a place to track your own." };

export default function ProjectsPage() {
    return <Projects />;
}
