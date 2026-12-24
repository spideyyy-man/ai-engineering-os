"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Flame,
  Zap,
  BookOpen,
  Target,
  Brain,
  Code2,
  FlaskConical,
  Calendar,
  TrendingUp,
  Award,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/page-header";

/* ------- Animation Helpers ------- */
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

/* ------- Stat Card ------- */
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color: string;
}) {
  return (
    <motion.div variants={item}>
      <Card className="hover:border-border-hover transition-all hover:shadow-md">
        <CardContent className="flex items-center gap-4 p-4">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-medium text-foreground-muted">{label}</p>
            <p className="text-xl font-bold tracking-tight text-foreground">{value}</p>
            {sub && <p className="text-[11px] text-foreground-subtle">{sub}</p>}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------- Continue Learning Card ------- */
function ContinueLearning() {
  return (
    <motion.div variants={item}>
      <Card className="group relative overflow-hidden hover:border-border-hover transition-all hover:shadow-md">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent" />
        <CardHeader>
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-accent" />
            <CardTitle>Continue Learning</CardTitle>
          </div>
          <CardDescription>Pick up where you left off</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { title: "Transformer Architecture", module: "NLP · Lesson 12", progress: 68 },
            { title: "Self-Attention Mechanism", module: "Transformers · Lesson 3", progress: 35 },
            { title: "RAG Pipeline Design", module: "RAG · Lesson 1", progress: 12 },
          ].map((lesson) => (
            <div key={lesson.title} className="group/item flex items-center gap-3 rounded-[var(--radius-md)] p-2 transition-colors hover:bg-surface-hover cursor-pointer">
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{lesson.title}</p>
                <p className="text-xs text-foreground-muted">{lesson.module}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-20">
                  <Progress value={lesson.progress} />
                </div>
                <span className="text-xs font-mono text-foreground-muted">{lesson.progress}%</span>
                <ArrowRight className="h-3.5 w-3.5 text-foreground-subtle opacity-0 transition-opacity group-hover/item:opacity-100" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------- Quick Actions ------- */
function QuickActions() {
  const actions = [
    { icon: Brain, label: "Ask AI Tutor", href: "/ai-tutor", color: "bg-purple-500" },
    { icon: Code2, label: "Code Lab", href: "/labs/code", color: "bg-blue-500" },
    { icon: FlaskConical, label: "Playground", href: "/playground", color: "bg-emerald-500" },
    { icon: Target, label: "Daily Quiz", href: "/interview", color: "bg-orange-500" },
  ];

  return (
    <motion.div variants={item}>
      <Card className="hover:border-border-hover transition-all hover:shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <CardTitle>Quick Actions</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {actions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-border p-3 text-sm font-medium text-foreground transition-all hover:bg-surface-hover hover:border-border-hover cursor-pointer"
              >
                <div className={`flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] ${action.color}`}>
                  <action.icon className="h-3.5 w-3.5 text-white" />
                </div>
                {action.label}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------- Weak Concepts ------- */
function WeakConcepts() {
  return (
    <motion.div variants={item}>
      <Card className="hover:border-border-hover transition-all hover:shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <CardTitle>Weak Concepts</CardTitle>
          </div>
          <CardDescription>Concepts that need revision</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { label: "Backpropagation", score: 42 },
            { label: "Attention Masks", score: 55 },
            { label: "Gradient Clipping", score: 38 },
          ].map((concept) => (
            <div key={concept.label} className="flex items-center justify-between rounded-[var(--radius-md)] p-2 transition-colors hover:bg-surface-hover cursor-pointer">
              <span className="text-sm text-foreground">{concept.label}</span>
              <Badge variant="warning">{concept.score}%</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------- Upcoming Revisions ------- */
function UpcomingRevisions() {
  return (
    <motion.div variants={item}>
      <Card className="hover:border-border-hover transition-all hover:shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-info" />
            <CardTitle>Upcoming Revisions</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { label: "Loss Functions", due: "Today", urgent: true },
            { label: "CNN Architectures", due: "Tomorrow", urgent: false },
            { label: "Word Embeddings", due: "In 3 days", urgent: false },
          ].map((rev) => (
            <div key={rev.label} className="flex items-center justify-between rounded-[var(--radius-md)] p-2 transition-colors hover:bg-surface-hover cursor-pointer">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-foreground-subtle" />
                <span className="text-sm text-foreground">{rev.label}</span>
              </div>
              <Badge variant={rev.urgent ? "destructive" : "secondary"}>{rev.due}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------- Readiness Cards ------- */
function ReadinessCard({ title, score, icon: Icon }: { title: string; score: number; icon: React.ElementType }) {
  return (
    <motion.div variants={item}>
      <Card className="hover:border-border-hover transition-all hover:shadow-md">
        <CardContent className="flex items-center gap-4 p-4">
          <div className="relative flex h-14 w-14 items-center justify-center">
            <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="4" className="text-foreground/5" />
              <circle
                cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="4"
                className="text-accent"
                strokeDasharray={`${(score / 100) * 150.8} 150.8`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xs font-bold text-foreground">{score}%</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <div className="mt-1 flex items-center gap-1 text-xs text-foreground-muted">
              <Icon className="h-3 w-3" />
              <span>{score >= 70 ? "On track" : "Needs work"}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------- Recent Activity ------- */
function RecentActivity() {
  return (
    <motion.div variants={item}>
      <Card className="hover:border-border-hover transition-all hover:shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-success" />
            <CardTitle>Recent Activity</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { action: "Completed lesson: Tokenization", time: "2h ago", icon: CheckCircle2 },
            { action: "Scored 85% on NLP Quiz", time: "4h ago", icon: Award },
            { action: "Submitted RAG Pipeline project", time: "1d ago", icon: Code2 },
            { action: "Read paper: Attention is All You Need", time: "2d ago", icon: BookOpen },
          ].map((activity) => (
            <div key={activity.action} className="flex items-start gap-3 text-sm">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10">
                <activity.icon className="h-3 w-3 text-accent" />
              </div>
              <div className="flex-1">
                <p className="text-foreground">{activity.action}</p>
                <p className="text-xs text-foreground-subtle">{activity.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ============================================================
   Dashboard Page
   ============================================================ */
export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Welcome back 👋"
        description="Here's your AI Engineering progress for today."
      >
        <Button asChild>
          <Link href="/roadmap">
            <Sparkles className="h-4 w-4" />
            Daily Plan
          </Link>
        </Button>
      </PageHeader>

      {/* Stats row */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard icon={Flame} label="Day Streak" value="12" sub="Best: 28 days" color="bg-orange-500" />
        <StatCard icon={Zap} label="Total XP" value="4,280" sub="+120 today" color="bg-yellow-500" />
        <StatCard icon={BookOpen} label="Lessons Done" value="47" sub="of 312 total" color="bg-blue-500" />
        <StatCard icon={BarChart3} label="Mastery Score" value="64%" sub="Intermediate" color="bg-emerald-500" />
      </motion.div>

      {/* Main grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {/* Col 1+2 */}
        <div className="space-y-4 lg:col-span-2">
          <ContinueLearning />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ReadinessCard title="Interview Readiness" score={42} icon={Target} />
            <ReadinessCard title="Production Readiness" score={28} icon={Code2} />
          </div>
          <RecentActivity />
        </div>

        {/* Col 3 */}
        <div className="space-y-4">
          <QuickActions />
          <WeakConcepts />
          <UpcomingRevisions />
        </div>
      </motion.div>
    </div>
  );
}
