"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  Code2,
  Flame,
  FlaskConical,
  Map,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { StatTile } from "@/components/shared/stat-tile";
import { useMounted } from "@/hooks/use-mounted";
import { COURSES } from "@/lib/content/courses";
import { QUESTIONS } from "@/lib/content/interview";
import {
  ACTIVITY_LABELS,
  courseStatus,
  dayKey,
  daysUntilRevision,
  interviewReadiness,
  lessonPercent,
  levelFor,
  mastery,
  overallMastery,
  streak,
  totalXp,
} from "@/lib/progress";
import { useLearnerStore } from "@/stores/learner-store";

const WEAK_BELOW = 70;

const QUICK_ACTIONS = [
  { icon: Brain, label: "Ask AI Tutor", href: "/ai-tutor", color: "bg-purple-500" },
  { icon: Code2, label: "Code Lab", href: "/labs/code", color: "bg-blue-500" },
  { icon: FlaskConical, label: "Playground", href: "/playground", color: "bg-emerald-500" },
  { icon: Target, label: "Interview", href: "/interview", color: "bg-orange-500" },
];

const ROW = "flex items-center justify-between gap-3 rounded-[var(--radius-md)] p-2 transition-colors hover:bg-surface-hover";

function Section({ icon: Icon, title, description, children }: {
  icon: React.ElementType;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-accent" />
          <CardTitle>{title}</CardTitle>
        </div>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-2">{children}</CardContent>
    </Card>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-foreground-muted">{children}</p>;

function Overview() {
  const { activities, courses, practiced } = useLearnerStore();
  const [now] = useState(() => Date.now());

  const status = (c: (typeof COURSES)[number]) => courseStatus(c.lessons.length, courses[c.slug]);
  const started = COURSES.filter((c) => courses[c.slug]);
  const active = started.filter((c) => status(c) === "started").sort((a, b) => courses[b.slug].lastAt - courses[a.slug].lastAt);
  const suggested = COURSES.find((c) => status(c) === "new");
  const continueWith = active.length ? active.slice(0, 3) : suggested ? [suggested] : [];

  const xp = totalXp(activities);
  const xpToday = xp - totalXp(activities.filter((a) => dayKey(a.at) !== dayKey(now)));
  const lessonsDone = started.reduce((sum, c) => sum + courses[c.slug].lessons.length, 0);
  const lessonsTotal = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
  const overall = overallMastery(COURSES, courses);

  const weak = started
    .map((c) => ({ ...c, score: mastery(c.lessons.length, courses[c.slug]) }))
    .filter((c) => c.score < WEAK_BELOW)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
  const revisions = started
    .filter((c) => status(c) === "completed")
    .map((c) => ({ ...c, days: daysUntilRevision(courses[c.slug].lastAt, now) }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile icon={Flame} label="Day streak" value={String(streak(activities, now))} />
        <StatTile icon={Zap} label="Total XP" value={xp.toLocaleString()} sub={`Level ${levelFor(xp).level} · +${xpToday} today`} />
        <StatTile icon={BookOpen} label="Lessons done" value={String(lessonsDone)} sub={`of ${lessonsTotal}`} />
        <StatTile icon={BarChart3} label="Overall mastery" value={`${overall}%`} sub="Across all courses" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Section
            icon={BookOpen}
            title={active.length ? "Continue learning" : "Start learning"}
            description={active.length ? "Pick up where you left off" : "Suggested next course"}
          >
            {continueWith.length === 0 && <Empty>You have completed every course. Try a mock interview or build a project.</Empty>}
            {continueWith.map((c) => {
              const percent = lessonPercent(c.lessons.length, courses[c.slug]);
              const next = c.lessons.find((_, i) => !courses[c.slug]?.lessons.includes(i));
              return (
                <Link key={c.slug} href={`/courses/${c.slug}`} className={ROW}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground">{c.title}</span>
                    <span className="block text-xs text-foreground-muted">Next: {next ? next.title : "pass the quiz"}</span>
                  </span>
                  <span className="w-20"><Progress value={percent} aria-label={`${c.title} progress`} /></span>
                  <span className="font-mono text-xs text-foreground-muted">{percent}%</span>
                  <ArrowRight className="h-3.5 w-3.5 text-foreground-subtle" />
                </Link>
              );
            })}
          </Section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatTile
              icon={Target}
              label="Interview readiness"
              value={`${interviewReadiness(overall, practiced.length, QUESTIONS.length)}%`}
              sub="Half mastery, half questions practised"
            />
            <StatTile
              icon={CheckCircle2}
              label="Courses completed"
              value={String(started.filter((c) => status(c) === "completed").length)}
              sub={`of ${COURSES.length}`}
            />
          </div>

          <Section icon={TrendingUp} title="Recent activity">
            {activities.length === 0 && <Empty>What you finish will be listed here.</Empty>}
            {activities.slice(-5).reverse().map((a, i) => (
              <div key={i} className="flex items-start justify-between gap-4 text-sm">
                <p className="text-foreground">{ACTIVITY_LABELS[a.kind]}: {a.label}</p>
                <p className="shrink-0 text-xs text-foreground-muted">{new Date(a.at).toLocaleDateString()}</p>
              </div>
            ))}
          </Section>
        </div>

        <div className="space-y-4">
          <Section icon={Sparkles} title="Quick actions">
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ACTIONS.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-border p-3 text-sm font-medium text-foreground transition-all hover:border-border-hover hover:bg-surface-hover"
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] ${action.color}`}>
                    <action.icon className="h-3.5 w-3.5 text-white" />
                  </span>
                  {action.label}
                </Link>
              ))}
            </div>
          </Section>

          <Section icon={AlertTriangle} title="Weak topics" description={`Started courses below ${WEAK_BELOW}% mastery`}>
            {weak.length === 0 && <Empty>{started.length ? "None right now." : "Start a course to see these."}</Empty>}
            {weak.map((c) => (
              <Link key={c.slug} href={`/courses/${c.slug}`} className={ROW}>
                <span className="text-sm text-foreground">{c.topic}</span>
                <Badge variant="secondary">{c.score}%</Badge>
              </Link>
            ))}
          </Section>

          <Section icon={Calendar} title="Upcoming revision" description="A week after you last studied a completed course">
            {revisions.length === 0 && <Empty>Complete a course to schedule revision.</Empty>}
            {revisions.map((c) => (
              <Link key={c.slug} href={`/courses/${c.slug}`} className={ROW}>
                <span className="text-sm text-foreground">{c.topic}</span>
                <Badge variant={c.days <= 0 ? "default" : "secondary"}>{c.days <= 0 ? "Due" : c.days === 1 ? "Tomorrow" : `In ${c.days} days`}</Badge>
              </Link>
            ))}
          </Section>
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const mounted = useMounted();
  return (
    <div className="space-y-6">
      <PageHeader title="Welcome 👋" description="Your AI engineering progress, saved in this browser.">
        <Button asChild>
          <Link href="/roadmap">
            <Map className="h-4 w-4" />
            View roadmap
          </Link>
        </Button>
      </PageHeader>
      {/* Dates and saved progress exist only in the browser. */}
      {mounted ? <Overview /> : <Skeleton className="h-96 w-full" />}
    </div>
  );
}
