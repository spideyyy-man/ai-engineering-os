"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { attention } from "@/lib/widgets/maths";
import { Bar, Caption, Cell, Choice, Controls, format, Instruction, percent, Range } from "./parts";

const TOKENS = ["the", "cat", "chased", "it"];
/* Chosen by hand: the first number stands for "noun", the second for "verb". */
const KEYS = [[0, 0], [2, 0], [0, 2], [1, 0]];
const QUERIES = [[2, 0], [0, 2], [2, 0], [2, 0]];

const pair = (v: number[]) => `[${v.map((n) => format(n, 1)).join(", ")}]`;

export default function SelfAttention() {
    const [queries, setQueries] = useState(QUERIES);
    const [row, setRow] = useState(1);
    const [causal, setCausal] = useState(false);
    const name = useId();
    const cells = attention(queries, KEYS, causal);
    const query = queries[row];
    const best = cells[row].reduce((top, cell, i) => (cell.weight > cells[row][top].weight + 1e-9 ? i : top), 0);
    const allowed = cells[row].filter((c) => c.scaled > -Infinity);
    const even = allowed.every((c) => Math.abs(c.score - allowed[0].score) < 1e-9);
    const setQuery = (at: number, value: number) => setQueries(queries.map((q, i) => (i === row ? q.map((v, j) => (j === at ? value : v)) : q)));

    const hidden = causal && row < TOKENS.length - 1 ? ` The mask hides ${row === TOKENS.length - 2 ? `“${TOKENS[row + 1]}”, which comes` : "the words that come"} later.` : "";
    const caption =
        allowed.length === 1 ? `“${TOKENS[row]}” can only look at itself, so it keeps all of its attention.${hidden}`
            : even ? `Every score is the same, so “${TOKENS[row]}” spreads its attention evenly.${hidden}`
                : `“${TOKENS[row]}” gives ${percent(cells[row][best].weight)} of its attention to “${TOKENS[best]}”, whose key matches its query best.${hidden}`;

    return (
        <>
            <Instruction>Choose a word, change its query, and see where it looks.</Instruction>
            <Choice label="Causal mask" value={causal ? "on" : "off"} options={[{ value: "off", label: "Off" }, { value: "on", label: "On" }]} onChange={(v) => setCausal(v === "on")} />
            <table className="w-full max-w-lg table-fixed text-center tabular-nums">
                <caption className="pb-1 text-left text-foreground-muted">Attention weights. Each row adds up to 100%.</caption>
                <thead>
                    <tr>
                        <th scope="col" className="w-20 text-left text-xs font-normal text-foreground-muted">from</th>
                        {TOKENS.map((t) => <th key={t} scope="col" className="py-1 text-xs font-normal text-foreground-muted">{t}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {TOKENS.map((token, i) => (
                        <tr key={token}>
                            <th scope="row" className="p-0 text-left font-normal">
                                <label className="flex h-11 cursor-pointer items-center gap-2 rounded text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring sm:h-9">
                                    <input type="radio" name={name} checked={i === row} onChange={() => setRow(i)} className="accent-accent outline-none" /> {token}
                                </label>
                            </th>
                            {cells[i].map((cell, j) => (
                                <td key={j} className="p-0.5">
                                    {cell.scaled === -Infinity ? (
                                        <span className="flex h-10 items-center justify-center rounded-[var(--radius-xs)] border-2 border-dashed border-border-hover text-xs text-foreground-muted">hidden</span>
                                    ) : (
                                        <Cell t={cell.weight} className={cn("h-10", i === row && "ring-2 ring-foreground")}>{percent(cell.weight)}</Cell>
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="pt-1 font-medium text-foreground">How “{TOKENS[row]}” gets its row, with the query {pair(query)}</p>
            <Controls className="grid-cols-2">
                <Range label="Looks for a noun" min={-2} max={3} step={0.5} value={query[0]} onChange={(v) => setQuery(0, v)} />
                <Range label="Looks for a verb" min={-2} max={3} step={0.5} value={query[1]} onChange={(v) => setQuery(1, v)} />
            </Controls>
            <table className="w-full max-w-lg text-left tabular-nums">
                <thead className="text-xs text-foreground-muted">
                    <tr>{["", "key", "q · k", "÷ √2", "softmax"].map((h) => <th key={h} scope="col" className="py-1 pr-3 font-normal">{h}</th>)}</tr>
                </thead>
                <tbody>
                    {cells[row].map((cell, i) => (
                        <tr key={i} className="border-t border-border text-foreground">
                            <th scope="row" className="py-1.5 pr-3 font-normal">{TOKENS[i]}</th>
                            <td className="pr-3 font-mono text-xs">{pair(KEYS[i])}</td>
                            <td className="pr-3">{format(cell.score)}</td>
                            <td className="pr-3">{cell.scaled === -Infinity ? "−∞" : format(cell.scaled)}</td>
                            <td className="w-1/3"><Bar share={cell.weight} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="text-xs text-foreground-muted">These vectors were chosen by hand. A real model learns them, and they are much longer.</p>
            <Caption>{caption}</Caption>
        </>
    );
}
