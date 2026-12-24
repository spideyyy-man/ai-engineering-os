"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterChips } from "@/components/shared/filter-chips";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { COURSES } from "@/lib/content/courses";
import { lessonPercent } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";

const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"] as const;

export default function CoursesPage() {
    const progress = useLearnerStore((s) => s.courses);
    const [query, setQuery] = useState("");
    const [level, setLevel] = useState<(typeof LEVELS)[number]>("All levels");

    const visible = COURSES.filter(
        (c) =>
            (level === "All levels" || c.level === level) &&
            [c.title, c.topic, c.description, ...c.tags].join(" ").toLowerCase().includes(query.trim().toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeader title="Courses" description="Short, practical lessons with a quiz at the end of each course." />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-foreground-subtle" />
                    <Input
                        type="search"
                        aria-label="Search courses"
                        placeholder="Search by title, topic or tag"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <FilterChips label="Level" options={LEVELS} value={level} onChange={setLevel} />
            </div>

            {visible.length === 0 ? (
                <EmptyState icon={BookOpen} title="No courses match" description="Try another word or choose All levels." />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map((course) => {
                        const percent = lessonPercent(course.lessons.length, progress[course.slug]);
                        return (
                            <Link
                                key={course.slug}
                                href={`/courses/${course.slug}`}
                                className="rounded-[var(--radius-lg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Card className="h-full hover:border-border-hover hover:shadow-md">
                                    <CardContent className="flex h-full flex-col gap-3">
                                        <div className="flex items-center justify-between">
                                            <Badge>{course.topic}</Badge>
                                            <span className="text-xs text-foreground-muted">{course.level}</span>
                                        </div>
                                        <CardTitle className="text-base leading-snug">{course.title}</CardTitle>
                                        <p className="text-sm text-foreground-muted">{course.description}</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {course.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                                        </div>
                                        <div className="mt-auto space-y-2 pt-1">
                                            <div className="flex items-center justify-between text-xs text-foreground-muted">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {course.lessons.length} lessons · {course.lessons.reduce((sum, l) => sum + l.minutes, 0)} min
                                                </span>
                                                <span>{percent}%</span>
                                            </div>
                                            <Progress value={percent} aria-label={`${course.title} progress`} />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
