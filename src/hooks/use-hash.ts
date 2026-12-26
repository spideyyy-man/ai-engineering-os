import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
};

/** What comes after # in the address, so that a link can open one item on a page. Empty during server rendering. */
export function useHash() {
    return useSyncExternalStore(subscribe, () => decodeURIComponent(location.hash.slice(1)), () => "");
}

/** Removes it again. */
export function clearHash() {
    history.replaceState(history.state, "", location.pathname + location.search);
    dispatchEvent(new HashChangeEvent("hashchange"));
}
