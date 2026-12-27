import type { Metadata } from "next";
import { ROADMAPS } from "@/lib/content/roadmaps";
import { GoalPath } from "./goal-path";

/* The demo is a static export, so every roadmap is generated at build time. */
export const dynamicParams = false;

export const generateStaticParams = () => ROADMAPS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

const findRoadmap = async (params: Props["params"]) => {
    const { slug } = await params;
    return ROADMAPS.find((r) => r.slug === slug)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { title, outcome } = await findRoadmap(params);
    return { title: `${title} | AI Engineering OS`, description: outcome };
}

export default async function RoadmapPage({ params }: Props) {
    return <GoalPath roadmap={await findRoadmap(params)} />;
}
