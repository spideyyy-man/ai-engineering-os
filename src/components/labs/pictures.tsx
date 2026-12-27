import { Grid, Picture } from "@/components/labs/cells";

/* What each tool does, drawn in cells. */

const LABEL = "fill-foreground font-mono text-[10px]";
const SIGN = "fill-foreground-muted font-mono text-[16px]";

const scaled = (rows: number[][], most: number) => rows.map((row) => row.map((v) => v / most));
const TENS = [[0, 0, 0, 0], [10, 10, 10, 10], [20, 20, 20, 20]];
const ROW = [[1, 2, 3, 4]];
const SUM = TENS.map((row) => row.map((v, c) => v + ROW[0][c]));

/** A row stretched over a table. */
export const ArraysPicture = () => (
    <Picture width={330} height={104}>
        <Grid rows={scaled(TENS, 24)} labels={TENS} x={8} y={12} size={22} />
        <text x={121} y={53} textAnchor="middle" className={SIGN}>+</text>
        <Grid rows={scaled(ROW, 6)} labels={ROW} x={132} y={38} size={18} />
        <text x={226} y={53} textAnchor="middle" className={SIGN}>=</text>
        <Grid rows={scaled(SUM, 24)} labels={SUM} x={238} y={18} size={19} />
    </Picture>
);

/** Letters that join into tokens. */
export const TokenizerPicture = () => (
    <Picture>
        <Grid rows={[Array(12).fill(0)]} labels={[[..."unbelievable"]]} x={13} y={24} size={15} />
        {[["un", 0, 2, -0.7], ["believ", 2, 6, 0.5], ["able", 8, 4, 0.95]].map(([text, from, length, t]) => (
            <Grid key={text} rows={[[t as number]]} labels={[[text as string]]} x={13 + (from as number) * 17.7} y={66} size={24} width={(length as number) * 17.7 - 2.7} />
        ))}
    </Picture>
);

/** Two alike vectors and a different one. */
export const EmbeddingPicture = () => (
    <Picture>
        {["cat", "kitten", "car"].map((word, i) => <text key={word} x={48} y={34 + i * 30} textAnchor="end" className={LABEL}>{word}</text>)}
        <Grid rows={[[0.9, -0.6, 0.3, 0.8, -0.9, 0.1, 0.6]]} x={58} y={20} size={20} />
        <Grid rows={[[0.8, -0.7, 0.4, 0.9, -0.7, 0, 0.7]]} x={58} y={50} size={20} />
        <Grid rows={[[-0.5, 0.9, -0.8, 0.1, 0.4, -0.9, -0.2]]} x={58} y={80} size={20} />
    </Picture>
);

/** The odds of the next word. */
export const ModelPicture = () => (
    <Picture>
        {([["mat", 7], ["floor", 4], ["roof", 2], ["moon", 1]] as const).map(([word, n], i) => (
            <g key={word}>
                <text x={48} y={29 + i * 25} textAnchor="end" className={LABEL}>{word}</text>
                <Grid rows={[Array.from({ length: n }, () => 1 - i * 0.28)]} x={58} y={16 + i * 25} size={18} />
            </g>
        ))}
    </Picture>
);

const PAGE = [[0, 0, 0, 0, 0], [0.9, 0.9, 0.9, 0.9, null], [0, 0, 0, 0, 0], [0, 0, 0, null, null], [0.6, 0.6, 0.6, 0.6, 0.6]];

/** Two passages found in a page. */
export const RagPicture = () => (
    <Picture>
        <Grid rows={PAGE} x={22} y={14} size={15} />
        <path d="M118 40h16M118 94c14 0 6-26 18-26" fill="none" pathLength={1} className="animate-draw stroke-foreground-muted" strokeWidth={1.5} />
        <Grid rows={[[0.9, 0.9, 0.9, 0.9]]} x={140} y={31} size={17} />
        <Grid rows={[[0.6, 0.6, 0.6, 0.6]]} x={140} y={59} size={17} />
    </Picture>
);

/** A frozen matrix, and the two thin ones that LoRA trains. */
export const LoraPicture = () => (
    <Picture>
        <Grid rows={[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => -0.15 - ((r * 3 + c * 5) % 7) / 11))} x={20} y={16} size={15} />
        <text x={122} y={65} textAnchor="middle" className={SIGN}>+</text>
        <Grid rows={[[0.9], [0.3], [0.7], [0.5], [1]]} x={138} y={16} size={15} />
        <Grid rows={[[0.4, 0.9, 0.6, 1]]} x={160} y={51} size={15} />
    </Picture>
);

const CODE_LINES = [[34, 52], [20, 30, 26], [46], [24, 44]];

/** A file on the left, what it makes on the right. */
export const CodePicture = () => (
    <Picture>
        {CODE_LINES.map((parts, r) => parts.map((width, c) => (
            <rect key={`${r}-${c}`} x={20 + (r === 2 ? 14 : 0) + parts.slice(0, c).reduce((sum, w) => sum + w + 5, 0)} y={24 + r * 20} width={width} height={9} rx={3} className={["fill-[hsl(var(--syntax-keyword))]", "fill-[hsl(var(--syntax-function))]", "fill-[hsl(var(--syntax-number))]"][(r + c) % 3]} opacity={0.75} />
        )))}
        <path d="M128 50l12 9l-12 9z" className="fill-foreground-muted" />
        <Grid rows={[[-0.8, -0.3, 0.2], [-0.2, 0.4, 0.7], [0.3, 0.7, 1]]} x={156} y={28} size={18} />
    </Picture>
);

/** Code and result in turns. */
export const NotebookPicture = () => (
    <Picture>
        {[0, 1].map((i) => (
            <g key={i}>
                <rect x={24} y={12 + i * 52} width={3} height={42} rx={1.5} className="fill-foreground-muted" opacity={0.5} />
                <rect x={36} y={14 + i * 52} width={40} height={8} rx={3} className="fill-[hsl(var(--syntax-keyword))]" opacity={0.75} />
                <rect x={81} y={14 + i * 52} width={i ? 74 : 52} height={8} rx={3} className="fill-[hsl(var(--syntax-function))]" opacity={0.75} />
            </g>
        ))}
        <Grid rows={[[-0.9, -0.5, -0.1, 0.3, 0.6, 0.9]]} x={36} y={30} size={22} />
        <Grid rows={[[0.9, 0.5, 0.1, 0.3, 0.6, 0.9]]} x={36} y={82} size={22} />
    </Picture>
);

/** Each word looks only at the words before it. */
const AttentionPicture = () => (
    <Picture>
        <Grid rows={[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4, 5].map((c) => (c > r ? 0 : 0.25 + ((r * 2 + c * 3) % 5) / 6)))} x={70} y={10} size={14} />
    </Picture>
);

/** Think, act, look, again. */
const LoopPicture = () => (
    <Picture>
        <path d="M120 24a36 36 0 1 1-1 0" fill="none" pathLength={1} className="animate-draw stroke-foreground-muted" strokeWidth={1.5} />
        {[0.9, 0.5, -0.4, -0.9, -0.3, 0.4].map((t, i) => <Grid key={i} rows={[[t]]} x={110 + 36 * Math.sin((i * Math.PI) / 3)} y={50 - 36 * Math.cos((i * Math.PI) / 3)} size={20} />)}
    </Picture>
);

/** An application and a tool, joined. */
const ServerPicture = () => (
    <Picture>
        <path d="M78 60h84" className="stroke-foreground-muted" strokeWidth={1.5} strokeDasharray="4 4" />
        <Grid rows={[[-0.8, -0.4, -0.8], [-0.4, -0.9, -0.4], [-0.8, -0.4, -0.8]]} x={20} y={32} size={17} />
        <Grid rows={[[0.5, 0.9, 0.5], [0.9, 0.4, 0.9], [0.5, 0.9, 0.5]]} x={163} y={32} size={17} />
        <Grid rows={[[0.2, 0.7]]} x={105} y={52} size={15} />
    </Picture>
);

/** Many tests, one of them failing. */
const TestsPicture = () => (
    <Picture>
        <Grid rows={[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => (r === 2 && c === 6 ? 1 : -0.35 - ((r + c * 2) % 3) / 8)))} x={24} y={18} size={18} />
    </Picture>
);

/** More users at once, longer waits. */
const LoadPicture = () => (
    <Picture>
        <Grid rows={[5, 4, 3, 2, 1].map((level) => [1, 1, 2, 2, 3, 4, 5].map((height) => (height >= level ? (height - 2.4) / 2.6 : null)))} x={45} y={11} size={17} />
    </Picture>
);

/** By the name of the guide's file in content/projects. A guide without a picture is shown without one. */
export const PROJECT_PICTURES: Record<string, React.ComponentType> = {
    "language-model": AttentionPicture,
    "semantic-search": EmbeddingPicture,
    "support-bot": RagPicture,
    "research-agent": LoopPicture,
    lora: LoraPicture,
    "mcp-server": ServerPicture,
    "eval-suite": TestsPicture,
    "serve-model": LoadPicture,
};
