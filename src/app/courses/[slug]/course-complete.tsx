"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseArt } from "@/components/art/course-art";
import { Button } from "@/components/ui/button";
import type { CourseMeta } from "@/lib/content/types";
import { stageId, stageOfCourse } from "@/lib/stages";
import { useLearnerStore } from "@/stores/learner-store";
import { Certificate } from "../certificate";
import { LessonCells } from "../lesson-cells";
import { nextCourse } from "./next-course";

/** The end of a course: its picture draws itself, every cell is full, and there is a course to go on with. */
export function CourseComplete({ course, level: Heading, heading, children }: {
    course: Pick<CourseMeta, "slug" | "title" | "lessons">;
    level: "h1" | "h2";
    /** Gets the focus when the course has just been completed. */
    heading: React.Ref<HTMLHeadingElement>;
    children?: React.ReactNode;
}) {
    const courses = useLearnerStore((s) => s.courses);
    const following = nextCourse(course.slug, courses);
    return (
        <section aria-labelledby="course-complete" data-stage={stageId(stageOfCourse(course.slug))} className="overflow-hidden rounded-[var(--radius-2xl)] bg-stage/15">
            <CourseArt slug={course.slug} className="art-draw bg-transparent" />
            <div className="p-5 pt-2 sm:p-8 sm:pt-3">
                <LessonCells course={course} progress={courses[course.slug]} className="h-6" />
                <Heading id="course-complete" ref={heading} tabIndex={-1} className="mt-5 text-4xl font-bold leading-tight tracking-tight text-foreground outline-none">Course complete</Heading>
                <p className="mt-2 text-lg leading-relaxed text-foreground/90">You finished every lesson of {course.title} and passed the quiz.</p>
                {children}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Button asChild className="h-11 px-5 max-sm:w-full"><Link href={following ? `/courses/${following.slug}` : "/courses"}>{following ? `Next: ${following.topic}` : "See all courses"} <ArrowRight className="h-4 w-4" /></Link></Button>
                    <Certificate course={course} />
                    <Button asChild variant="ghost"><Link href="/courses">Pick another course</Link></Button>
                </div>
            </div>
        </section>
    );
}
