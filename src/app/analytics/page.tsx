"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3, Clock, Flame, Target } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { SkillsRadar } from "@/components/shared/skills-radar";
import { StatTile } from "@/components/shared/stat-tile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { QUESTIONS } from "@/lib/content/generated/interview";
import { dailyCounts, interviewReadiness, overallMastery, streak, weeklyMinutes } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const HEAT = ["bg-foreground/5", "bg-accent/30", "bg-accent/55", "bg-accent/80", "bg-accent"];
const AXIS = { fontSize: 11, fill: "hsl(var(--foreground-muted))" };
const TOOLTIP = {
    contentStyle: { background: "hsl(var(--surface))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 },
    labelStyle: { color: "hsl(var(--foreground))" },
    itemStyle: { color: "hsl(var(--foreground))" },
};

function ChartCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
}

function Report() {
    const { activities, courses, practiced } = useLearnerStore();
    const [now] = useState(() => Date.now());

    if (activities.length === 0) {
        return (
            <EmptyState
                icon={BarChart3}
                title="Nothing to chart yet"
                description="Finish a lesson, take a quiz or run some code, and your charts will build up here."
                action={<Button asChild><Link href="/courses">Start a course</Link></Button>}
            />
        );
    }

    const minutes = activities.reduce((sum, a) => sum + a.minutes, 0);
    const readiness = interviewReadiness(overallMastery(CATALOG, courses), practiced.length, QUESTIONS.length);
    const quizzes = CATALOG.flatMap((c) => (courses[c.slug]?.scores ?? []).map((s) => ({ ...s, course: c.title })))
        .sort((a, b) => a.at - b.at)
        .map((s, i) => ({ attempt: i + 1, score: s.score, course: s.course }));

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatTile icon={Flame} label="Day streak" value={String(streak(activities, now))} />
                <StatTile icon={Clock} label="Study time (estimated)" value={minutes < 60 ? `${minutes} min` : `${(minutes / 60).toFixed(1)} h`} />
                <StatTile icon={Target} label="Interview readiness" value={`${readiness}%`} sub="Half mastery, half questions practised" />
            </div>

            <ChartCard title="Activity" description="Each square is a day. Darker means more activity.">
                {/* Reversed so that narrow screens open on today, not on the oldest day. */}
                <div tabIndex={0} role="region" aria-label="Activity by day" className="flex flex-row-reverse overflow-x-auto pb-1 sm:justify-end">
                    <div className="grid w-max shrink-0 grid-flow-col grid-rows-7 gap-1">
                        {dailyCounts(activities, now, 26).map(({ day, count }) => (
                            <div key={day} role="img" aria-label={`${day}: ${count} activities`} title={`${day}: ${count}`} className={cn("h-3 w-3 rounded-[3px]", HEAT[Math.min(count, 4)])} />
                        ))}
                    </div>
                </div>
            </ChartCard>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <ChartCard title="Study time per week" description="Estimated from what you finished, in minutes.">
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyMinutes(activities, now, 8)} margin={{ left: -20 }}>
                                <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                                <XAxis dataKey="week" tick={AXIS} tickLine={false} axisLine={false} />
                                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                                <Tooltip {...TOOLTIP} cursor={{ fill: "hsl(var(--foreground) / 0.05)" }} />
                                <Bar dataKey="minutes" name="Minutes" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
                <ChartCard title="Mastery by topic" description="Half lessons finished, half best quiz score.">
                    <SkillsRadar />
                </ChartCard>
            </div>

            <ChartCard title="Quiz scores" description="Every attempt, in order.">
                {quizzes.length === 0 ? (
                    <p className="text-sm text-foreground-muted">Take a course quiz to see your scores.</p>
                ) : (
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={quizzes} margin={{ left: -20 }}>
                                <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                                <XAxis dataKey="attempt" tick={AXIS} tickLine={false} axisLine={false} />
                                <YAxis domain={[0, 100]} tick={AXIS} tickLine={false} axisLine={false} />
                                <Tooltip {...TOOLTIP} labelFormatter={(attempt) => quizzes[Number(attempt) - 1]?.course} />
                                <Line dataKey="score" name="Score (%)" stroke="hsl(var(--accent))" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </ChartCard>
        </>
    );
}

export default function AnalyticsPage() {
    const mounted = useMounted();
    return (
        <div className="space-y-6">
            <PageHeader title="Analytics" description="Built from what you've done in this browser." />
            {/* Dates and saved progress exist only in the browser. */}
            {mounted ? <Report /> : <Skeleton className="h-96 w-full" />}
        </div>
    );
}
