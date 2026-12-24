"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Send } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { tutorReply, type TutorReply } from "@/lib/tutor";
import { cn } from "@/lib/utils";
import { useLearnerStore } from "@/stores/learner-store";

const SUGGESTIONS = ["Explain attention", "Quiz me on RAG", "How does LoRA work?", "What are my weak areas?"];

type Message = TutorReply & { from: "you" | "tutor" };

const WELCOME: Message = {
    from: "tutor",
    text: "Hi! Ask me about a concept, say **quiz me** on a topic, or ask what to study next.\n\nI run entirely in your browser and answer from this app's lessons, papers and interview notes. I am not a language model, so I can't review code or hold an open conversation.",
};

export default function AITutorPage() {
    const progress = useLearnerStore((s) => s.courses);
    const [messages, setMessages] = useState<Message[]>([WELCOME]);
    const [draft, setDraft] = useState("");
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (messages.length > 1) endRef.current?.scrollIntoView({ block: "nearest" });
    }, [messages]);

    const send = (text: string) => {
        if (!text.trim()) return;
        const reply = tutorReply(text, messages[messages.length - 1].quiz, progress);
        setMessages([...messages, { from: "you", text }, { from: "tutor", ...reply }]);
        setDraft("");
    };

    return (
        <div className="space-y-4">
            <PageHeader title="AI Tutor" description="Explains concepts, quizzes you and points out weak areas." />
            <Card className="flex h-[calc(100dvh-12rem)] min-h-96 flex-col">
                <div role="log" aria-label="Conversation" tabIndex={0} className="flex-1 space-y-4 overflow-y-auto p-4">
                    {messages.map((message, i) => (
                        <div key={i} className={cn("flex", message.from === "you" && "justify-end")}>
                            <div
                                className={cn(
                                    "max-w-[90%] rounded-[var(--radius-lg)] px-4 py-3 text-sm sm:max-w-[75%]",
                                    message.from === "you" ? "whitespace-pre-wrap bg-accent text-accent-foreground" : "border border-border bg-background-secondary"
                                )}
                            >
                                {message.from === "you" ? message.text : <Markdown>{message.text}</Markdown>}
                                {message.source && (
                                    <Link href={message.source.href} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
                                        <BookOpen className="h-3 w-3" /> {message.source.label}
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={endRef} />
                </div>
                <div className="space-y-3 border-t border-border p-4">
                    <div className="flex flex-wrap gap-1.5">
                        {SUGGESTIONS.map((s) => (
                            <Button key={s} size="sm" variant="outline" onClick={() => send(s)}>{s}</Button>
                        ))}
                    </div>
                    <form
                        className="flex gap-2"
                        onSubmit={(e) => {
                            e.preventDefault();
                            send(draft);
                        }}
                    >
                        <Input aria-label="Your message" placeholder="Ask about a concept…" value={draft} onChange={(e) => setDraft(e.target.value)} />
                        <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}><Send className="h-4 w-4" /></Button>
                    </form>
                </div>
            </Card>
        </div>
    );
}
