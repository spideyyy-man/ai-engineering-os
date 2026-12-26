import { Button } from "@/components/ui/button";

export interface Experiment {
    title: string;
    /** What to do and what to notice. */
    text: string;
    action: string;
    onTry: () => void;
}

/** On a phone the experiments come after the results, so this leads to them. */
export const ExperimentsLink = () => (
    <a href="#try" className="flex min-h-11 w-fit items-center text-sm text-accent underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
        New here? Start with the things to try
    </a>
);

/** Things to try in a lab. Each button sets the lab up; the learner does the noticing. */
export function Experiments({ items, disabled }: { items: Experiment[]; disabled?: boolean }) {
    return (
        <section id="try" aria-labelledby="try-heading" className="scroll-mt-4">
            <h2 id="try-heading" className="text-base font-semibold text-foreground">Things to try</h2>
            <ol className="mt-3 divide-y divide-border border-y border-border">
                {items.map(({ title, text, action, onTry }, i) => (
                    <li key={title} className="py-4">
                        <h3 className="text-sm font-medium text-foreground">{i + 1}. {title}</h3>
                        <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-foreground-muted">{text}</p>
                        <Button variant="outline" disabled={disabled} onClick={onTry} className="mt-3 h-11 sm:h-9">{action}</Button>
                    </li>
                ))}
            </ol>
        </section>
    );
}
