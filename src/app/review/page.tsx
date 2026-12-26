import type { Metadata } from "next";
import { COURSES } from "@/lib/content/generated/courses";
import { courseQuestions } from "@/lib/content/questions";
import { ReviewView, type AskedQuestion } from "./review-view";

export const metadata: Metadata = {
    title: "Review | AI Engineering OS",
    description: "Questions from the lessons you have studied, asked again after a while so that they stick.",
};

/* Each question arrives with where it came from, so the page does not need the lessons themselves. */
const QUESTIONS: AskedQuestion[] = COURSES.flatMap((course) =>
    courseQuestions(course).map(({ lesson, course: slug, ...question }) => ({
        ...question,
        source: lesson
            ? { title: course.lessons.find((l) => l.slug === lesson)!.title, href: `/courses/${slug}/${lesson}` }
            : { title: course.title, href: `/courses/${slug}` },
    }))
);

export default function ReviewPage() {
    return <ReviewView questions={QUESTIONS} />;
}
