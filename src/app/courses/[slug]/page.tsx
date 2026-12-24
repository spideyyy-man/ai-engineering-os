import type { Metadata } from "next";
import { COURSES } from "@/lib/content/courses";
import { CourseView } from "./course-view";

/* The demo is a static export, so every course page is generated at build time. */
export const dynamicParams = false;

export function generateStaticParams() {
    return COURSES.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

const findCourse = async (params: Props["params"]) => {
    const { slug } = await params;
    return COURSES.find((c) => c.slug === slug)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    return { title: `${(await findCourse(params)).title} | AI Engineering OS` };
}

export default async function CoursePage({ params }: Props) {
    return <CourseView course={await findCourse(params)} />;
}
