"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { ACTIVITY_LABELS, courseStatus, levelFor, streak, totalXp, type ActivityKind } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const LINK = "underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
    return (
        <section aria-labelledby={id}>
            <h2 id={id} className="border-b border-border pb-2 text-lg font-semibold text-foreground">{title}</h2>
            {children}
        </section>
    );
}

function Name() {
    const { name, setName } = useLearnerStore();
    const [draft, setDraft] = useState<string>();
    if (draft === undefined) {
        return (
            <div className="flex min-h-11 flex-wrap items-center gap-x-3">
                <h2 className="break-words text-xl font-semibold text-foreground">{name || "AI engineering learner"}</h2>
                <Button size="sm" variant="ghost" className="text-foreground-muted" onClick={() => setDraft(name)}>{name ? "Edit name" : "Add your name"}</Button>
            </div>
        );
    }
    return (
        <form
            className="flex max-w-sm gap-2"
            onSubmit={(e) => {
                e.preventDefault();
                setName(draft.trim());
                setDraft(undefined);
            }}
        >
            <Input aria-label="Your name" autoFocus maxLength={60} value={draft} onChange={(e) => setDraft(e.target.value)} className="h-11 text-base sm:h-10 sm:text-sm" />
            <Button type="submit" className="h-11 sm:h-10">Save</Button>
        </form>
    );
}

function Details() {
    const { activities, courses, practiced, bookmarks, notes } = useLearnerStore();
    const [now] = useState(() => Date.now());

    const xp = totalXp(activities);
    const { level, next, percent } = levelFor(xp);
    const completed = CATALOG.filter((c) => courseStatus(c, courses[c.slug]) === "completed").length;
    const has = (kind: ActivityKind) => activities.some((a) => a.kind === kind);

    const badges = [
        { title: "First lesson", how: "Finish a lesson", earned: has("lesson") },
        { title: "Perfect score", how: "Score 100% in a quiz", earned: Object.values(courses).some((c) => c.scores.some((s) => s.score === 100)) },
        { title: "Course complete", how: "Complete a course", earned: completed > 0 },
        { title: "On a roll", how: "Study 7 days in a row", earned: streak(activities, now) >= 7 },
        { title: "Tinkerer", how: "Run code in a lab", earned: has("lab") },
        { title: "Interview ready", how: "Practise 10 interview questions", earned: practiced.length >= 10 },
        { title: "Shipped it", how: "Ship a project", earned: has("project") },
        { title: "Graduate", how: "Complete every course", earned: completed === CATALOG.length },
    ];
    const saved = CATALOG.flatMap((c) =>
        c.lessons.map((l) => ({ ...l, id: `${c.slug}/${l.slug}`, course: c.title })).filter((l) => bookmarks.includes(l.id) || notes[l.id])
    );

    return (
        <>
            <div className="space-y-3">
                <Name />
                <div className="max-w-md space-y-2">
                    <div className="flex justify-between text-sm text-foreground-muted">
                        <span>Level {level}</span>
                        <span className="tabular-nums">{xp} of {next} XP to level {level + 1}</span>
                    </div>
                    <Progress value={percent} aria-label={`Progress to level ${level + 1}`} className="h-1.5" />
                </div>
            </div>

            <Section id="saved" title="Saved lessons and notes">
                {saved.length === 0 ? (
                    <p className="py-4 text-sm text-foreground-muted">Save a lesson, or write a note in one, and it appears here.</p>
                ) : (
                    <ul className="divide-y divide-border">
                        {saved.map((l) => (
                            <li key={l.id} className="py-3">
                                <Link href={`/courses/${l.id}`} className={cn("inline-flex min-h-11 items-center text-base text-foreground sm:min-h-0", LINK)}>{l.title}</Link>
                                <p className="text-sm text-foreground-muted">{l.course}</p>
                                {notes[l.id] && <p className="mt-2 line-clamp-3 max-w-[68ch] whitespace-pre-wrap break-words border-l-2 border-border-hover pl-3 text-sm text-foreground">{notes[l.id]}</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </Section>

            <Section id="badges" title={`Badges, ${badges.filter((b) => b.earned).length} of ${badges.length}`}>
                <ul className="grid gap-x-8 pt-2 sm:grid-cols-2">
                    {badges.map(({ title, how, earned }) => (
                        <li key={title} className="flex items-start gap-3 py-2.5">
                            <span aria-hidden className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", earned ? "border-accent bg-accent text-accent-foreground" : "border-border-hover")}>
                                {earned && <Check className="h-3 w-3" />}
                            </span>
                            <p className="text-sm text-foreground-muted">
                                <span className={cn("block text-base", earned && "font-medium text-foreground")}>{title}{earned && <span className="sr-only"> (earned)</span>}</span>
                                {how}
                            </p>
                        </li>
                    ))}
                </ul>
                {completed > 0 && <p className="pt-3 text-sm"><Link href="/courses/completed" className={cn("inline-flex min-h-11 items-center text-accent", LINK)}>See your certificates</Link></p>}
            </Section>

            <Section id="recent" title="Recent activity">
                {activities.length === 0 ? (
                    <p className="py-4 text-sm text-foreground-muted">What you finish is listed here.</p>
                ) : (
                    <ol className="divide-y divide-border">
                        {activities.slice(-8).toReversed().map((a, i) => (
                            <li key={i} className="flex flex-col gap-x-6 py-3 text-sm sm:flex-row sm:justify-between">
                                <span className="text-foreground">{ACTIVITY_LABELS[a.kind]}: {a.label}</span>
                                <span className="shrink-0 text-foreground-muted">{new Date(a.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                            </li>
                        ))}
                    </ol>
                )}
                <p className="pt-2 text-sm"><Link href="/analytics" className={cn("inline-flex min-h-11 items-center text-accent", LINK)}>See your analytics</Link></p>
            </Section>
        </>
    );
}

export function Profile() {
    const mounted = useMounted();
    return (
        <div className="mx-auto max-w-4xl space-y-8">
            <PageHeader title="Profile" description="Saved in this browser only. Nobody else can see it." />
            {/* Dates and saved progress exist only in the browser. */}
            {mounted ? <Details /> : <Skeleton className="h-96 w-full" />}
        </div>
    );
}
