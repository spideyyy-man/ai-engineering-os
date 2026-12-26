"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, ExternalLink, FolderKanban, ListChecks, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterChips } from "@/components/shared/filter-chips";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { GUIDES } from "@/lib/content/generated/guides";
import type { Guide } from "@/lib/content/types";
import { useLearnerStore } from "@/stores/learner-store";
import { PROJECT_STATUSES, PROJECT_TYPES, useWorkspaceStore, type Project } from "@/stores/workspace-store";

const FILTERS = ["All", ...PROJECT_TYPES] as const;

const schema = z.object({
    title: z.string().trim().min(1, "Give the project a title.").max(80, "Use at most 80 characters."),
    description: z.string().trim().max(300, "Use at most 300 characters."),
    type: z.enum(PROJECT_TYPES),
    status: z.enum(PROJECT_STATUSES),
    tags: z.string(),
    /* Only web links: this value is used as an href. */
    link: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Enter a full link that starts with https://" })]),
});

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <label className="block space-y-1.5 text-xs font-medium text-foreground-muted">
            <span>{label}</span>
            {children}
            {error && <span role="alert" className="block text-destructive">{error}</span>}
        </label>
    );
}

function NewProjectForm({ onSaved }: { onSaved: () => void }) {
    const addProject = useWorkspaceStore((s) => s.addProject);
    const log = useLearnerStore((s) => s.log);
    const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
        resolver: zodResolver(schema),
        defaultValues: { title: "", description: "", type: "Mini project", status: "Idea", tags: "", link: "" },
    });

    const save = handleSubmit((values) => {
        const tags = [...new Set(values.tags.split(",").map((t) => t.trim()).filter(Boolean))];
        addProject({ ...values, tags });
        if (values.status === "Shipped") log("project", values.title);
        onSaved();
    });

    return (
        <form onSubmit={save} noValidate className="space-y-4">
            <Field label="Title" error={errors.title?.message}><Input aria-invalid={!!errors.title} {...register("title")} /></Field>
            <Field label="Description" error={errors.description?.message}><Textarea rows={3} aria-invalid={!!errors.description} {...register("description")} /></Field>
            <div className="grid grid-cols-2 gap-3">
                <Field label="Type"><Select {...register("type")}>{PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></Field>
                <Field label="Status"><Select {...register("status")}>{PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
            </div>
            <Field label="Tags, separated by commas"><Input placeholder="RAG, Evals" {...register("tags")} /></Field>
            <Field label="Link (optional)" error={errors.link?.message}><Input type="url" placeholder="https://github.com/…" aria-invalid={!!errors.link} {...register("link")} /></Field>
            <Button type="submit">Add project</Button>
        </form>
    );
}

/** The steps of a guided project, as a checklist. */
function GuideDialog({ guide, project }: { guide: Guide; project: Project }) {
    const updateProject = useWorkspaceStore((s) => s.updateProject);
    const steps = project.steps ?? [];

    const toggle = (index: number) =>
        updateProject(project.id, {
            steps: steps.includes(index) ? steps.filter((s) => s !== index) : [...steps, index],
            status: project.status === "Idea" ? "Building" : project.status,
        });

    return (
        <Dialog>
            <div className="space-y-2">
                <Progress value={(100 * steps.length) / guide.steps.length} aria-label={`Steps finished in ${project.title}`} />
                <DialogTrigger asChild>
                    <Button size="sm" variant="outline"><ListChecks className="h-3.5 w-3.5" /> Steps · {steps.length} of {guide.steps.length}</Button>
                </DialogTrigger>
            </div>
            <DialogContent title={guide.title} description={`You need: ${guide.needs}`} className="max-w-2xl">
                <ol className="space-y-3">
                    {guide.steps.map((step, i) => (
                        <li key={step.title}>
                            <label className="flex cursor-pointer gap-3 rounded-[var(--radius-md)] border border-border p-3">
                                <input type="checkbox" checked={steps.includes(i)} onChange={() => toggle(i)} className="mt-0.5 h-4 w-4 shrink-0 accent-accent" />
                                <span className="space-y-1 text-sm text-foreground-muted">
                                    <span className="block font-medium text-foreground">{i + 1}. {step.title}</span>
                                    <span className="block">{step.detail}</span>
                                    <span className="block"><strong className="font-medium text-foreground">Done when:</strong> {step.done}</span>
                                </span>
                            </label>
                        </li>
                    ))}
                </ol>
            </DialogContent>
        </Dialog>
    );
}

export default function ProjectsPage() {
    const { projects, addProject, updateProject, removeProject } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
    const [open, setOpen] = useState(false);
    const guides = GUIDES.filter((g) => !projects.some((p) => p.guide === g.id) && (filter === "All" || g.type === filter));
    const visible = projects.filter((p) => filter === "All" || p.type === filter);

    const setStatus = (project: Project, status: Project["status"]) => {
        updateProject(project.id, { status });
        if (status === "Shipped") log("project", project.title);
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Projects" description="Plan what you'll build and track it until it ships.">
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild><Button><Plus className="h-4 w-4" /> New project</Button></DialogTrigger>
                    <DialogContent title="New project" description="Saved in this browser only.">
                        <NewProjectForm onSaved={() => { setOpen(false); setFilter("All"); }} />
                    </DialogContent>
                </Dialog>
            </PageHeader>
            <FilterChips label="Project type" options={FILTERS} value={filter} onChange={setFilter} />
            {visible.length === 0 ? (
                <EmptyState icon={FolderKanban} title="No projects here" description="Start a guided project below, or add your own with New project." />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map((project) => {
                        const guide = GUIDES.find((g) => g.id === project.guide);
                        return (
                            <Card key={project.id}>
                                <CardContent className="flex h-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge variant="secondary">{project.type}</Badge>
                                        <Button
                                            size="icon-sm"
                                            variant="ghost"
                                            aria-label={`Delete ${project.title}`}
                                            onClick={() => {
                                                if (window.confirm(`Delete "${project.title}"? This cannot be undone.`)) removeProject(project.id);
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                    <CardTitle className="text-base leading-snug">{project.title}</CardTitle>
                                    <p className="break-words text-sm text-foreground-muted">{project.description}</p>
                                    <div className="flex flex-wrap gap-1.5">{project.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}</div>
                                    {guide && <GuideDialog guide={guide} project={project} />}
                                    <div className="mt-auto flex items-center gap-3 pt-1">
                                        <Select
                                            aria-label={`Status of ${project.title}`}
                                            value={project.status}
                                            onChange={(e) => setStatus(project, e.target.value as Project["status"])}
                                            className="w-32"
                                        >
                                            {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                                        </Select>
                                        {project.link && (
                                            <a href={project.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-accent hover:underline">
                                                Open <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {guides.length > 0 && (
                <section aria-labelledby="guided-projects" className="space-y-4">
                    <div>
                        <h2 id="guided-projects" className="text-base font-semibold text-foreground">Guided projects</h2>
                        <p className="text-sm text-foreground-muted">Build something real, step by step. Each step says how to tell when it is done.</p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {guides.map((g) => (
                            <Card key={g.id}>
                                <CardContent className="flex h-full flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge variant="secondary">{g.type}</Badge>
                                        <span className="flex items-center gap-1 text-xs text-foreground-muted"><Clock className="h-3 w-3" /> {g.hours}</span>
                                    </div>
                                    <CardTitle className="text-base leading-snug">{g.title}</CardTitle>
                                    <p className="text-sm text-foreground-muted">{g.description}</p>
                                    <div className="flex flex-wrap gap-1.5">{g.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}</div>
                                    <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                                        <Button
                                            size="sm"
                                            aria-label={`Start ${g.title}`}
                                            onClick={() => addProject({ title: g.title, description: g.description, type: g.type, status: "Idea", tags: g.tags, link: "", guide: g.id, steps: [] })}
                                        >
                                            Start project
                                        </Button>
                                        <span className="text-xs text-foreground-muted">{g.steps.length} steps</span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
