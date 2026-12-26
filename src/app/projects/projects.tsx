"use client";

import { useState } from "react";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { GUIDES } from "@/lib/content/generated/guides";
import type { Guide } from "@/lib/content/types";
import { useLearnerStore } from "@/stores/learner-store";
import { PROJECT_STATUSES, useWorkspaceStore, type Project } from "@/stores/workspace-store";
import { ProjectForm } from "./project-form";

const SUMMARY = "flex min-h-11 w-fit cursor-pointer items-center rounded-[var(--radius-sm)] text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** A checklist when `onToggle` is given, a preview without it. */
function Steps({ guide, finished = [], onToggle }: { guide: Guide; finished?: number[]; onToggle?: (step: number) => void }) {
    return (
        <ol className="space-y-5 pb-2 pt-3">
            {guide.steps.map((step, i) => {
                const done = finished.includes(i);
                return (
                    <li key={step.title} className="flex gap-3">
                        {onToggle ? (
                            <label className="-ml-3 -mt-2.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
                                <input type="checkbox" checked={done} onChange={() => onToggle(i)} aria-label={`Step ${i + 1}: ${step.title}`} className="h-5 w-5 cursor-pointer accent-accent" />
                            </label>
                        ) : (
                            <span aria-hidden className="w-5 shrink-0 text-base tabular-nums text-foreground-muted">{i + 1}</span>
                        )}
                        <div className="min-w-0 max-w-[68ch] space-y-1">
                            <h4 className="text-base font-medium text-foreground">{step.title}</h4>
                            {!done && (
                                <>
                                    <Markdown className="text-base">{step.detail}</Markdown>
                                    <Markdown className="text-base">{`**Done when:** ${step.done}`}</Markdown>
                                </>
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

function ProjectItem({ project }: { project: Project }) {
    const { updateProject, removeProject } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [editing, setEditing] = useState(false);
    const guide = GUIDES.find((g) => g.id === project.guide);
    const finished = project.steps ?? [];
    const next = guide?.steps.find((_, i) => !finished.includes(i));

    const setStatus = (status: Project["status"]) => {
        updateProject(project.id, { status });
        if (status === "Shipped") log("project", project.title);
    };

    return (
        <li className="space-y-2 py-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h3 className="break-words text-base font-medium text-foreground">{project.title}</h3>
                    <p className="mt-1 max-w-[68ch] break-words text-sm text-foreground-muted">{project.description}</p>
                    <p className="mt-1 text-sm text-foreground-muted">{[project.type, ...project.tags].join(" · ")}</p>
                    {project.link && (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm text-accent underline-offset-4 hover:underline sm:min-h-8">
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
                    <div className="flex items-center gap-3">
                        <Progress value={(100 * finished.length) / guide.steps.length} aria-label={`Steps done in ${project.title}`} className="h-1.5 max-w-xs" />
                        <span className="whitespace-nowrap text-sm tabular-nums text-foreground-muted">{finished.length} of {guide.steps.length} steps</span>
                    </div>
                    {!next && project.status !== "Shipped" && (
                        <p className="flex flex-wrap items-center gap-3 text-sm text-foreground">
                            Every step is done. <Button size="sm" onClick={() => setStatus("Shipped")}>Mark as shipped</Button>
                        </p>
                    )}
                    <details>
                        <summary className={SUMMARY}>{next ? `Next: ${next.title}` : "All steps"}</summary>
                        <Steps
                            guide={guide}
                            finished={finished}
                            onToggle={(i) => updateProject(project.id, { steps: finished.includes(i) ? finished.filter((s) => s !== i) : [...finished, i] })}
                        />
                    </details>
                </>
            )}
        </li>
    );
}

export function Projects() {
    const { projects, addProject } = useWorkspaceStore();
    const [adding, setAdding] = useState(false);
    const guides = GUIDES.filter((g) => !projects.some((p) => p.guide === g.id));

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            <PageHeader title="Projects" description="Build something real. Follow a guided project, or track your own.">
                <Dialog open={adding} onOpenChange={setAdding}>
                    <DialogTrigger asChild><Button variant="outline">Add your own</Button></DialogTrigger>
                    <DialogContent title="Add a project" description="Saved in this browser only.">
                        <ProjectForm onSaved={() => setAdding(false)} />
                    </DialogContent>
                </Dialog>
            </PageHeader>

            {projects.length > 0 && (
                <section aria-labelledby="yours">
                    <h2 id="yours" className="border-b border-border pb-2 text-lg font-semibold text-foreground">Your projects</h2>
                    <ul className="divide-y divide-border">{projects.map((p) => <ProjectItem key={p.id} project={p} />)}</ul>
                </section>
            )}

            {guides.length > 0 && (
                <section aria-labelledby="guided">
                    <h2 id="guided" className="border-b border-border pb-2 text-lg font-semibold text-foreground">Guided projects</h2>
                    <ul className="divide-y divide-border">
                        {guides.map((g) => (
                            <li key={g.id} className="py-5">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                                    <div className="min-w-0">
                                        <h3 className="text-base font-medium text-foreground">{g.title}</h3>
                                        <p className="mt-1 max-w-[68ch] text-sm text-foreground-muted">{g.description}</p>
                                        <p className="mt-1 text-sm text-foreground-muted">{[g.type, g.hours, ...g.tags].join(" · ")}</p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="shrink-0 max-sm:w-fit"
                                        aria-label={`Start ${g.title}`}
                                        onClick={() => {
                                            addProject({ title: g.title, description: g.description, type: g.type, status: "Building", tags: g.tags, link: "", guide: g.id, steps: [] });
                                            /* The project moves to the top of the page. */
                                            document.querySelector("main")?.scrollTo({ top: 0 });
                                        }}
                                    >
                                        Start
                                    </Button>
                                </div>
                                <details>
                                    <summary className={SUMMARY}>See the {g.steps.length} steps</summary>
                                    <p className="max-w-[68ch] pt-2 text-base text-foreground-muted"><strong className="font-medium text-foreground">You need:</strong> {g.needs}</p>
                                    <Steps guide={g} />
                                </details>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
