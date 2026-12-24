"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, FolderKanban, Plus, Trash2 } from "lucide-react";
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

export default function ProjectsPage() {
    const { projects, updateProject, removeProject } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
    const [open, setOpen] = useState(false);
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
                <EmptyState icon={FolderKanban} title="No projects here" description="Add one with New project, or choose another type." />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map((project) => (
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
                    ))}
                </div>
            )}
        </div>
    );
}
