"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Experiments, type Experiment } from "@/components/labs/experiments";
import { FilterChips } from "@/components/shared/filter-chips";
import { Slider, Textarea } from "@/components/ui/input";
import { useMounted } from "@/hooks/use-mounted";
import { CORPUS } from "@/lib/content/corpus";
import { encodeBpe, encodeWordPiece, trainBpe, wordPieceVocab } from "@/lib/ml";
import { cn } from "@/lib/utils";

const TOKENIZERS = {
    BPE: "Starts from characters and merges the most frequent neighbouring pairs. Common words become one token.",
    WordPiece: "Lowercases, then takes the longest known piece each time. ## marks a piece that continues a word, and [UNK] a word it cannot build. Real WordPiece also picks its pieces with a different score; here they come from the BPE merges.",
    Words: "Splits on spaces. Simple, but every new word needs its own entry in the vocabulary.",
    Characters: "One token per character. The vocabulary is tiny, and sequences get long.",
    Bytes: "One token per UTF-8 byte, shown in hexadecimal. It can represent any text; emoji and many scripts need several bytes per character.",
};

type Name = keyof typeof TOKENIZERS;

const NAMES = Object.keys(TOKENIZERS) as Name[];
const MAX_MERGES = 500;
const MAX_CHIPS = 1000;

export default function TokenizerPage() {
    const mounted = useMounted();
    const [text, setText] = useState("Tokenizers split text into pieces. Unbelievable, but most models never read letters! 🙂");
    const [name, setName] = useState<Name>("BPE");
    const [mergeCount, setMergeCount] = useState(300);

    /* Training takes a moment, so it runs once and only in the browser. */
    const merges = useMemo(() => (mounted ? trainBpe(CORPUS, MAX_MERGES) : []), [mounted]);
    const tokens = useMemo(() => {
        const used = merges.slice(0, mergeCount);
        if (name === "BPE") return encodeBpe(text, used);
        if (name === "WordPiece") return encodeWordPiece(text, wordPieceVocab(used));
        if (name === "Words") return text.split(/\s+/).filter(Boolean);
        if (name === "Characters") return Array.from(text);
        return Array.from(new TextEncoder().encode(text), (b) => b.toString(16).padStart(2, "0"));
    }, [merges, mergeCount, name, text]);

    const characters = Array.from(text).length;
    const learnsMerges = name === "BPE" || name === "WordPiece";

    const experiments: Experiment[] = [
        {
            title: "Grow the vocabulary",
            text: "With no merges, BPE has only characters. Drag the slider up slowly and watch common pieces join first, while rare words stay in parts.",
            action: "Start from 0 merges",
            onTry: () => {
                setName("BPE");
                setMergeCount(0);
            },
        },
        {
            title: "Leave English",
            text: "The same greeting in three languages. Compare the token counts of BPE and bytes. Models trained mostly on English often need more tokens for other languages, and tokens are what you pay for.",
            action: "Try three languages",
            onTry: () => {
                setName("BPE");
                setMergeCount(MAX_MERGES);
                setText("Good morning, how are you?\nGuten Morgen, wie geht es dir?\nおはようございます、お元気ですか？");
            },
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader title="Tokenizer" description="See how the same text is cut into tokens in different ways." />
            <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="min-w-0 space-y-6">
                    <Textarea aria-label="Text to tokenize" rows={3} value={text} onChange={(e) => setText(e.target.value)} className="text-base leading-relaxed" />
                    <div className="space-y-3">
                        <FilterChips label="Tokenizer" options={NAMES} value={name} onChange={setName} />
                        <p className="max-w-[68ch] text-base leading-relaxed text-foreground-muted">{TOKENIZERS[name]}</p>
                        {learnsMerges && (
                            <div className="max-w-sm">
                                <Slider label="Merges learned" min={0} max={MAX_MERGES} step={10} value={mergeCount} onValueChange={setMergeCount} />
                            </div>
                        )}
                    </div>
                    <section aria-label="Tokens">
                        <p role="status" className="text-base text-foreground-muted">
                            <strong className="font-semibold text-foreground">{tokens.length} tokens</strong> for {characters} characters{tokens.length > 0 && `, ${(characters / tokens.length).toFixed(1)} per token`}
                        </p>
                        {tokens.length === 0 ? (
                            <p className="mt-3 text-base text-foreground-muted">Type some text to see its tokens.</p>
                        ) : (
                            <div className="mt-3 flex flex-wrap gap-1">
                                {tokens.slice(0, MAX_CHIPS).map((token, i) => (
                                    <span key={i} className={cn("max-w-full break-all rounded-[var(--radius-xs)] px-1.5 py-1 font-mono text-base text-foreground", i % 2 ? "bg-accent/15" : "bg-foreground/8")}>
                                        {token.replace(/ /g, "·").replace(/\n/g, "↵").replace(/\t/g, "⇥")}
                                    </span>
                                ))}
                            </div>
                        )}
                        {tokens.length > MAX_CHIPS && <p className="mt-3 text-sm text-foreground-muted">Showing the first {MAX_CHIPS} tokens.</p>}
                        <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-foreground-muted">
                            · marks a space. BPE and WordPiece learn from this app&apos;s lessons in your browser, so counts differ from production tokenizers.
                        </p>
                    </section>
                </div>
                <Experiments items={experiments} />
            </div>
        </div>
    );
}
