import type { Metadata } from "next";
import { CATALOG } from "@/lib/content/generated/catalog";
import { COURSES } from "@/lib/content/generated/courses";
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
    const course = await findCourse(params);
    const { lessons, quiz } = COURSES.find((c) => c.slug === course.slug)!;
    /* The first objective of each lesson: enough to show what the course gives, without a wall of text. */
    return <CourseOverview course={course} outcomes={lessons.flatMap((l) => l.objectives.slice(0, 1))} questions={quiz.length} />;
}
