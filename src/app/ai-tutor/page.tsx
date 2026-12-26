import type { Metadata } from "next";
import { AskTheCourse } from "./ask";

export const metadata: Metadata = { title: "Ask the course | AI Engineering OS", description: "Search the lessons, papers and interview answers." };

export default function AskTheCoursePage() {
    return <AskTheCourse />;
}
