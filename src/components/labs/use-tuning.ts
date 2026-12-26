import { useCallback, useEffect, useRef, useState } from "react";
import { advance, createSession, snapshot, startTuning, type Session, type Settings, type View } from "@/lib/labs/tuning";

/* A few steps per frame keep the page responsive. The results do not depend on this number. */
const STEPS_PER_FRAME = 5;

/** Runs a training session in step with the screen. The base model starts training at once. */
export function useTuning(settings: Settings, seed: number, onDone: () => void) {
    const session = useRef<Session | null>(null);
    const [view, setView] = useState<View | null>(null);
    const [running, setRunning] = useState(true);
    const { task } = settings;

    useEffect(() => {
        if (!running) return;
        const tick = () => {
            if (session.current?.seed !== seed) session.current = createSession(seed);
            const current = session.current;
            advance(current, STEPS_PER_FRAME);
            setView(snapshot(current, task));
            if (current.phase === "ready" || current.phase === "done") {
                setRunning(false);
                if (current.phase === "done") onDone();
            } else {
                frame = requestAnimationFrame(tick);
            }
        };
        let frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [running, seed, task, onDone]);

    /** Back to the trained base model, ready for a new run. */
    const reset = useCallback((nextTask: Settings["task"]) => {
        const current = session.current;
        if (!current || current.phase === "base") return;
        Object.assign(current, { phase: "ready", full: null, lora: null, trainB: [], testB: [], history: [] });
        setRunning(false);
        setView(snapshot(current, nextTask));
    }, []);

    const start = (next: Settings) => {
        if (!session.current || session.current.phase === "base") return;
        startTuning(session.current, next);
        setRunning(true);
    };

    return { view, running, setRunning, start, reset };
}
