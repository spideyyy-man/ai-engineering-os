import type { Metadata } from "next";
import { Interview } from "./interview";

export const metadata: Metadata = { title: "Interview practice | AI Engineering OS", description: "Practise AI engineering interview questions: answer first, then compare and rate yourself." };

export default function InterviewPage() {
    return <Interview />;
}
