"use client";

import { useState } from "react";
import Link from "next/link";
import { Grid, Picture } from "@/components/labs/cells";
import { heat } from "@/lib/heat";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { CATALOG } from "@/lib/content/generated/catalog";
import { ACTIVITY_LABELS, courseStatus, levelFor, streak, totalXp, type ActivityKind } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

/* Badges drawn in 5 by 5 cells: # is warm, o is cold. */
const BADGE_ART: Record<string, string[]> = {
    "First lesson": ["..#..", ".##..", "..#..", "..#..", ".ooo."],
    "Perfect score": ["....#", "...##", "#.##.", "###..", ".#..."],
    "Course complete": ["#####", "#ooo#", "#ooo#", "#####", ".#.#."],
    "On a roll": ["#####", "...#.", "..#..", ".#...", ".#..."],
    Tinkerer: [".###.", "..#..", ".ooo.", "#####", "#####"],
    "Interview ready": ["#####", "#o.o#", "#####", ".##..", ".#..."],
    "Shipped it": ["..#..", ".#o#.", ".###.", "#####", "o.o.o"],
    Graduate: ["..#..", "#####", ".###.", ".ooo.", "....o"],
};

function BadgeArt({ title, earned }: { title: string; earned: boolean }) {
    return (
        <Picture width={77} height={77} className="w-16 shrink-0">
            <Grid x={2} y={2} size={12.5} rows={BADGE_ART[title].map((row) => [...row].map((cell) => (!earned ? (cell === "." ? null : 0) : cell === "#" ? 0.95 : cell === "o" ? -0.8 : null)))} />
        </Picture>
    );
}

const LINK = "underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
    return (
        <section aria-labelledby={id}>
            <h2 id={id} className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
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
                <h2 className="break-words text-4xl font-bold tracking-tight text-foreground">{name || "AI engineering learner"}</h2>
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
                <div className="max-w-md space-y-3">
                    <div className="flex items-baseline justify-between text-base text-foreground-muted">
                        <span className="font-semibold text-foreground">Level {level}</span>
                        <span className="tabular-nums">{xp} of {next} XP to level {level + 1}</span>
                    </div>
                    <div role="progressbar" aria-label={`Progress to level ${level + 1}`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="flex gap-1">
                        {Array.from({ length: 10 }, (_, i) => <span key={i} className="animate-pop h-7 flex-1 rounded-[var(--radius-xs)]" style={{ background: heat(percent >= (i + 1) * 10 ? 0.5 + i / 20 : 0), "--i": i } as React.CSSProperties} />)}
                    </div>
                </div>
            </div>

            <Section id="badges" title={`Badges, ${badges.filter((b) => b.earned).length} of ${badges.length}`}>
                <ul className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
                    {badges.map(({ title, how, earned }) => (
                        <li key={title} className="flex items-center gap-4">
                            <BadgeArt title={title} earned={earned} />
                            <p className="text-base text-foreground-muted">
                                <span className={cn("block", earned && "font-semibold text-foreground")}>{title}{earned && <span className="sr-only"> (earned)</span>}</span>
                                {how}
                            </p>
                        </li>
                    ))}
                </ul>
                {completed > 0 && <p className="pt-3 text-sm"><Link href="/courses/completed" className={cn("inline-flex min-h-11 items-center text-accent", LINK)}>See your certificates</Link></p>}
            </Section>

            <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
                <Section id="saved" title="Saved lessons and notes">
                    {saved.length === 0 ? (
                        <p className="py-3 text-base text-foreground-muted">Save a lesson, or write a note in one, and it appears here.</p>
                    ) : (
                        <ul className="mt-3 divide-y divide-border">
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
                <Section id="recent" title="Recent activity">
                    {activities.length === 0 ? (
                        <p className="py-3 text-base text-foreground-muted">What you finish is listed here.</p>
                    ) : (
                        <ol className="mt-3 divide-y divide-border">
                            {activities.slice(-8).toReversed().map((a, i) => (
                                <li key={i} className="flex flex-col gap-x-6 py-3 text-sm sm:flex-row sm:justify-between">
                                    <span className="text-foreground">{ACTIVITY_LABELS[a.kind]}: {a.label}</span>
                                    <span className="shrink-0 text-foreground-muted">{new Date(a.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                                </li>
                            ))}
                        </ol>
                    )}
                    <p className="pt-2 text-sm"><Link href="/analytics" className={cn("inline-flex min-h-11 items-center text-accent", LINK)}>See all your progress</Link></p>
                </Section>
            </div>
        </>
    );
}

export function Profile() {
    const mounted = useMounted();
    return (
        <div className="space-y-10">
            <PageHeader title="Profile" description="Saved in this browser only. Nobody else can see it." />
            {/* Dates and saved progress exist only in the browser. */}
            {mounted ? <Details /> : <Skeleton className="h-96 w-full" />}
        </div>
    );
}
