# AI Engineering OS

**Your personal operating system for mastering AI Engineering.**

**[▶ Live demo](https://spideyyy-man.github.io/ai-engineering-os/)** · [Good first issues](https://github.com/spideyyy-man/ai-engineering-os/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) · [Contributing guide](CONTRIBUTING.md)

AI Engineering OS is an open-source learning platform for developers who want to go from "I've used ChatGPT" to "I build production AI systems." It brings a learning roadmap, courses, an AI tutor, hands-on labs (RAG, fine-tuning, notebooks), model/embedding/tokenizer playgrounds, research notes, interview prep and progress analytics into one app.

> 🚧 **Early stage — contributors wanted!** Most pages now have a working first version that runs entirely in your browser. The RAG Lab and Fine-Tuning Lab are still placeholders, and every page has room to grow.

## Features

| Area | Route | Status |
|---|---|---|
| Dashboard | `/` | ✅ Built |
| Settings | `/settings` | ✅ Built |
| Learning Roadmap | `/roadmap` | ✅ Built |
| Courses (all / in progress / completed) | `/courses` | ✅ Built (21 courses with quizzes, and a checked coding exercise and sources in every lesson) |
| AI Tutor | `/ai-tutor` | ✅ Built (searches the app's content, no LLM) |
| Labs — Code, Notebook | `/labs/*` | ✅ Built (runs JavaScript) |
| Labs — RAG, Fine-Tuning | `/labs/rag`, `/labs/fine-tuning` | ✅ Built (real retrieval and training in the browser) |
| Playground — Model, Embedding, Tokenizer | `/playground/*` | ✅ Built (small in-browser models) |
| Projects | `/projects` | ✅ Built (8 guided projects, or add your own) |
| Research | `/research` | ✅ Built |
| Interview Prep | `/interview` | ✅ Built |
| Analytics | `/analytics` | ✅ Built |
| Profile | `/profile` | ✅ Built |

Progress, projects and code are saved in your browser's local storage. There is no backend, so clearing site data removes them.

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
npm test        # unit tests (needs Node.js 22.18+)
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
├── lib/                 # constants, utils, progress rules and playground algorithms
│   └── content/         # courses, exercises, references, guided projects, roadmap, interview questions, papers
└── stores/              # Zustand stores
```

Navigation and command-palette entries live in `src/lib/constants.ts` — add your route there when you build a new page.

## Contributing

Contributions of every size are welcome — a new feature page, a bug fix, docs, or design polish. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started, and look for issues labelled **good first issue**.

> **Note for AI coding agents:** this project uses a recent Next.js with breaking changes. See [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE) © spideyyy-man and contributors
