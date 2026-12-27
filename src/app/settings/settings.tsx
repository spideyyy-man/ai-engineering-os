"use client";

import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useMounted } from "@/hooks/use-mounted";
import { readBackup, STORE_NAMES, writeBackup, type Backup, type StoreInfo, type StoreName } from "@/lib/backup";
import { dayKey } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

/** A few cells on the background of the theme. */
const ThemePicture = ({ dark }: { dark?: boolean }) => (
    <span aria-hidden className={cn("grid grid-cols-3 gap-0.5 rounded-[var(--radius-xs)] border border-foreground/20 p-1.5", dark ? "bg-[#0e1120]" : "bg-[#f8f9fc]")}>
        {["bg-[#1890f0]", dark ? "bg-[#262a40]" : "bg-[#e1e5f0]", "bg-[#f7622c]"].map((colour) => <span key={colour} className={cn("h-2.5 w-2.5 rounded-[2px]", colour)} />)}
    </span>
);

const THEMES = [
    { value: "light", label: "Light", picture: <ThemePicture /> },
    { value: "dark", label: "Dark", picture: <ThemePicture dark /> },
    { value: "system", label: "Same as device", picture: <span className="flex gap-1"><ThemePicture /><ThemePicture dark /></span> },
];
const GOALS = [5, 10, 15, 30, 45, 60].map((minutes) => ({ value: String(minutes), label: `${minutes} min` }));

const STORES = { "aios-learner": useLearnerStore, "aios-workspace": useWorkspaceStore };
const forEachStore = <T,>(make: (name: StoreName) => T) => Object.fromEntries(STORE_NAMES.map((name) => [name, make(name)])) as Record<StoreName, T>;

const info = (): Record<StoreName, StoreInfo> =>
    forEachStore((name) => {
        const { version = 0, migrate } = STORES[name].persist.getOptions();
        return { initial: STORES[name].getInitialState(), version, migrate: (saved, from) => migrate?.(saved, from) };
    });

/** Replaces everything saved. Without data, this starts again from zero. */
function replaceAll(data?: Backup["data"]) {
    useLearnerStore.setState({ ...useLearnerStore.getInitialState(), ...data?.["aios-learner"] }, true);
    useWorkspaceStore.setState({ ...useWorkspaceStore.getInitialState(), ...data?.["aios-workspace"] }, true);
}

function exportData() {
    const text = writeBackup(forEachStore((name) => ({ state: STORES[name].getState(), version: STORES[name].persist.getOptions().version ?? 0 })), new Date());
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `ai-engineering-os-${dayKey(Date.now())}.json` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Learner = Pick<ReturnType<typeof useLearnerStore.getState>, "courses" | "notes" | "activities">;

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

function describe(learner: Learner, projects: unknown[]) {
    const lessons = Object.values(learner.courses).reduce((sum, c) => sum + c.lessons.length, 0);
    return [plural(lessons, "finished lesson"), plural(Object.keys(learner.notes).length, "note"), plural(projects.length, "project")].join(", ");
}

function Choice({ legend, name, options, value, onChange }: {
    legend: string;
    name: string;
    options: { value: string; label: string; picture?: React.ReactNode }[];
    value?: string;
    onChange: (value: string) => void;
}) {
    return (
        <fieldset>
            <legend className="sr-only">{legend}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map((o) => (
                    <label
                        key={o.value}
                        className={cn(
                            "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border px-4 py-2 text-base transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring sm:min-h-10",
                            o.value === value ? "border-accent bg-accent/10 font-medium text-accent" : "border-border text-foreground hover:border-border-hover hover:bg-surface-hover"
                        )}
                    >
                        <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} className="sr-only" />
                        {o.picture}
                        {o.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
    return (
        <section className="grid gap-x-10 gap-y-4 py-7 md:grid-cols-[16rem_minmax(0,1fr)]">
            <div>
                <h2 className="text-xl font-bold text-foreground">{title}</h2>
                <p className="mt-1 text-base text-foreground-muted">{description}</p>
            </div>
            <div>{children}</div>
        </section>
    );
}

function SavedData() {
    const learner = useLearnerStore();
    const projects = useWorkspaceStore((s) => s.projects);
    const mounted = useMounted();
    const fileRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState("");
    const [backup, setBackup] = useState<Backup>();
    const [resetting, setResetting] = useState(false);

    const now = mounted ? describe(learner, projects) : "";
    const open = async (file: File) => {
        setError("");
        try {
            setBackup(readBackup(await file.text(), info()));
        } catch (e) {
            setError((e as Error).message);
        }
    };

    return (
        <div className="space-y-6">
            <p className="text-base text-foreground">{now && `In this browser: ${now}.`}</p>
            <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={exportData}>Export to a file</Button>
                    <Button variant="outline" onClick={() => fileRef.current?.click()}>Import from a file</Button>
                    <input
                        ref={fileRef}
                        type="file"
                        accept=".json,application/json"
                        aria-label="Exported file"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            /* So that choosing the same file again is noticed */
                            e.target.value = "";
                            if (file) void open(file);
                        }}
                    />
                </div>
                <p className="text-base text-foreground-muted">Use a file to move to another browser or computer. It holds your progress, notes, code and projects.</p>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            </div>
            <div className="space-y-2 border-t border-border pt-6">
                <Button variant="outline" className="text-destructive" onClick={() => setResetting(true)}>Delete all saved data</Button>
                <p className="text-base text-foreground-muted">Starts again from zero. Your theme stays.</p>
            </div>

            <Dialog open={!!backup} onOpenChange={(isOpen) => !isOpen && setBackup(undefined)}>
                <DialogContent title="Replace your saved data?" description="Importing does not merge. The file replaces everything saved in this browser.">
                    {backup && (
                        <div className="space-y-5">
                            <dl className="space-y-3 text-sm">
                                <div>
                                    <dt className="text-foreground-muted">In the file, exported {new Date(backup.exportedAt).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}</dt>
                                    <dd className="text-base text-foreground">{describe(backup.data["aios-learner"] as unknown as Learner, backup.data["aios-workspace"].projects as unknown[])}</dd>
                                </div>
                                <div>
                                    <dt className="text-foreground-muted">In this browser now, and deleted if you continue</dt>
                                    <dd className="text-base text-foreground">{now}</dd>
                                </div>
                            </dl>
                            <div className="flex flex-wrap gap-2">
                                <Button onClick={() => { replaceAll(backup.data); setBackup(undefined); toast.success("Your data was imported."); }}>Replace my data</Button>
                                <Button variant="outline" onClick={() => setBackup(undefined)}>Cancel</Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={resetting} onOpenChange={setResetting}>
                <DialogContent title="Delete all saved data?" description={`This deletes ${now}, and your code, quiz scores and review schedule. It cannot be undone.`}>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="destructive" onClick={() => { replaceAll(); setResetting(false); toast.success("Your data was deleted."); }}>Delete everything</Button>
                        <Button variant="outline" onClick={exportData}>Export first</Button>
                        <Button variant="ghost" onClick={() => setResetting(false)}>Cancel</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export function Settings() {
    const { theme, setTheme } = useTheme();
    const { goal, setGoal } = useLearnerStore();
    const mounted = useMounted();

    return (
        <div className="max-w-5xl">
            <PageHeader title="Settings" description="Everything is saved in this browser. There is no account." />
            <div className="mt-4 divide-y divide-border">
                <Section title="Theme" description="How the app looks.">
                    <Choice legend="Theme" name="theme" options={THEMES} value={mounted ? theme : undefined} onChange={setTheme} />
                </Section>
                <Section title="Daily goal" description="How long you want to study each day. A lesson takes about 10 minutes.">
                    <Choice legend="Daily goal" name="goal" options={GOALS} value={mounted ? String(goal) : undefined} onChange={(v) => setGoal(Number(v))} />
                </Section>
                <Section title="Saved data" description="Clearing your browser deletes your progress, so export it from time to time.">
                    <SavedData />
                </Section>
            </div>
        </div>
    );
}
