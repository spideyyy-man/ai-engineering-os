"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CHUNKS, retrieve, TOPICS } from "@/lib/widgets/serving";
import { Caption, Cell, Choice, format, Instruction, PlayerControls, usePlayer } from "./parts";

const QUESTIONS = [
    { value: "Can I book first class to Lyon?", label: "Train" },
    { value: "How much can a hotel cost?", label: "Hotel" },
    { value: "I am ill. Whom do I tell?", label: "Illness" },
    { value: "Is parental leave paid?", label: "Leave" },
];
const STAGES = 3;

/** A vector as a row of cells. */
function Vector({ values, small }: { values: number[]; small?: boolean }) {
    return (
        <span className={cn("grid shrink-0 grid-cols-6", small ? "gap-0.5" : "gap-1")}>
            {values.map((v, i) => <Cell key={i} t={v / 3} className={small ? "h-5 w-3 text-[0px] sm:w-5" : "h-9"}>{v}</Cell>)}
        </span>
    );
}

export default function RagPipeline() {
    const [question, setQuestion] = useState(QUESTIONS[0].value);
    const [k, setK] = useState(2);
    const [stage, setStage] = useState(0);
    const { vector, scores, found } = retrieve(question, k);
    const player = usePlayer({ every: 1900, done: stage === STAGES, onStep: () => setStage((s) => Math.min(STAGES, s + 1)), onRestart: () => setStage(0) });
    const ask = (text: string) => (setQuestion(text), setStage(0));

    const weakest = scores[found[found.length - 1]];
    const caption =
        stage === 0 ? "The chunks of the handbook already have their vectors. Now a question comes in."
            : !found.length ? "This question has no word that the toy model knows, so its vector has no direction and nothing can be compared."
                : stage === 1 ? `The question becomes a vector too, with the same model: ${TOPICS.filter((_, i) => vector[i]).map((t) => t.name).join(" and ")}.`
                    : stage === 2 ? `The search compares directions and takes the ${k === 1 ? "nearest chunk" : `${k} nearest chunks`}. ${weakest < 0.3 ? "It always returns that many, even when some have nothing to do with the question." : "It knows nothing about right answers, only about closeness."}`
                        : question === QUESTIONS[3].value ? "The chunks are close to the question, but the handbook does not say anything about parental leave. This is why the prompt must allow “I could not find this”."
                            : `The model reads only this prompt: ${k === 1 ? "one chunk" : `${k} chunks`} and the question. What the search missed, it cannot answer.`;

    return (
        <>
            <Instruction>Follow a question to the prompt. Ask your own, or take more chunks.</Instruction>
            <div className="grid gap-x-6 gap-y-2 sm:grid-cols-[1fr_auto]">
                <Choice label="Question about" value={question} options={QUESTIONS} onChange={ask} />
                <Choice label="Chunks to take" value={k} options={[1, 2, 3].map((n) => ({ value: n, label: String(n) }))} onChange={setK} />
            </div>
            <Input
                aria-label="Question"
                value={question}
                maxLength={80}
                onChange={(e) => {
                    /* The vector follows every key. */
                    setQuestion(e.target.value);
                    setStage(1);
                    player.pause();
                }}
                className="h-11 text-base sm:text-sm"
            />
            <PlayerControls player={player} />
            <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <div className="min-w-0 space-y-3">
                    <div aria-hidden>
                        <p className="mb-1 text-foreground-muted">Vector of the question</p>
                        {stage > 0 ? <Vector values={vector} /> : <div className="grid grid-cols-6 gap-1">{TOPICS.map((t) => <span key={t.name} className="h-9 rounded-[var(--radius-xs)] border-2 border-dashed border-border-hover" />)}</div>}
                        <div className="mt-1 grid grid-cols-6 gap-1 text-center text-[11px] text-foreground-muted">{TOPICS.map((t) => <span key={t.name}>{t.name}</span>)}</div>
                    </div>
                    <div>
                        <p className="mb-1 flex justify-between text-foreground-muted"><span>Chunks</span><span>cosine</span></p>
                        <ul className="space-y-1">
                            {CHUNKS.map((chunk, i) => {
                                const taken = stage > 1 && found.includes(i);
                                return (
                                    <li key={chunk.title} className={cn("flex h-9 items-center gap-3 rounded-[var(--radius-sm)] px-2 text-foreground transition-[background-color,box-shadow,opacity] duration-500", taken && "bg-stage/20 ring-2 ring-stage", stage > 1 && !taken && "opacity-50")}>
                                        <Vector values={chunk.vector} small />
                                        <span className="min-w-0 flex-1 truncate">{chunk.title}</span>
                                        <span className="tabular-nums">{stage > 1 && vector.some(Boolean) ? <span className="block animate-pop" style={{ "--i": i * 3 } as React.CSSProperties}>{format(scores[i])}</span> : "–"}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
                <div className="min-w-0">
                    <p className="mb-1 text-foreground-muted">Prompt for the model</p>
                    <div className="min-h-72 sm:min-h-80 space-y-2 rounded-[var(--radius-sm)] bg-foreground/5 p-3 font-mono text-xs leading-relaxed text-foreground">
                        {stage < STAGES ? (
                            <p className="text-foreground-muted">Still empty</p>
                        ) : (
                            <>
                                <p className="animate-rise">Answer using only the sources below. If they do not contain the answer, reply: “I could not find this in the handbook.”</p>
                                {found.map((i, order) => (
                                    <p key={i} className="animate-rise rounded-[var(--radius-xs)] bg-stage/20 p-2" style={{ "--i": 3 * (order + 1) } as React.CSSProperties}>
                                        [{order + 1}] {CHUNKS[i].title}<br />{CHUNKS[i].text}
                                    </p>
                                ))}
                                <p className="animate-rise break-words" style={{ "--i": 3 * (found.length + 1) } as React.CSSProperties}>Question: {question}</p>
                            </>
                        )}
                    </div>
                </div>
            </div>
            <p className="text-xs text-foreground-muted">This toy embedding counts words about six topics. A real one has hundreds of learned numbers, and also knows words that mean the same.</p>
            <Caption quiet={player.playing}>{caption}</Caption>
        </>
    );
}
