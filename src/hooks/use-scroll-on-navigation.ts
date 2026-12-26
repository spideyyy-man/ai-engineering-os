import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Next.js and the browser only manage the scroll position of the window, but here `main` scrolls.
 * Give the returned ref to `main`. A new page starts at the top or at its #anchor. Back and forward return to where the reader was.
 */
export function useScrollOnNavigation() {
    const main = useRef<HTMLElement>(null);
    const pathname = usePathname();
    const positions = useRef(new Map<string, number>());
    const isBack = useRef(false);
    const shown = useRef(pathname);

    useEffect(() => {
        const element = main.current!;
        const onScroll = () => positions.current.set(shown.current, element.scrollTop);
        const onPopState = () => {
            isBack.current = true;
        };
        element.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("popstate", onPopState);
        return () => {
            element.removeEventListener("scroll", onScroll);
            window.removeEventListener("popstate", onPopState);
        };
    }, []);

    useLayoutEffect(() => {
        const wasBack = isBack.current;
        isBack.current = false;
        if (shown.current === pathname) return;
        shown.current = pathname;
        const element = main.current!;
        const anchor = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
        if (wasBack) element.scrollTo(0, positions.current.get(pathname) ?? 0);
        else if (anchor) anchor.scrollIntoView();
        else element.scrollTo(0, 0);
        /* So that the keyboard scrolls the new page and Tab starts in it. */
        element.focus({ preventScroll: true });
    }, [pathname]);

    return main;
}
