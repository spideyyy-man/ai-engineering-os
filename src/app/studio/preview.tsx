"use client";

import { Component, memo } from "react";
import { InlineCode } from "@/components/shared/inline-code";
import { Markdown } from "@/components/shared/markdown";
import type { Lesson } from "@/lib/content/types";

/** Half-typed text can make a part of the preview fail, for example a link that is not an address yet. The next change tries again. */
class Boundary extends Component<{ text: string; children: React.ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidUpdate(before: { text: string }) {
        if (this.state.failed && before.text !== this.props.text) this.setState({ failed: false });
    }

    render() {
        return this.state.failed ? <p className="text-sm text-foreground-muted">The preview cannot show this yet. Keep typing.</p> : this.props.children;
    }
}

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="mt-12 space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
        {children}
    </section>
);

/** The live code in the text. A block keeps what the reader typed in it, so it has to start again when the author changes it. */
const liveCode = (body: string) => (body.match(/^```python run\n[\s\S]*?^```/gm) ?? []).join("\n");

/** The lesson as learners see it, in the styles of the lesson page. Answers given here are not saved. */
export const Preview = memo(function Preview({ title, body, lesson }: { title: string; body: string; lesson?: Lesson }) {
    return (
        <div className="mx-auto max-w-[38rem]">
            {/* The page has its own h1. */}
            <p className="text-[1.75rem] font-bold leading-tight tracking-tight text-foreground sm:text-[2rem]">{title || "Untitled lesson"}</p>
            {lesson && lesson.objectives.length > 0 && (
                <section className="mt-4 rounded-[var(--radius-lg)] bg-background-secondary p-4 sm:p-5">
                    <h2 className="text-[0.9375rem] font-semibold text-foreground">After this lesson you can</h2>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.9375rem] leading-relaxed text-foreground/90 marker:text-foreground-muted">
                        {lesson.objectives.map((o, i) => <li key={i}><InlineCode>{o}</InlineCode></li>)}
                    </ul>
                </section>
            )}
            <Boundary text={body}>
                {body ? <Markdown key={liveCode(body)} size="lesson" className="mt-6">{body}</Markdown> : <p className="mt-6 text-sm text-foreground-muted">The text of the lesson appears here.</p>}
            </Boundary>
            {lesson && (
                <Boundary text={JSON.stringify([lesson.exercise, lesson.references])}>
                    <Part title="Exercise">
                        <Markdown>{lesson.exercise.task}</Markdown>
                        <Markdown>{`\`\`\`\`python\n${lesson.exercise.starter}\n\`\`\`\``}</Markdown>
                        {lesson.exercise.hints.length > 0 && <p className="text-sm font-medium text-foreground">Hints, shown one at a time</p>}
                        <Markdown>{lesson.exercise.hints.map((h, i) => `${i + 1}. ${h}`).join("\n")}</Markdown>
                    </Part>
                    <Part title="Learn more">
                        <Markdown>{lesson.references.map((r) => `- [${r.title}](${r.url}), ${r.by} (${r.kind}). ${r.note}`).join("\n")}</Markdown>
                    </Part>
                </Boundary>
            )}
        </div>
    );
});
