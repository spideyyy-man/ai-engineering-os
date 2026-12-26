import type { Metadata } from "next";
import { CATALOG } from "@/lib/content/generated/catalog";
import { CourseOverview } from "./course-overview";

/* The demo is a static export, so every course page is generated at build time. */
export const dynamicParams = false;

export const generateStaticParams = () => CATALOG.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

const findCourse = async (params: Props["params"]) => {
    const { slug } = await params;
    return CATALOG.find((c) => c.slug === slug)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { title, description } = await findCourse(params);
    return { title: `${title} | AI Engineering OS`, description };
}

export default async function CoursePage({ params }: Props) {
    return <CourseOverview course={await findCourse(params)} />;
}
