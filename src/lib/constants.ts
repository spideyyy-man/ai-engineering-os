import {
    BookOpen,
    ChartNoAxesColumn,
    FileText,
    FlaskConical,
    FolderKanban,
    House,
    Map,
    MessageCircleQuestion,
    MessagesSquare,
    PencilLine,
    RotateCcw,
    Settings,
    SquareTerminal,
    type LucideIcon,
} from "lucide-react";

export interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    /** Other words that should find the page in search. */
    words?: string;
    /** Pressed after G to go there. */
    key?: string;
}

export const REVIEW_HREF = "/review";

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
    {
        label: "Learn",
        items: [
            { label: "Home", href: "/", icon: House, key: "H", words: "dashboard start continue bookmarks saved" },
            { label: "Roadmap", href: "/roadmap", icon: Map, key: "R", words: "path plan order" },
            { label: "Courses", href: "/courses", icon: BookOpen, key: "C", words: "lessons catalogue" },
            { label: "Review", href: REVIEW_HREF, icon: RotateCcw, key: "V", words: "spaced repetition flashcards quiz due" },
        ],
    },
    {
        label: "Practise",
        items: [
            { label: "Labs", href: "/labs", icon: SquareTerminal, key: "L", words: "code" },
            { label: "Playground", href: "/playground", icon: FlaskConical, key: "P", words: "experiment visualise" },
            { label: "Projects", href: "/projects", icon: FolderKanban, words: "build portfolio" },
            { label: "Interview", href: "/interview", icon: MessagesSquare, words: "questions job" },
        ],
    },
    {
        label: "Look up",
        items: [
            { label: "Ask the course", href: "/ai-tutor", icon: MessageCircleQuestion, key: "A", words: "ai tutor question help" },
            { label: "Research", href: "/research", icon: FileText, words: "papers arxiv" },
        ],
    },
];

export const BOTTOM_NAV_ITEMS: NavItem[] = [
    { label: "Progress", href: "/analytics", icon: ChartNoAxesColumn, words: "analytics statistics streak xp mastery" },
    { label: "Lesson studio", href: "/studio", icon: PencilLine, words: "write contribute add lesson" },
    { label: "Settings", href: "/settings", icon: Settings, words: "theme dark light data export" },
];

export const NAV_ITEMS = [...NAV_GROUPS.flatMap((g) => g.items), ...BOTTOM_NAV_ITEMS];

/** Pages reached from another page. Search and breadcrumbs know them, the sidebar does not list them. */
const SUB_PAGES: { label: string; href: string; words?: string }[] = [
    { label: "Profile", href: "/profile", words: "name certificate" },
    { label: "Code lab", href: "/labs/code", words: "python javascript editor" },
    { label: "Notebook", href: "/labs/notebook", words: "python cells jupyter" },
    { label: "RAG lab", href: "/labs/rag", words: "retrieval" },
    { label: "Fine-tuning lab", href: "/labs/fine-tuning", words: "lora" },
    { label: "Array playground", href: "/playground/arrays", words: "numpy ndarray experiment broadcasting slicing masks axes" },
    { label: "Model playground", href: "/playground/model", words: "temperature sampling top-p" },
    { label: "Embedding playground", href: "/playground/embedding", words: "vectors similarity" },
    { label: "Tokenizer", href: "/playground/tokenizer", words: "tokens bpe" },
];

export const PAGES: { label: string; href: string; words?: string }[] = [...NAV_ITEMS, ...SUB_PAGES];
