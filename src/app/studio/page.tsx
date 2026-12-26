import type { Metadata } from "next";
import { Studio } from "./studio";

export const metadata: Metadata = {
    title: "Lesson studio | AI Engineering OS",
    description: "Write a lesson, see it as learners will, and propose it on GitHub. Nothing to install.",
};

export default function StudioPage() {
    return <Studio />;
}
