import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns `false` during SSR and the hydration pass, `true` on the client
 * afterwards. Use it to avoid hydration mismatches for client-only values
 * (e.g. the resolved theme) without calling setState inside an effect.
 */
export function useMounted() {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false
    );
}
