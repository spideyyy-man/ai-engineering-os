"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ChunkedText } from "@/components/labs/chunked-text";
import { Experiments, ExperimentsLink, type Experiment } from "@/components/labs/experiments";
import { LineChart } from "@/components/labs/line-chart";
import { FilterChips } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { Input, Select, Slider, Textarea } from "@/components/ui/input";
import { buildIndex, buildPrompt, chunkText, countWords, firstCorrectRanks, meanReciprocalRank, METHODS, rankChunks, recallAt, topChunks, type Method, type TestQuestion } from "@/lib/labs/rag";
import { SAMPLE_DOCUMENTS } from "@/lib/labs/rag-documents";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const NAMES: Record<Method, string> = { vector: "Vector", keyword: "Keyword", hybrid: "Hybrid" };
const COLORS: Record<Method, 1 | 2 | 3> = { hybrid: 1, keyword: 2, vector: 3 };
const LABELS = METHODS.map((m) => NAMES[m]);
const OWN = "Your own text";
const DOCUMENT_NAMES = [...SAMPLE_DOCUMENTS.map((d) => d.name), OWN];
const MAX_CHARACTERS = 20000;
const MAX_K = 10;
const KS = Array.from({ length: MAX_K }, (_, i) => i + 1);

interface Setup {
    size: number;
    overlap: number;
    k: number;
    method: Method;
}

interface Run extends Setup {
    recall: number;
    mrr: number;
    promptWords: number;
}

const START: Setup = { size: 60, overlap: 0, k: 3, method: "hybrid" };
const percent = (v: number) => `${Math.round(v * 100)}%`;
const score = (method: Method, value: number) => value.toFixed(method === "hybrid" ? 4 : 2);

function evaluate(text: string, questions: TestQuestion[], { size, overlap, k, method }: Setup) {
    const index = buildIndex(chunkText(text, size, overlap));
    const firstRanks = firstCorrectRanks(index, text, questions);
    const words = questions.map(({ question }) => countWords(buildPrompt(question, topChunks(index, rankChunks(index, question), method, k))));
    return {
        index,
        firstRanks,
        recall: recallAt(firstRanks[method], k),
        mrr: meanReciprocalRank(firstRanks[method]),
        promptWords: words.length ? Math.round(words.reduce((a, b) => a + b, 0) / words.length) : 0,
    };
}

const toRun = (setup: Setup, { recall, mrr, promptWords }: ReturnType<typeof evaluate>): Run => ({ ...setup, recall, mrr, promptWords });

const FIRST = SAMPLE_DOCUMENTS[0];

export default function RagLabPage() {
    const log = useLearnerStore((s) => s.log);
    const [name, setName] = useState(FIRST.name);
    const [text, setText] = useState(FIRST.text);
    const [questions, setQuestions] = useState(FIRST.questions);
    const [question, setQuestion] = useState(FIRST.questions[2].question);
    const [setup, setSetup] = useState(START);
    const [runs, setRuns] = useState<Run[]>(() => [toRun(START, evaluate(FIRST.text, FIRST.questions, START))]);
    const [draft, setDraft] = useState<TestQuestion>({ question: "", answer: "" });
    const [copied, setCopied] = useState(false);

    const { size, overlap, k, method } = setup;
    const result = useMemo(() => evaluate(text, questions, setup), [text, questions, setup]);
    const { index, firstRanks } = result;
    const { chunks } = index;
    const ranking = useMemo(() => rankChunks(index, question), [index, question]);
    const retrieved = topChunks(index, ranking, method, k);
    const prompt = buildPrompt(question, retrieved);

    const answer = questions.find((q) => q.question === question)?.answer;
    const answerAt = answer ? text.indexOf(answer) : -1;
    const holdsAnswer = (start: number, end: number) => answer !== undefined && answerAt >= 0 && start <= answerAt && end >= answerAt + answer.length;
    const table = topChunks(index, ranking, method, Math.max(k, 5));

    const change = (patch: Partial<Setup>) => {
        const next = { ...setup, ...patch };
        setSetup({ ...next, overlap: Math.min(next.overlap, Math.floor(next.size / 2)) });
        setCopied(false);
    };

    const open = (nextName: string) => {
        if (nextName === name) return;
        const sample = SAMPLE_DOCUMENTS.find((d) => d.name === nextName);
        setName(nextName);
        setText(sample?.text ?? "");
        setQuestions(sample?.questions ?? []);
        setQuestion(sample?.questions[2].question ?? "");
        setRuns(sample ? [toRun(setup, evaluate(sample.text, sample.questions, setup))] : []);
    };

    const save = () => {
        setRuns([...runs, toRun(setup, result)]);
        log("lab", "RAG Lab");
    };

    const tryIt = (patch: Partial<Setup>, ask?: string) => {
        if (name !== FIRST.name) open(FIRST.name);
        change(patch);
        if (ask) setQuestion(ask);
        if (window.innerWidth < 1024) document.getElementById(ask ? "retrieval" : "evaluation")?.scrollIntoView();
    };

    const last = runs.at(-1);
    const sameAsLast = !!last && (Object.keys(START) as (keyof Setup)[]).every((key) => last[key] === setup[key]) && last.recall === result.recall && last.mrr === result.mrr;
    const difference = (now: number, before: number, format: (v: number) => string) => {
        if (format(now) === format(before)) return "no change";
        return `${now > before ? "up" : "down"} from ${format(before)}`;
    };

    const experiments: Experiment[] = [
        {
            title: "Cut answers in half",
            text: "Chunks of 30 words with no overlap split some answers across two chunks, so no chunk holds all of them. Save this run, then set the overlap to 10 and look at recall again.",
            action: "Use 30 words, no overlap",
            onTry: () => tryIt({ size: 30, overlap: 0, k: 5, method: "vector" }),
        },
        {
            title: "Ask in other words",
            text: "The handbook says “items left in baskets”; the question says “forgotten things”. All three searches compare letters and words, so the right chunk is near the bottom. A trained embedding model is made to bridge this gap.",
            action: "Ask about forgotten things",
            onTry: () => tryIt({ ...START }, "How long are forgotten things stored?"),
        },
        {
            title: "Buy a perfect score",
            text: "With chunks of 200 words and top 3, recall is 100%. Now look at the words per prompt: you are sending the whole document. Good retrieval finds the answer in few words.",
            action: "Use 200 words, top 3",
            onTry: () => tryIt({ size: 200, overlap: 0, k: 3, method: "hybrid" }),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader title="RAG lab" description="Cut a document into chunks, search them, and measure whether the search finds the answers." />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
                <section aria-label="Settings" className="space-y-5">
                    <ExperimentsLink />
                    <div>
                        <p className="mb-2 text-sm font-medium text-foreground">Document</p>
                        <FilterChips label="Document" options={DOCUMENT_NAMES} value={name} onChange={open} />
                    </div>
                    <Slider label="Chunk size (words)" min={10} max={200} step={10} value={size} onValueChange={(v) => change({ size: v })} />
                    <Slider label="Overlap (words)" min={0} max={Math.floor(size / 2)} step={5} value={overlap} onValueChange={(v) => change({ overlap: v })} />
                    <Slider label="Chunks to retrieve (top k)" min={1} max={MAX_K} step={1} value={k} onValueChange={(v) => change({ k: v })} />
                    <div>
                        <p className="mb-2 text-sm font-medium text-foreground">Search</p>
                        <FilterChips label="Search" options={LABELS} value={NAMES[method]} onChange={(label) => change({ method: METHODS.find((m) => NAMES[m] === label)! })} />
                        <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                            {
                                {
                                    vector: "Compares embeddings with cosine similarity. These embeddings are a small hashed model: they see shared words and spelling, not meaning.",
                                    keyword: "BM25 counts shared words. Rare words count more, and long chunks are marked down.",
                                    hybrid: "Reciprocal rank fusion: each search gives a chunk 1 / (60 + its rank), and the two are added.",
                                }[method]
                            }
                        </p>
                    </div>
                </section>

                <div className="min-w-0 space-y-10 lg:row-span-2">
                    {name === OWN && (
                        <label className="block text-sm font-medium text-foreground">
                            Paste your text (up to {MAX_CHARACTERS.toLocaleString("en-GB")} characters)
                            <Textarea rows={8} value={text} maxLength={MAX_CHARACTERS} onChange={(e) => { setText(e.target.value); setRuns([]); }} placeholder="Paste an article, some documentation or your notes." className="mt-2 text-base" />
                        </label>
                    )}

                    <section id="retrieval" aria-labelledby="retrieval-heading" className="scroll-mt-4 space-y-4">
                        <h2 id="retrieval-heading" className="text-base font-semibold text-foreground">Ask the document</h2>
                        <Input aria-label="Question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Type a question" className="h-11 text-base" />
                        {questions.length > 0 && (
                            <Select aria-label="Pick a test question" value={answer ? question : ""} onChange={(e) => setQuestion(e.target.value)} className="h-11 text-base">
                                <option value="" disabled>Or pick a question with a known answer</option>
                                {questions.map((q) => <option key={q.question}>{q.question}</option>)}
                            </Select>
                        )}

                        {table.length === 0 ? (
                            <p className="text-sm text-foreground-muted">
                                {!chunks.length ? "Paste some text to cut it into chunks." : question.trim() ? "No chunk matches this question at all." : "Type a question to rank the chunks."}
                            </p>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <caption className="pb-2 text-left text-sm text-foreground-muted">
                                            Best chunks by {NAMES[method].toLowerCase()} search. The first {Math.min(k, retrieved.length)} go into the prompt. Each cell shows rank, then score.
                                        </caption>
                                        <thead className="text-left text-foreground-muted">
                                            <tr>
                                                <th scope="col" className="py-2 pr-4 font-medium">Chunk</th>
                                                {METHODS.map((m) => <th key={m} scope="col" className={cn("whitespace-nowrap py-2 pr-4 font-medium", m === method ? "text-foreground" : "max-sm:hidden")}>{NAMES[m]}</th>)}
                                                {answer && <th scope="col" className="py-2 font-medium">Has answer</th>}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {table.map((chunk) => (
                                                <tr key={chunk.index} className={cn("border-t border-border align-top", retrieved.includes(chunk) ? "text-foreground" : "text-foreground-muted")}>
                                                    <td className={cn("w-full py-2 pr-4", retrieved.includes(chunk) && "pl-3 shadow-[inset_2px_0_0_hsl(var(--accent))]")}>
                                                        <span className="line-clamp-2"><span className="tabular-nums text-foreground-muted">{chunk.index + 1}</span> {chunk.text}</span>
                                                    </td>
                                                    {METHODS.map((m) => {
                                                        const rank = ranking.ranks[m][chunk.index];
                                                        return (
                                                            <td key={m} className={cn("whitespace-nowrap py-2 pr-4 tabular-nums", m !== method && "max-sm:hidden")}>
                                                                {rank ? <><span className={cn(m === method && "font-medium")}>{rank}</span> <span className="text-foreground-muted">· {score(m, ranking.scores[m][chunk.index])}</span></> : "–"}
                                                            </td>
                                                        );
                                                    })}
                                                    {answer && <td className="py-2">{holdsAnswer(chunk.start, chunk.end) ? "Yes" : <span className="text-foreground-muted">No</span>}</td>}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {answer && !chunks.some((c) => holdsAnswer(c.start, c.end)) && (
                                    <p role="status" className="text-sm text-warning">No chunk holds the whole answer: it was cut between two chunks. Try more overlap or bigger chunks.</p>
                                )}
                            </>
                        )}
                    </section>

                    {chunks.length > 0 && (
                        <section aria-labelledby="chunks-heading" className="space-y-3">
                            <h2 id="chunks-heading" className="text-base font-semibold text-foreground">{chunks.length} chunks in the text</h2>
                            <p className="text-sm text-foreground-muted">
                                Violet chunks were retrieved. A number marks where each chunk starts{overlap > 0 && ", and dotted underlines mark words that two chunks share"}.
                            </p>
                            <ChunkedText text={text} chunks={chunks} retrieved={retrieved} />
                        </section>
                    )}

                    {chunks.length > 0 && (
                        <section aria-labelledby="prompt-heading" className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h2 id="prompt-heading" className="text-base font-semibold text-foreground">The prompt: {countWords(prompt)} words</h2>
                                <Button
                                    variant="outline"
                                    className="h-11 sm:h-9"
                                    onClick={() => navigator.clipboard.writeText(prompt).then(() => setCopied(true), () => setCopied(false))}
                                >
                                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy prompt"}
                                </Button>
                            </div>
                            <p className="text-sm text-foreground-muted">This is what a RAG app would send. No language model runs here, so no answer is written. Paste the prompt into a chatbot to see one.</p>
                            <pre tabIndex={0} aria-label="Prompt" className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-[var(--radius-md)] bg-background-secondary p-4 font-mono text-sm leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{prompt}</pre>
                        </section>
                    )}

                    <section id="evaluation" aria-labelledby="evaluation-heading" className="scroll-mt-4 space-y-5">
                        <div>
                            <h2 id="evaluation-heading" className="text-base font-semibold text-foreground">Measure it</h2>
                            <p className="mt-1 max-w-[68ch] text-base leading-relaxed text-foreground-muted">
                                One question proves little. The test questions have known answers in the document. Recall@k is the share of them with the answer in the first k chunks. MRR rewards putting it near the top: 1 for first place, ½ for second.
                            </p>
                        </div>
                        {questions.length > 0 && chunks.length > 0 && (
                            <>
                                <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
                                    {[
                                        { label: `Recall@${k}`, value: percent(result.recall), note: last && difference(result.recall, last.recall, percent) },
                                        { label: "MRR", value: result.mrr.toFixed(2), note: last && difference(result.mrr, last.mrr, (v) => v.toFixed(2)) },
                                        { label: "Words per prompt", value: String(result.promptWords), note: last && difference(result.promptWords, last.promptWords, String) },
                                    ].map(({ label, value, note }) => (
                                        <div key={label}>
                                            <p className="text-sm text-foreground-muted">{label}</p>
                                            <p className="text-2xl font-semibold text-foreground">{value}</p>
                                            {note && <p className="text-sm text-foreground-muted">{note}</p>}
                                        </div>
                                    ))}
                                    <Button className="h-11" onClick={save} disabled={sameAsLast}><Plus className="h-4 w-4" /> Save this run</Button>
                                </div>

                                <div className="max-w-lg">
                                    <LineChart
                                        title="Recall@k for each search, with these chunks"
                                        xLabel="k"
                                        xs={KS}
                                        xMax={MAX_K}
                                        ticks={[0, 0.25, 0.5, 0.75, 1]}
                                        format={percent}
                                        marker={k}
                                        series={(["hybrid", "keyword", "vector"] as const).map((m) => ({ name: NAMES[m], color: COLORS[m], values: KS.map((n) => recallAt(firstRanks[m], n)) }))}
                                    />
                                </div>

                                {runs.length > 0 && (
                                    <div className="overflow-x-auto">
                                        <p className="sticky left-0 pb-2 text-sm text-foreground-muted">Saved runs. The figures above are compared with the last one.</p>
                                        <table aria-label="Saved runs" className="w-full min-w-[36rem] text-left text-sm tabular-nums">
                                            <thead className="text-foreground-muted">
                                                <tr>{["Run", "Chunk size", "Overlap", "Search", "Top k", "Recall", "MRR", "Words per prompt"].map((h) => <th key={h} scope="col" className="whitespace-nowrap py-2 pr-4 font-medium">{h}</th>)}</tr>
                                            </thead>
                                            <tbody>
                                                {runs.map((r, i) => (
                                                    <tr key={i} className="border-t border-border text-foreground">
                                                        <th scope="row" className="py-2 pr-4 font-normal">{i + 1}</th>
                                                        {[r.size, r.overlap, NAMES[r.method], r.k, percent(r.recall), r.mrr.toFixed(2), r.promptWords].map((v, j) => <td key={j} className="py-2 pr-4">{v}</td>)}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </>
                        )}

                        {questions.length > 0 && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <caption className="pb-2 text-left text-sm text-foreground-muted">Rank of the first chunk that holds the answer. A dash means it was never found.</caption>
                                    <thead className="text-foreground-muted">
                                        <tr>
                                            <th scope="col" className="py-2 pr-4 font-medium">Test question</th>
                                            {LABELS.map((l) => <th key={l} scope="col" className="py-2 pr-4 font-medium">{l}</th>)}
                                            <th scope="col"><span className="sr-only">Remove</span></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {questions.map((q, i) => (
                                            <tr key={q.question} className="border-t border-border">
                                                <td className="w-full pr-4">
                                                    <button
                                                        type="button"
                                                        aria-pressed={q.question === question}
                                                        onClick={() => { setQuestion(q.question); document.getElementById("retrieval")?.scrollIntoView(); }}
                                                        className="min-h-11 w-full cursor-pointer text-left text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    >
                                                        {q.question}
                                                    </button>
                                                </td>
                                                {METHODS.map((m) => {
                                                    const rank = firstRanks[m][i];
                                                    return <td key={m} className={cn("pr-4 tabular-nums", rank && rank <= k ? "font-medium text-foreground" : "text-foreground-muted")}>{rank ?? "–"}</td>;
                                                })}
                                                <td>
                                                    <Button variant="ghost" size="icon" className="h-11 w-11" aria-label={`Remove “${q.question}”`} onClick={() => { setQuestions(questions.filter((other) => other !== q)); setRuns([]); }}>
                                                        <Trash2 className="h-4 w-4 text-foreground-muted" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <form
                            className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
                            onSubmit={(e) => {
                                e.preventDefault();
                                setQuestions([...questions, { question: draft.question.trim(), answer: draft.answer.trim() }]);
                                setQuestion(draft.question.trim());
                                setDraft({ question: "", answer: "" });
                                setRuns([]);
                            }}
                        >
                            <label className="text-sm font-medium text-foreground">
                                New test question
                                <Input required value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} className="mt-1.5 h-11 text-base" />
                            </label>
                            <label className="text-sm font-medium text-foreground">
                                Its answer, copied from the document
                                <Input required value={draft.answer} aria-describedby="answer-help" onChange={(e) => setDraft({ ...draft, answer: e.target.value })} className="mt-1.5 h-11 text-base" />
                            </label>
                            <Button type="submit" variant="outline" className="h-11" disabled={!draft.question.trim() || !draft.answer.trim() || !text.includes(draft.answer.trim()) || questions.some((q) => q.question === draft.question.trim())}>
                                Add question
                            </Button>
                            <p id="answer-help" role="status" className="text-sm text-foreground-muted sm:col-span-3">
                                {draft.answer.trim() && !text.includes(draft.answer.trim())
                                    ? "This text is not in the document. Copy the words exactly."
                                    : questions.some((q) => q.question === draft.question.trim())
                                        ? "This question is already in the list."
                                        : "Changing the questions clears the saved runs, because the scores would no longer compare."}
                            </p>
                        </form>
                    </section>
                </div>

                <Experiments items={experiments} />
            </div>
        </div>
    );
}
