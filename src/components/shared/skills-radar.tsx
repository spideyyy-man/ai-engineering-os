"use client";

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { COURSES } from "@/lib/content/courses";
import { mastery } from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";

/** Mastery of each course topic, as a chart and as text for screen readers. */
export function SkillsRadar() {
    const progress = useLearnerStore((s) => s.courses);
    const data = COURSES.map((c) => ({ topic: c.topic, mastery: mastery(c.lessons.length, progress[c.slug]) }));
    return (
        <>
            <div aria-hidden className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={data} outerRadius="70%" accessibilityLayer={false}>
                        <PolarGrid stroke="hsl(var(--border))" />
                        <PolarAngleAxis dataKey="topic" tick={{ fontSize: 11, fill: "hsl(var(--foreground-muted))" }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar dataKey="mastery" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.3} />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
            <ul className="sr-only">{data.map((d) => <li key={d.topic}>{d.topic}: {d.mastery}%</li>)}</ul>
        </>
    );
}
