"use client";

import { useState } from "react";
import { Award, BookOpen, Code2, Flame, FolderKanban, GraduationCap, Mic, Sparkles, Target, User } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SkillsRadar } from "@/components/shared/skills-radar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { COURSES } from "@/lib/content/courses";
import { courseStatus, levelFor, streak, totalXp, type ActivityKind } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const KIND_LABELS: Record<ActivityKind, string> = {
    lesson: "Finished lesson",
    quiz: "Took",
    interview: "Practised",
    lab: "Used",
    project: "Shipped",
};

function ProfileDetails() {
    const { name, setName, activities, courses, practiced } = useLearnerStore();
    const [now] = useState(() => Date.now());
    const [draft, setDraft] = useState<string | null>(null);

    const xp = totalXp(activities);
    const { level, next, percent } = levelFor(xp);
    const completed = COURSES.filter((c) => courseStatus(c.lessons.length, courses[c.slug]) === "completed").length;
    const has = (kind: ActivityKind) => activities.some((a) => a.kind === kind);

    const badges = [
        { icon: BookOpen, title: "First lesson", how: "Finish a lesson", earned: has("lesson") },
        { icon: Target, title: "Perfect score", how: "Score 100% in a quiz", earned: Object.values(courses).some((c) => c.scores.some((s) => s.score === 100)) },
        { icon: Award, title: "Course complete", how: "Complete a course", earned: completed > 0 },
        { icon: GraduationCap, title: "Graduate", how: "Complete every course", earned: completed === COURSES.length },
        { icon: Flame, title: "On a roll", how: "Reach a 7-day streak", earned: streak(activities, now) >= 7 },
        { icon: Code2, title: "Tinkerer", how: "Run code in a lab", earned: has("lab") },
        { icon: Mic, title: "Interview ready", how: "Practise 10 questions", earned: practiced.length >= 10 },
        { icon: FolderKanban, title: "Shipped it", how: "Ship a project", earned: has("project") },
    ];

    return (
        <>
            <Card>
                <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-accent text-2xl font-bold text-accent-foreground">
                        {name ? Array.from(name)[0].toUpperCase() : <User className="h-7 w-7" />}
                    </div>
                    <div className="min-w-0 flex-1 space-y-3">
                        {draft === null ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="break-words text-lg font-semibold text-foreground">{name || "AI Engineering learner"}</h2>
                                <Button size="sm" variant="ghost" onClick={() => setDraft(name)}>{name ? "Edit name" : "Add your name"}</Button>
                            </div>
                        ) : (
                            <form
                                className="flex max-w-sm gap-2"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setName(draft.trim());
                                    setDraft(null);
                                }}
                            >
                                <Input aria-label="Your name" autoFocus maxLength={60} value={draft} onChange={(e) => setDraft(e.target.value)} />
                                <Button type="submit">Save</Button>
                            </form>
                        )}
                        <div className="flex items-center justify-between text-xs text-foreground-muted">
                            <span className="flex items-center gap-1"><Sparkles className="h-3 w-3 text-accent" /> Level {level}</span>
                            <span>{xp} / {next} XP</span>
                        </div>
                        <Progress value={percent} aria-label={`Progress to level ${level + 1}`} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>Badges</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {badges.map(({ icon: Icon, title, how, earned }) => (
                        <div key={title} className={cn("rounded-[var(--radius-lg)] border p-4 text-center", earned ? "border-accent/40 bg-accent/5" : "border-dashed border-border")}>
                            <Icon className={cn("mx-auto h-6 w-6", earned ? "text-accent" : "text-foreground-subtle")} />
                            <p className="mt-2 text-sm font-medium text-foreground">{title}</p>
                            <p className="mt-0.5 text-xs text-foreground-muted">{earned ? "Earned" : how}</p>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader><CardTitle>Skills</CardTitle></CardHeader>
                    <CardContent><SkillsRadar /></CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Learning timeline</CardTitle></CardHeader>
                    <CardContent>
                        {activities.length === 0 ? (
                            <p className="text-sm text-foreground-muted">What you finish will be listed here.</p>
                        ) : (
                            <ol className="space-y-3 border-l border-border pl-4">
                                {activities.slice(-8).reverse().map((a, i) => (
                                    <li key={i} className="text-sm">
                                        <p className="text-foreground">{KIND_LABELS[a.kind]}: {a.label}</p>
                                        <p className="text-xs text-foreground-muted">{new Date(a.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</p>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

export default function ProfilePage() {
    const mounted = useMounted();
    return (
        <div className="space-y-6">
            <PageHeader title="Profile" description="Your level, badges and skills. Saved in this browser only." />
            {/* Dates and saved progress exist only in the browser. */}
            {mounted ? <ProfileDetails /> : <Skeleton className="h-96 w-full" />}
        </div>
    );
}
