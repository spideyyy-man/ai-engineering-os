/* What the insert buttons add. Each is complete, so the preview shows it at once. */
export const SNIPPETS = {
    "Check question": `\`\`\`check
What happens if …?
- [ ] A mistake people really make
- [x] The right answer
- [ ] Another plausible answer
> Why the right answer is right.
\`\`\``,
    Callout: `> [!TIP]
> One thing worth remembering. NOTE and WARNING also work.`,
    Table: `| Option | Good for | Watch out for |
|---|---|---|
| First | … | … |
| Second | … | … |`,
    "Live code": `\`\`\`python run
import numpy as np

a = np.arange(6).reshape(2, 3)
a, a * 10
\`\`\``,
    "Code block": `\`\`\`python
print("A short example that runs")
\`\`\``,
};

export const widgetSnippet = (name: string) => `\`\`\`widget\n${name}\n\`\`\``;
