"use client";

import Link from "next/link";
import { CourseArt } from "@/components/art/course-art";
import { CATALOG } from "@/lib/content/generated/catalog";
import { ROADMAPS } from "@/lib/content/roadmaps";
import { cn } from "@/lib/utils";
import { LiveArray } from "./live-array";
import { Subjects } from "./subjects";

const titleOf = (slug: string) => CATALOG.find((c) => c.slug === slug)?.title ?? slug;
const course = (slug: string, detail: string) => ({ label: titleOf(slug), detail, href: `/courses/${slug}` });

/* Each picture is five by three cells: 0 is empty, - is low and + is high. */
const CHOICES = [
    {
        title: "Learn a topic",
        text: "Pick a course. Start wherever you like.",
        picture: ["+++++", "+++00", "00000"],
        links: [
            course("numpy", "Arrays, by experiment"),
            course("machine-learning-basics", "How a model learns"),
            course("transformers", "What is inside an LLM"),
            course("agents", "Models that use tools"),
        ],
        all: { label: `All ${CATALOG.length} courses`, href: "/courses" },
    },
    {
        title: "Practise with code",
        text: "Change it, run it, see what happens.",
        picture: ["-0-0-", "0-+-0", "-0-0-"],
        links: [
            { label: "Array playground", detail: "Try NumPy and see the cells", href: "/playground/arrays" },
            { label: "Notebook", detail: "Your own Python, cell by cell", href: "/labs/notebook" },
            { label: "Tokenizer", detail: "Watch text become tokens", href: "/playground/tokenizer" },
            { label: "Projects", detail: "Build something, step by step", href: "/projects" },
        ],
        all: { label: "All labs", href: "/labs" },
    },
    {
        title: "Follow a roadmap",
        text: "Only if you want an order to follow.",
        picture: ["000++", "0-+00", "--000"],
        links: ROADMAPS.slice(0, 4).map((r) => ({ label: r.title, detail: `${r.courses.length} courses`, href: `/roadmaps/${r.slug}` })),
        all: { label: "All roadmaps", href: "/roadmaps" },
    },
];

const STARTING_POINTS = [
    { label: "New to machine learning", detail: "You can read a little code", course: "python-for-ai", then: "NumPy comes next." },
    { label: "Know machine learning, new to LLMs", detail: "You have trained a model before", course: "transformers" },
    { label: "Already building with LLMs", detail: "You have called a model from your own code", course: "llm-production" },
];

const FILL: Record<string, string> = { "0": "--cell-zero", "-": "--cell-low", "+": "--cell-high" };

export function Welcome() {
    const lessons = CATALOG.reduce((sum, c) => sum + c.lessons.length, 0);
    return (
        <div className="space-y-20 pb-12 lg:space-y-24">
            <LiveArray>
                <div>
                    <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl xl:text-6xl">Learn AI by running the code yourself</h1>
                    <p className="mt-4 max-w-[52ch] text-pretty text-lg text-foreground-muted">
                        {CATALOG.length} courses and {lessons} short lessons, from your first array to working agents. Free, and no account needed.
                    </p>
                </div>
            </LiveArray>

            <section aria-labelledby="choices">
                <h2 id="choices" className="text-3xl font-bold tracking-tight sm:text-4xl">What do you want to do?</h2>
                <div className="mt-8 grid gap-x-10 gap-y-12 lg:grid-cols-3">
                    {CHOICES.map(({ title, text, picture, links, all }) => (
                        <section key={title} className="min-w-0">
                            <div className="flex items-center gap-4">
                                <svg aria-hidden viewBox="0 0 49 29" className="w-20 shrink-0">
                                    {picture.flatMap((row, r) => [...row].map((cell, c) => <rect key={`${r}-${c}`} x={c * 10} y={r * 10} width={9} height={9} rx={2} style={{ fill: `hsl(var(${FILL[cell]}))` }} />))}
                                </svg>
                                <div>
                                    <h3 className="text-xl font-semibold">{title}</h3>
                                    <p className="text-sm text-foreground-muted">{text}</p>
                                </div>
                            </div>
                            <ul className="mt-5 border-t border-border">
                                {[...links, { ...all, detail: "" }].map(({ label, detail, href }) => (
                                    <li key={href} className="border-b border-border">
                                        <Link href={href} className={cn("group flex min-h-12 items-baseline justify-between gap-4 py-3 hover:text-accent", !detail && "text-accent")}>
                                            <span className="font-medium">{label}</span>
                                            {detail && <span className="shrink-0 text-right text-sm text-foreground-muted">{detail}</span>}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </section>

            <section aria-labelledby="subjects">
                <h2 id="subjects" className="text-3xl font-bold tracking-tight sm:text-4xl">Every course, by subject</h2>
                <p className="mb-8 mt-2 text-foreground-muted">Nothing is locked. Each small square is a lesson.</p>
                <Subjects />
            </section>

            <section aria-labelledby="start">
                <h2 id="start" className="text-2xl font-bold tracking-tight">Not sure where to start?</h2>
                <ul className="mt-6 grid gap-6 lg:grid-cols-3">
                    {STARTING_POINTS.map((p) => (
                        <li key={p.course}>
                            <Link href={`/courses/${p.course}`} className="group flex items-center gap-4">
                                <CourseArt slug={p.course} className="w-32 shrink-0 rounded-[var(--radius-md)]" />
                                <span className="min-w-0 text-sm text-foreground-muted">
                                    <span className="block text-base font-semibold leading-snug text-foreground">{p.label}</span>
                                    <span className="block">{p.detail}</span>
                                    <span className="mt-1 block text-accent group-hover:underline">Start with {titleOf(p.course)}</span>
                                    {p.then}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
