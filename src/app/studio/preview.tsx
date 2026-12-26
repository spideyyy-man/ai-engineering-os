"use client";

import { Component, memo } from "react";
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
    <section className="space-y-2 border-t border-border pt-5">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {children}
    </section>
);

/** The lesson as learners see it. Answers given here are not saved. */
export const Preview = memo(function Preview({ title, body, lesson }: { title: string; body: string; lesson?: Lesson }) {
    return (
        <div className="space-y-5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{title || "Untitled lesson"}</h1>
            <Boundary text={body}>
                {body ? <Markdown className="text-base leading-7">{body}</Markdown> : <p className="text-sm text-foreground-muted">The text of the lesson appears here.</p>}
            </Boundary>
            {lesson && (
                <Boundary text={JSON.stringify(lesson)}>
                    <div className="space-y-5">
                        {lesson.objectives.length > 0 && (
                            <Part title="After this lesson you can">
                                <Markdown>{lesson.objectives.map((o) => `- ${o}`).join("\n")}</Markdown>
                            </Part>
                        )}
                        <Part title="Exercise">
                            <Markdown>{lesson.exercise.task}</Markdown>
                            <Markdown>{`\`\`\`\`js\n${lesson.exercise.starter}\n\`\`\`\``}</Markdown>
                        </Part>
                        {lesson.exercise.hints.length > 0 && (
                            <Part title="Hints, shown one at a time">
                                <Markdown>{lesson.exercise.hints.map((h, i) => `${i + 1}. ${h}`).join("\n")}</Markdown>
                            </Part>
                        )}
                        <Part title="Learn more">
                            <Markdown>{lesson.references.map((r) => `- [${r.title}](${r.url}), ${r.by} (${r.kind}). ${r.note}`).join("\n")}</Markdown>
                        </Part>
                    </div>
                </Boundary>
            )}
        </div>
    );
});
