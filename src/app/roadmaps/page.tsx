import type { Metadata } from "next";
import { Roadmaps } from "./roadmaps";

export const metadata: Metadata = { title: "Roadmaps | AI Engineering OS", description: "Short, optional roadmaps: a few courses in order, for one goal." };

export default function RoadmapsPage() {
    return <Roadmaps />;
}
