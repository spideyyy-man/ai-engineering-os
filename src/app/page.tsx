"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { useLearnerStore } from "@/stores/learner-store";
import { Returning } from "./returning";
import { Welcome } from "./welcome";

/* The server cannot know who is visiting, so it sends the first visit. This runs before anything is painted, and hides that from a returning learner. */
const HIDE_WELCOME = `try {
    const { courses = {}, activities = [], bookmarks = [] } = JSON.parse(localStorage.getItem("aios-learner")).state;
    if (Object.keys(courses).length || activities.length || bookmarks.length) document.documentElement.dataset.returning = "";
} catch {}`;

export default function HomePage() {
    const mounted = useMounted();
    const isNew = useLearnerStore((s) => !Object.keys(s.courses).length && !s.activities.length && !s.bookmarks.length);
    if (mounted && !isNew) return <Returning />;
    return (
        <>
            {/* In the browser the type is one that does not run, see preventing-flash-before-hydration.md in the Next.js guides. */}
            <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: HIDE_WELCOME }} />
            <div className={mounted ? undefined : "in-data-returning:hidden"}><Welcome /></div>
            {!mounted && <Skeleton className="hidden h-96 w-full in-data-returning:block" />}
        </>
    );
}
