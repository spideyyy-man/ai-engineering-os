"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ChevronLeft, CircleUserRound, Menu, Monitor, Moon, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { PAGES } from "@/lib/constants";
import { CATALOG } from "@/lib/content/generated/catalog";
import { crumbs } from "@/lib/crumbs";
import { activeCourses, minutesByDay } from "@/lib/home";
import { nextLesson } from "@/lib/progress";
import { stageId, stageOfCourse } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { useCommandPaletteStore, useSidebarStore } from "@/stores/ui-store";
import { Wordmark } from "./sidebar";

/** The way back to the lesson that is next, from any page that is not about it. */
function Continue() {
    const courses = useLearnerStore((s) => s.courses);
    const course = activeCourses(CATALOG, courses)[0];
    if (!course) return null;
    const lesson = nextLesson(course, courses[course.slug]);
    return (
        <Link data-stage={stageId(stageOfCourse(course.slug))} href={`/courses/${course.slug}/${lesson?.slug ?? "quiz"}`} className="hidden h-9 min-w-0 items-center gap-2.5 rounded-[var(--radius-sm)] text-sm text-foreground-muted hover:text-foreground lg:flex">
            <span aria-hidden className="h-3 w-3 shrink-0 rounded-[3px] bg-stage" />
            <span className="truncate">Continue: <span className="font-medium text-foreground">{lesson?.title ?? `${course.title} quiz`}</span></span>
        </Link>
    );
}

/** Top-level pages have no breadcrumbs: their heading already says where you are. Small screens show the way back up, or the name of the app. */
function Breadcrumbs() {
    const pathname = usePathname();
    const trail = crumbs(pathname, PAGES, CATALOG);
    if (trail.length < 2) return <><div className="lg:hidden"><Wordmark /></div>{pathname !== "/" && <Continue />}</>;
    return (
        <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex min-w-0 items-center text-sm text-foreground-muted">
                {trail.map(({ label, href }, i) => {
                    const isLast = i === trail.length - 1;
                    const isParent = i === trail.length - 2;
                    return (
                        <li key={href} className={cn("items-center", isLast ? "hidden min-w-0 lg:flex" : isParent ? "flex min-w-0" : "hidden shrink-0 lg:flex")}>
                            {i > 0 && <span aria-hidden className="mx-2 hidden text-foreground-subtle lg:inline">/</span>}
                            {isLast ? (
                                <span aria-current="page" className="truncate text-foreground">{label}</span>
                            ) : (
                                <Link href={href} className="flex h-11 min-w-0 items-center gap-1 rounded-[var(--radius-sm)] hover:text-foreground">
                                    <ChevronLeft className="h-4 w-4 shrink-0 lg:hidden" aria-hidden />
                                    <span className="truncate">{label}</span>
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

const THEMES = [
    { value: "light", icon: Sun, next: "dark" },
    { value: "dark", icon: Moon, next: "system" },
    { value: "system", icon: Monitor, next: "light" },
];

function ThemeSwitcher() {
    const { theme, setTheme } = useTheme();
    const mounted = useMounted();
    const current = THEMES.find((t) => t.value === theme) ?? THEMES[1];
    const label = `Theme: ${current.value}. Change to ${current.next}`;
    return (
        <Button
            variant="ghost"
            size="icon"
            disabled={!mounted}
            onClick={() => setTheme(current.next)}
            aria-label={mounted ? label : "Theme"}
            title={mounted ? label : undefined}
        >
            {mounted && <current.icon className="h-[18px] w-[18px]" />}
        </Button>
    );
}

/** Five cells that fill as today's goal gets nearer. */
function Today() {
    const { activities, goal } = useLearnerStore();
    const [now] = useState(() => Date.now());
    if (!activities.length) return null;
    const [{ minutes }] = minutesByDay(activities, now, 1);
    const label = `Today: ${minutes} of ${goal} minutes`;
    return (
        <Link href="/analytics" aria-label={`${label}. See your progress`} title={label} className="hidden h-9 items-center gap-1 rounded-[var(--radius-sm)] px-2 hover:bg-surface-hover lg:flex">
            {Array.from({ length: 5 }, (_, i) => <span key={i} aria-hidden className={cn("h-3 w-3 rounded-[3px]", minutes >= (goal * (i + 1)) / 5 ? "bg-[hsl(var(--cell-high))]" : "bg-foreground/15")} />)}
        </Link>
    );
}

export function Topbar() {
    const openSearch = useCommandPaletteStore((s) => s.setOpen);
    const openMenu = useSidebarStore((s) => s.setOpen);
    const mounted = useMounted();
    const isMac = mounted && /Mac|iPhone|iPad/.test(navigator.userAgent);
    return (
        <header className="h-14 shrink-0 border-b border-border">
            {/* As wide as the page below it. */}
            <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-2 lg:gap-6 lg:px-8">
                <div className="flex min-w-0 items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-11 w-11 lg:hidden" onClick={() => openMenu(true)} aria-label="Open menu">
                        <Menu className="h-5 w-5" />
                    </Button>
                    <Breadcrumbs />
                </div>
                <div className="flex shrink-0 items-center lg:-mr-2 lg:gap-1">
                    <button onClick={() => openSearch(true)} className="mr-2 hidden h-9 w-64 cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border border-border bg-surface px-3 text-sm text-foreground-muted hover:border-border-hover hover:text-foreground lg:flex">
                        <Search className="h-4 w-4 shrink-0" aria-hidden />
                        <span className="flex-1 text-left">Search</span>
                        {mounted && <kbd className="font-sans text-xs">{isMac ? "⌘ K" : "Ctrl K"}</kbd>}
                    </button>
                    <Button variant="ghost" size="icon" className="h-11 w-11 lg:hidden" onClick={() => openSearch(true)} aria-label="Search">
                        <Search className="h-[18px] w-[18px]" />
                    </Button>
                    <Today />
                    <ThemeSwitcher />
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/profile" aria-label="Profile" title="Profile"><CircleUserRound className="h-[18px] w-[18px]" /></Link>
                    </Button>
                </div>
            </div>
        </header>
    );
}
