import type { Metadata } from "next";
import { Roadmap } from "./roadmap";

export const metadata: Metadata = { title: "Roadmap | AI Engineering OS", description: "The order to learn AI engineering in, from Python to agents in production." };

export default function RoadmapPage() {
    return <Roadmap />;
}
