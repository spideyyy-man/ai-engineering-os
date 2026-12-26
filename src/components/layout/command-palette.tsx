"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { NAV_ITEMS, PAGES } from "@/lib/constants";
import { CATALOG } from "@/lib/content/generated/catalog";
import { activeCourses } from "@/lib/home";
import { nextLesson } from "@/lib/progress";
import { searchCatalog, type SearchEntry } from "@/lib/search-catalog";
import { useLearnerStore } from "@/stores/learner-store";
import { useCommandPaletteStore } from "@/stores/ui-store";

const ENTRIES: SearchEntry[] = [
    ...PAGES.map((p) => ({ kind: "Pages" as const, title: p.label, href: p.href, words: p.words })),
    ...CATALOG.map((c) => ({ kind: "Courses" as const, title: c.title, href: `/courses/${c.slug}`, detail: c.level, words: `${c.topic} ${c.tags.join(" ")}` })),
    ...CATALOG.flatMap((c) =>
        c.lessons.map((l) => ({ kind: "Lessons" as const, title: l.title, href: `/courses/${c.slug}/${l.slug}`, detail: c.title, words: l.keywords }))
    ),
];

const KEYS = new Map(NAV_ITEMS.flatMap((item) => (item.key ? [[item.href, item.key]] : [])));

/** Shown before anything is typed. */
function suggestions(): { kind: string; entries: SearchEntry[] }[] {
    const { courses } = useLearnerStore.getState();
    const next = activeCourses(CATALOG, courses).slice(0, 3).flatMap((c) => {
        const lesson = nextLesson(c, courses[c.slug]);
        return ENTRIES.filter((e) => e.href === `/courses/${c.slug}/${lesson?.slug}`);
    });
    return [
        ...(next.length ? [{ kind: "Continue", entries: next }] : []),
        { kind: "Pages", entries: ENTRIES.filter((e) => NAV_ITEMS.some((n) => n.href === e.href)) },
    ];
}

const HEADING = "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-foreground-muted";

function Results({ onSelect }: { onSelect: (href: string) => void }) {
    const [query, setQuery] = useState("");
    const list = useRef<HTMLDivElement>(null);
    const groups = query.trim() ? searchCatalog(query, ENTRIES) : suggestions();
    return (
        <Command shouldFilter={false} loop label="Search" className="flex min-h-0 flex-col">
            <div className="flex shrink-0 items-center gap-3 border-b border-border px-4">
                <Search className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
                <Command.Input
                    autoFocus
                    value={query}
                    onValueChange={(value) => {
                        setQuery(value);
                        list.current?.scrollTo(0, 0);
                    }}
                    placeholder="Search courses, lessons and pages"
                    className="h-14 w-full bg-transparent text-base text-foreground outline-none placeholder:text-foreground-muted"
                />
                <Dialog.Close className="-mr-2 flex h-11 shrink-0 cursor-pointer items-center rounded-[var(--radius-sm)] px-2 text-sm text-foreground-muted hover:text-foreground">Close</Dialog.Close>
            </div>
            <Command.List ref={list} className="min-h-0 overflow-y-auto overscroll-contain p-2 pt-0">
                <Command.Empty className="px-3 py-8 text-sm text-foreground-muted">Nothing found for “{query}”. Try a shorter or more general word.</Command.Empty>
                {groups.map(({ kind, entries }) => (
                    <Command.Group key={kind} heading={kind} className={HEADING}>
                        {entries.map((entry) => (
                            <Command.Item
                                key={entry.href}
                                value={`${kind} ${entry.href}`}
                                onSelect={() => onSelect(entry.href)}
                                className="flex min-h-10 cursor-pointer flex-wrap items-center justify-between gap-x-4 rounded-[var(--radius-md)] px-3 py-2 text-sm text-foreground aria-selected:bg-foreground/10 pointer-coarse:min-h-11"
                            >
                                <span>{entry.title}</span>
                                <span className="text-xs text-foreground-muted">
                                    {entry.detail ?? (KEYS.has(entry.href) && !query.trim() && <span className="pointer-coarse:hidden">G then {KEYS.get(entry.href)}</span>)}
                                </span>
                            </Command.Item>
                        ))}
                    </Command.Group>
                ))}
            </Command.List>
        </Command>
    );
}

/** Search, opened with Ctrl or ⌘ and K. */
export function CommandPalette() {
    const { isOpen, setOpen, toggle } = useCommandPaletteStore();
    const router = useRouter();
    const lastG = useRef(0);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                toggle();
                return;
            }
            /* G, then a letter within a second, goes to a page. Not while typing or in a dialog. */
            const busy = (e.target as Element).closest?.("input:not([type=radio], [type=checkbox]), textarea, select, [contenteditable], [role=dialog]");
            if (busy || e.metaKey || e.ctrlKey || e.altKey) return;
            const key = e.key.toUpperCase();
            const item = NAV_ITEMS.find((n) => n.key === key);
            const follows = Date.now() - lastG.current < 1000;
            lastG.current = key === "G" ? Date.now() : 0;
            if (item && follows) router.push(item.href);
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [toggle, router]);

    return (
        <Dialog.Root open={isOpen} onOpenChange={setOpen}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="fixed inset-x-3 top-3 z-50 mx-auto flex max-h-[calc(100dvh-1.5rem)] max-w-xl flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-xl outline-none sm:top-[12vh] sm:max-h-[70vh]"
                >
                    <Dialog.Title className="sr-only">Search</Dialog.Title>
                    <Results
                        onSelect={(href) => {
                            setOpen(false);
                            router.push(href);
                        }}
                    />
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
