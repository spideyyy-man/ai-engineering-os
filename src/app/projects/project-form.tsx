"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useLearnerStore } from "@/stores/learner-store";
import { PROJECT_STATUSES, PROJECT_TYPES, useWorkspaceStore, type Project } from "@/stores/workspace-store";

const schema = z.object({
    title: z.string().trim().min(1, "Give the project a title.").max(80, "Use at most 80 characters."),
    description: z.string().trim().max(300, "Use at most 300 characters."),
    type: z.enum(PROJECT_TYPES),
    status: z.enum(PROJECT_STATUSES),
    tags: z.string(),
    /* Only web links: this value is used as an href. */
    link: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Enter a full link that starts with https://" })]),
});

const FIELD = "h-11 text-base sm:h-10 sm:text-sm";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <label className="block space-y-1.5 text-sm font-medium text-foreground">
            <span>{label}</span>
            {children}
            {error && <span role="alert" className="block font-normal text-destructive">{error}</span>}
        </label>
    );
}

/** Adds a project, or changes the one given. */
export function ProjectForm({ project, onSaved }: { project?: Project; onSaved: () => void }) {
    const { addProject, updateProject } = useWorkspaceStore();
    const log = useLearnerStore((s) => s.log);
    const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
        resolver: zodResolver(schema),
        defaultValues: project ? { ...project, tags: project.tags.join(", ") } : { title: "", description: "", type: "Mini project", status: "Idea", tags: "", link: "" },
    });

    const save = handleSubmit((values) => {
        const saved = { ...values, tags: [...new Set(values.tags.split(",").map((t) => t.trim()).filter(Boolean))] };
        if (project) updateProject(project.id, saved);
        else addProject(saved);
        if (values.status === "Shipped" && project?.status !== "Shipped") log("project", values.title);
        onSaved();
    });

    return (
        <form onSubmit={save} noValidate className="space-y-4">
            <Field label="Title" error={errors.title?.message}><Input className={FIELD} aria-invalid={!!errors.title} {...register("title")} /></Field>
            <Field label="What it does" error={errors.description?.message}><Textarea rows={3} className="text-base sm:text-sm" aria-invalid={!!errors.description} {...register("description")} /></Field>
            <div className="grid grid-cols-2 gap-3">
                <Field label="Type"><Select className={FIELD} {...register("type")}>{PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></Field>
                <Field label="Status"><Select className={FIELD} {...register("status")}>{PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
            </div>
            <Field label="Tags, separated by commas"><Input className={FIELD} placeholder="RAG, Evals" {...register("tags")} /></Field>
            <Field label="Link (optional)" error={errors.link?.message}><Input type="url" className={FIELD} placeholder="https://github.com/…" aria-invalid={!!errors.link} {...register("link")} /></Field>
            <Button type="submit">{project ? "Save changes" : "Add project"}</Button>
        </form>
    );
}
