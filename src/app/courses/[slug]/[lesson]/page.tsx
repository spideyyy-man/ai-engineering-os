import type { Metadata } from "next";
import { COURSES } from "@/lib/content/generated/courses";
import { LessonView } from "./lesson-view";

export const dynamicParams = false;

export const generateStaticParams = () => COURSES.flatMap((c) => c.lessons.map((l) => ({ slug: c.slug, lesson: l.slug })));

type Props = { params: Promise<{ slug: string; lesson: string }> };

const find = async (params: Props["params"]) => {
    const { slug, lesson } = await params;
    const course = COURSES.find((c) => c.slug === slug)!;
    return { course, lesson: course.lessons.find((l) => l.slug === lesson)! };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { course, lesson } = await find(params);
    return { title: `${lesson.title} · ${course.title} | AI Engineering OS`, description: lesson.objectives[0] ? `Learn to ${lesson.objectives[0]}.` : course.description };
}

export default async function LessonPage({ params }: Props) {
    const { course, lesson } = await find(params);
    /* Only this lesson's text goes to the browser. */
    const { lessons, slug, title } = course;
    return <LessonView key={lesson.slug} course={{ slug, title, lessons: lessons.map(({ slug, title, minutes }) => ({ slug, title, minutes })) }} lesson={lesson} />;
}
