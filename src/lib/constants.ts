import {
    LayoutDashboard,
    Map,
    BookOpen,
    Brain,
    Terminal,
    FlaskConical,
    FolderKanban,
    FilePen,
    FileText,
    Mic,
    BarChart3,
    User,
    Settings,
    type LucideIcon,
} from "lucide-react";

/* ============================================================
   Navigation Items
   ============================================================ */

export interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    badge?: string;
    children?: NavItem[];
}

export const NAV_ITEMS: NavItem[] = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Learning Roadmap", href: "/roadmap", icon: Map },
    {
        label: "Courses",
        href: "/courses",
        icon: BookOpen,
        children: [
            { label: "All Courses", href: "/courses", icon: BookOpen },
            { label: "In Progress", href: "/courses/in-progress", icon: BookOpen },
            { label: "Completed", href: "/courses/completed", icon: BookOpen },
        ],
    },
    { label: "AI Tutor", href: "/ai-tutor", icon: Brain, badge: "AI" },
    {
        label: "Labs",
        href: "/labs",
        icon: Terminal,
        children: [
            { label: "Code Lab", href: "/labs/code", icon: Terminal },
            { label: "Notebook", href: "/labs/notebook", icon: Terminal },
            { label: "RAG Lab", href: "/labs/rag", icon: Terminal },
            { label: "Fine-Tuning Lab", href: "/labs/fine-tuning", icon: Terminal },
        ],
    },
    {
        label: "Playground",
        href: "/playground",
        icon: FlaskConical,
        children: [
            { label: "Model Playground", href: "/playground/model", icon: FlaskConical },
            { label: "Embedding Playground", href: "/playground/embedding", icon: FlaskConical },
            { label: "Tokenizer", href: "/playground/tokenizer", icon: FlaskConical },
        ],
    },
    { label: "Projects", href: "/projects", icon: FolderKanban },
    { label: "Research", href: "/research", icon: FileText },
    { label: "Interview", href: "/interview", icon: Mic },
    { label: "Analytics", href: "/analytics", icon: BarChart3 },
];

export const BOTTOM_NAV_ITEMS: NavItem[] = [
    { label: "Profile", href: "/profile", icon: User },
    { label: "Settings", href: "/settings", icon: Settings },
];

/* ============================================================
   Command Palette Actions
   ============================================================ */

export interface CommandAction {
    id: string;
    label: string;
    description?: string;
    icon: LucideIcon;
    href?: string;
    shortcut?: string;
    group: string;
}

export const COMMAND_ACTIONS: CommandAction[] = [
    { id: "dashboard", label: "Go to Dashboard", icon: LayoutDashboard, href: "/", group: "Navigation", shortcut: "G D" },
    { id: "roadmap", label: "Go to Roadmap", icon: Map, href: "/roadmap", group: "Navigation", shortcut: "G R" },
    { id: "courses", label: "Go to Courses", icon: BookOpen, href: "/courses", group: "Navigation", shortcut: "G C" },
    { id: "ai-tutor", label: "Open AI Tutor", icon: Brain, href: "/ai-tutor", group: "Navigation", shortcut: "G T" },
    { id: "labs", label: "Go to Labs", icon: Terminal, href: "/labs", group: "Navigation", shortcut: "G L" },
    { id: "playground", label: "Go to Playground", icon: FlaskConical, href: "/playground", group: "Navigation" },
    { id: "projects", label: "Go to Projects", icon: FolderKanban, href: "/projects", group: "Navigation" },
    { id: "research", label: "Go to Research", icon: FileText, href: "/research", group: "Navigation" },
    { id: "interview", label: "Go to Interview Prep", icon: Mic, href: "/interview", group: "Navigation" },
    { id: "studio", label: "Write a lesson", icon: FilePen, href: "/studio", group: "Navigation" },
    { id: "analytics", label: "Go to Analytics", icon: BarChart3, href: "/analytics", group: "Navigation" },
    { id: "profile", label: "Go to Profile", icon: User, href: "/profile", group: "Navigation" },
    { id: "settings", label: "Go to Settings", icon: Settings, href: "/settings", group: "Navigation" },
];
