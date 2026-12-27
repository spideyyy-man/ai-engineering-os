"use client";

import { useState } from "react";
import { Check, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { tint } from "@/components/labs/cells";
import { PROJECT_PICTURES } from "@/components/labs/pictures";
import { PageHeader } from "@/components/layout/page-header";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Select } from "@/components/ui/input";
import { GUIDES } from "@/lib/content/generated/guides";
import type { Guide, GuideStep } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { PROJECT_STATUSES, useWorkspaceStore, type Project } from "@/stores/workspace-store";
import { ProjectForm } from "./project-form";

const SUMMARY = "flex min-h-11 w-fit cursor-pointer items-center rounded-[var(--radius-sm)] text-base font-medium text-accent underline-offset-4 hover:underline";

/** One cell for each step, filled when it is done. With `onToggle`, each is a button. */
function StepCells({ guide, finished, onToggle }: { guide: Guide; finished: number[]; onToggle: (step: number) => void }) {
    const next = guide.steps.findIndex((_, i) => !finished.includes(i));
    return (
        <ol aria-label="Steps" className="flex flex-wrap gap-1.5">
            {guide.steps.map((step, i) => {
                const done = finished.includes(i);
                return (
                    <li key={step.title}>
                        <button
                            type="button"
                            aria-pressed={done}
                            aria-label={`Step ${i + 1}, ${step.title}: ${done ? "done" : "not done"}`}
                            title={step.title}
                            onClick={() => onToggle(i)}
                            className={cn(
                                "flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-base font-semibold tabular-nums text-foreground transition-colors",
                                i === next && "outline-2 outline-offset-2 outline-accent"
                            )}
                            style={{ background: tint(done ? 0.4 + (0.6 * (i + 1)) / guide.steps.length : 0) }}
                        >
                            {done ? <Check key="done" aria-hidden className="animate-pop h-5 w-5" /> : i + 1}
                        </button>
                    </li>
                );
            })}
        </ol>
    );
}

function StepText({ step }: { step: GuideStep }) {
    return (
        <div className="max-w-[68ch] space-y-2">
            <Markdown className="text-base text-foreground">{step.detail}</Markdown>
            <Markdown className="text-base text-foreground">{`**Done when:** ${step.done}`}</Markdown>
        </div>
    );
}

function AllSteps({ guide, finished = [] }: { guide: Guide; finished?: number[] }) {
    return (
        <ol className="space-y-6 pb-2 pt-3">
            {guide.steps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                    <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-sm font-semibold tabular-nums text-foreground" style={{ background: tint(finished.includes(i) ? 0.7 : 0) }}>
                        {i + 1}
                    </span>
                    <div className="min-w-0 space-y-1">
                        <h4 className="text-lg font-semibold leading-7 text-foreground">{step.title}{finished.includes(i) && <span className="font-normal text-foreground-muted"> (done)</span>}</h4>
                        <StepText step={step} />
                    </div>
                </li>
            ))}
        </ol>
    );
}

function ProjectItem({ project }: { project: Project }) {
    const { updateProject, removeProject } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [editing, setEditing] = useState(false);
    const guide = GUIDES.find((g) => g.id === project.guide);
    const finished = (project.steps ?? []).filter((s) => guide && s < guide.steps.length);
    const next = guide?.steps.findIndex((_, i) => !finished.includes(i)) ?? -1;

    const setStatus = (status: Project["status"]) => {
        updateProject(project.id, { status });
        if (status === "Shipped") log("project", project.title);
    };
    const toggle = (i: number) => updateProject(project.id, { steps: finished.includes(i) ? finished.filter((s) => s !== i) : [...finished, i] });

    return (
        <li className="space-y-5 rounded-[var(--radius-xl)] border border-border bg-surface p-5 sm:p-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h3 className="break-words text-2xl font-bold tracking-tight text-foreground">{project.title}</h3>
                    <p className="mt-1 max-w-[68ch] break-words text-base text-foreground-muted">{project.description}</p>
                    <p className="mt-1 text-sm text-foreground-muted">{[project.type, ...project.tags].join(" · ")}</p>
                    {project.link && (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-base text-accent underline-offset-4 hover:underline sm:min-h-8">
                            Open project <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                        </a>
                    )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                    <Select aria-label={`Status of ${project.title}`} value={project.status} onChange={(e) => setStatus(e.target.value as Project["status"])} className="w-32">
                        {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </Select>
                    <Dialog open={editing} onOpenChange={setEditing}>
                        <DialogTrigger asChild>
                            <Button size="icon" variant="ghost" aria-label={`Edit ${project.title}`}><Pencil className="h-4 w-4" /></Button>
                        </DialogTrigger>
                        <DialogContent title="Edit project" description="Saved in this browser only.">
                            <ProjectForm project={project} onSaved={() => setEditing(false)} />
                        </DialogContent>
                    </Dialog>
                    <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Delete ${project.title}`}
                        onClick={() => {
                            if (window.confirm(`Delete "${project.title}"? This cannot be undone.`)) removeProject(project.id);
                        }}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            {guide && (
                <>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                        <StepCells guide={guide} finished={finished} onToggle={toggle} />
                        <span className="text-base tabular-nums text-foreground-muted">{finished.length} of {guide.steps.length} steps done</span>
                    </div>
                    {next >= 0 ? (
                        <section key={next} aria-label="Next step" className="animate-rise space-y-3">
                            <h4 className="text-lg font-semibold text-foreground"><span className="font-normal text-foreground-muted">Step {next + 1}</span> {guide.steps[next].title}</h4>
                            <StepText step={guide.steps[next]} />
                            <Button size="lg" onClick={() => toggle(next)}>This step is done</Button>
                        </section>
                    ) : project.status !== "Shipped" && (
                        <div className="flex flex-wrap items-center gap-3 text-base text-foreground">
                            Every step is done. <Button size="lg" onClick={() => setStatus("Shipped")}>Mark as shipped</Button>
                        </div>
                    )}
                    <details>
                        <summary className={SUMMARY}>All {guide.steps.length} steps</summary>
                        <AllSteps guide={guide} finished={finished} />
                    </details>
                </>
            )}
        </li>
    );
}

/* One for each project type, in the order to try them. A shelf without guides is not shown. */
const SHELVES = [
    { type: "Mini project", title: "Start small", about: "A weekend or less. Good for a first project, and useful on its own." },
    { type: "Research", title: "Look inside a model", about: "Train something and measure it. Choose one of these to understand how models learn." },
    { type: "Production", title: "Build what a team would ship", about: "Tests, limits and costs included. Choose one of these to show at an interview." },
    { type: "Open source", title: "Work with others", about: "Improve something other people already use." },
];

function GuideItem({ guide: g }: { guide: Guide }) {
    const addProject = useWorkspaceStore((s) => s.addProject);
    const Picture = PROJECT_PICTURES[g.id];
    return (
        <li className="group grid gap-x-8 gap-y-4 rounded-[var(--radius-xl)] border border-border bg-surface p-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:p-6">
            {Picture && <div className="self-start rounded-[var(--radius-lg)] bg-background p-3 max-sm:max-w-64"><Picture /></div>}
            <div className="min-w-0 sm:col-start-2">
                <h3 className="text-xl font-bold tracking-tight text-foreground">{g.title}</h3>
                <p className="mt-1 max-w-[60ch] text-base text-foreground">{g.description}</p>
                <p className="mt-1 text-base text-foreground-muted">{[g.hours, `${g.steps.length} steps`, ...g.tags].join(" · ")}</p>
                <Button
                    className="mt-4 max-sm:h-11"
                    variant="outline"
                    aria-label={`Start ${g.title}`}
                    onClick={() => {
                        addProject({ title: g.title, description: g.description, type: g.type, status: "Building", tags: g.tags, link: "", guide: g.id, steps: [] });
                        /* The project moves to the top of the page. */
                        document.querySelector("main")?.scrollTo({ top: 0 });
                    }}
                >
                    Start this project
                </Button>
                <details className="mt-2">
                    <summary className={SUMMARY}>See the steps</summary>
                    <p className="max-w-[68ch] pt-2 text-base text-foreground"><strong className="font-semibold">You need:</strong> {g.needs}</p>
                    <AllSteps guide={g} />
                </details>
            </div>
        </li>
    );
}

export function Projects() {
    const projects = useWorkspaceStore((s) => s.projects);
    const [adding, setAdding] = useState(false);
    const guides = GUIDES.filter((g) => !projects.some((p) => p.guide === g.id));

    return (
        <div className="space-y-12">
            <PageHeader hero title="Projects" description="Build something real. Each guided project is cut into steps, and each step says how you can tell that it is done.">
                <Dialog open={adding} onOpenChange={setAdding}>
                    <DialogTrigger asChild><Button size="lg" variant="outline">Add your own project</Button></DialogTrigger>
                    <DialogContent title="Add a project" description="Saved in this browser only.">
                        <ProjectForm onSaved={() => setAdding(false)} />
                    </DialogContent>
                </Dialog>
            </PageHeader>

            {projects.length > 0 && (
                <section aria-labelledby="yours">
                    <h2 id="yours" className="text-2xl font-bold tracking-tight text-foreground">Your projects</h2>
                    <ul className="mt-5 space-y-5">{projects.map((p) => <ProjectItem key={p.id} project={p} />)}</ul>
                </section>
            )}

            {SHELVES.map(({ type, title, about }) => {
                const shelf = guides.filter((g) => g.type === type);
                return shelf.length > 0 && (
                    <section key={type} aria-label={title}>
                        <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
                        <p className="mt-1 max-w-[60ch] text-base text-foreground-muted">{about}</p>
                        <ul className="mt-5 grid items-start gap-5 xl:grid-cols-2">{shelf.map((g) => <GuideItem key={g.id} guide={g} />)}</ul>
                    </section>
                );
            })}
        </div>
    );
}
