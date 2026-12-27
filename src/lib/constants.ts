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

/** What a learner does here, first in the sidebar. */
export const MAIN_NAV_ITEMS: NavItem[] = [
    { label: "Home", href: "/", icon: House, key: "H", words: "dashboard start continue bookmarks saved" },
    { label: "Courses", href: "/courses", icon: BookOpen, key: "C", words: "lessons catalogue subjects topics" },
    { label: "Playground", href: "/playground", icon: FlaskConical, key: "P", words: "experiment visualise" },
    { label: "Labs", href: "/labs", icon: SquareTerminal, key: "L", words: "code practise" },
    { label: "Projects", href: "/projects", icon: FolderKanban, words: "build portfolio" },
    { label: "Review", href: REVIEW_HREF, icon: RotateCcw, key: "V", words: "spaced repetition flashcards quiz due" },
];

/** What some learners need some of the time. */
export const MORE_NAV_ITEMS: NavItem[] = [
    { label: "Roadmaps", href: "/roadmaps", icon: Map, key: "R", words: "path plan order goal" },
    { label: "Interview", href: "/interview", icon: MessagesSquare, words: "questions job" },
    { label: "Ask the course", href: "/ai-tutor", icon: MessageCircleQuestion, key: "A", words: "ai tutor question help" },
    { label: "Research", href: "/research", icon: FileText, words: "papers arxiv" },
    { label: "Progress", href: "/analytics", icon: ChartNoAxesColumn, words: "analytics statistics streak xp mastery" },
    { label: "Lesson studio", href: "/studio", icon: PencilLine, words: "write contribute add lesson" },
    { label: "Settings", href: "/settings", icon: Settings, words: "theme dark light data export" },
];

export const NAV_ITEMS = [...MAIN_NAV_ITEMS, ...MORE_NAV_ITEMS];

/** Pages reached from another page. Search and breadcrumbs know them, the sidebar does not list them. */
const SUB_PAGES: { label: string; href: string; words?: string }[] = [
    { label: "AI engineering roadmap", href: "/roadmap", words: "path plan order" },
    { label: "Profile", href: "/profile", words: "name certificate" },
    { label: "Code lab", href: "/labs/code", words: "python javascript editor" },
    { label: "Notebook", href: "/labs/notebook", words: "python cells jupyter" },
    { label: "RAG lab", href: "/labs/rag", words: "retrieval" },
    { label: "Fine-tuning lab", href: "/labs/fine-tuning", words: "lora" },
    { label: "Array playground", href: "/playground/arrays", words: "numpy cells reshape ndarray experiment broadcasting slicing masks axes" },
    { label: "Model playground", href: "/playground/model", words: "temperature sampling top-p" },
    { label: "Embedding playground", href: "/playground/embedding", words: "vectors similarity" },
    { label: "Tokenizer", href: "/playground/tokenizer", words: "tokens bpe" },
];

export const PAGES: { label: string; href: string; words?: string }[] = [...NAV_ITEMS, ...SUB_PAGES];
