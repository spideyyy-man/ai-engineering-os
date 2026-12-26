import type { Metadata } from "next";
import { COURSES } from "@/lib/content/generated/courses";
import { QuizView } from "./quiz-view";

export const dynamicParams = false;

export const generateStaticParams = () => COURSES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

const findCourse = async (params: Props["params"]) => {
    const { slug } = await params;
    return COURSES.find((c) => c.slug === slug)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    return { title: `Quiz · ${(await findCourse(params)).title} | AI Engineering OS` };
}

export default async function QuizPage({ params }: Props) {
    const { slug, title, lessons, quiz } = await findCourse(params);
    return <QuizView course={{ slug, title, lessons: lessons.map(({ slug, title, minutes }) => ({ slug, title, minutes })) }} quiz={quiz} />;
}
