const PAIRS: Record<string, number> = { "(": 1, "[": 1, "{": 1, ")": -1, "]": -1, "}": -1 };

/** What the last line of the code shows, item by item: `a, b, a + b` gives three names. Empty when the value takes more than one line. */
export function valueNames(code: string) {
    const last = code.split("\n").filter((line) => line.trim() && !line.trim().startsWith("#")).at(-1)?.replace(/\s+#[^"']*$/, "") ?? "";
    if (/^[\s)\]}]/.test(last)) return [];
    const names = [""];
    let depth = 0;
    let quote = "";
    for (const character of last) {
        if (quote) quote = character === quote ? "" : quote;
        else if (character === '"' || character === "'") quote = character;
        else depth += PAIRS[character] ?? 0;
        if (character === "," && !depth && !quote) names.push("");
        else names[names.length - 1] += character;
    }
    return depth ? [] : names.map((name) => name.trim()).filter(Boolean);
}
