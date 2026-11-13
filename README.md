# AI Engineering OS

**Your personal operating system for mastering AI Engineering.**

**[▶ Live demo](https://spideyyy-man.github.io/ai-engineering-os/)** · [Good first issues](https://github.com/spideyyy-man/ai-engineering-os/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) · [Contributing guide](CONTRIBUTING.md)

AI Engineering OS is an open-source learning platform for developers who want to go from "I've used ChatGPT" to "I build production AI systems." It brings a learning roadmap, courses, an AI tutor, hands-on labs (RAG, fine-tuning, notebooks), model/embedding/tokenizer playgrounds, research notes, interview prep and progress analytics into one app.

> 🚧 **Early stage — contributors wanted!** The app shell, design system, dashboard and settings are built. Most feature pages are placeholders waiting for someone to bring them to life. Pick one and make it yours.

## Features

| Area | Route | Status |
|---|---|---|
| Dashboard | `/` | ✅ Built (mock data) |
| Settings | `/settings` | ✅ Built |
| Learning Roadmap | `/roadmap` | 🟡 Placeholder |
| Courses (all / in progress / completed) | `/courses` | 🟡 Placeholder |
| AI Tutor | `/ai-tutor` | 🟡 Placeholder |
| Labs — Code, Notebook, RAG, Fine-Tuning | `/labs/*` | 🟡 Placeholder |
| Playground — Model, Embedding, Tokenizer | `/playground/*` | 🟡 Placeholder |
| Projects | `/projects` | 🟡 Placeholder |
| Research | `/research` | 🟡 Placeholder |
| Interview Prep | `/interview` | 🟡 Placeholder |
| Analytics | `/analytics` | 🟡 Placeholder |
| Profile | `/profile` | 🟡 Placeholder |

Also included: a command palette (`Ctrl/⌘ + K`), collapsible sidebar, mobile navigation and light/dark themes.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Radix UI primitives, `cmdk`, `lucide-react`
- Framer Motion for animation, Recharts for charts
- Zustand (client state), TanStack Query (server state)
- React Hook Form + Zod (forms & validation)

## Getting started

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/spideyyy-man/ai-engineering-os.git
cd ai-engineering-os
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```

## Project structure

```
src/
├── app/                 # App Router pages, one folder per feature route
├── components/
│   ├── layout/          # App shell, sidebar, topbar, command palette
│   ├── providers/       # Theme + React Query providers
│   ├── shared/          # Cross-feature components (e.g. EmptyState)
│   └── ui/              # Design-system primitives (button, card, badge…)
├── lib/                 # constants (nav items, commands) and utils
└── stores/              # Zustand stores
```

Navigation and command-palette entries live in `src/lib/constants.ts` — add your route there when you build a new page.

## Contributing

Contributions of every size are welcome — a new feature page, a bug fix, docs, or design polish. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started, and look for issues labelled **good first issue**.

> **Note for AI coding agents:** this project uses a recent Next.js with breaking changes. See [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE) © spideyyy-man and contributors
