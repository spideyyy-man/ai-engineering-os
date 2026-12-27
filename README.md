# AI Engineering OS

**Your personal operating system for mastering AI Engineering.**

**[▶ Live demo](https://spideyyy-man.github.io/ai-engineering-os/)** · [Good first issues](https://github.com/spideyyy-man/ai-engineering-os/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) · [Contributing guide](CONTRIBUTING.md)

AI Engineering OS is a free, open-source course for developers who want to go from "I've used ChatGPT" to "I build production AI systems". It has 95 short lessons in 23 courses, from Python and NumPy to shipping AI services. Every lesson has Python you can change and run on the page, asks questions as you read, and ends with an exercise that is checked in your browser.

There is no account and no backend. Your progress, notes and code stay in your browser's local storage. Clearing site data removes them, so export a backup in Settings first.

## Features

| Area | Route | What it does |
|---|---|---|
| Home | `/` | Lets you run NumPy at once and choose by subject. Later it continues where you stopped |
| Courses | `/courses` | Browse by subject. Lessons with code to run, quick checks, animated explanations, exercises, sources and notes. A quiz ends each course |
| Review | `/review` | Brings questions back after 1 to 90 days, so that you remember them |
| Labs | `/labs` | Build a RAG pipeline, fine-tune a small model, and write Python in an editor or a notebook. All of it runs in the browser |
| Playground | `/playground` | NumPy arrays drawn as coloured cells, with ready experiments, and small models that show tokens, embeddings and sampling at work |
| Roadmaps | `/roadmaps` | Optional. Six short routes to a goal, such as learning NumPy, and the full AI engineering roadmap |
| Projects | `/projects` | 8 guided projects, or track your own |
| Interview | `/interview` | 53 questions with model answers, and a timed mock interview |
| Ask the course | `/ai-tutor` | Searches lessons, papers and interview answers. It is not a language model |
| Research | `/research` | 24 papers, and what each one means for your work |
| Progress | `/analytics` | Study time, mastery by course, and what to do next |
| Lesson studio | `/studio` | Write a lesson with a live preview, test its exercise, and propose it on GitHub |

Search everything with `Ctrl/⌘ + K`.

**Known limits:** Python in the browser has the standard library and NumPy, and no other packages. NumPy is a release candidate (2.6.0rc1), the first version with a build for this Python; replace the file in `vendor/` when a final version is out. The models in the labs and the playground are small ones made for teaching.

## Add a lesson

Lessons, quizzes, interview questions, papers and projects are Markdown files in [`content/`](content/README.md). You don't need to change any code.

- **In the browser:** open the [lesson studio](https://spideyyy-man.github.io/ai-engineering-os/studio/).
- **On your computer:** `npm run new:lesson -- agents "Planning ahead"`, then edit the file it creates. The page updates as you save, and mistakes are reported by file and line.

The [author guide](content/README.md) covers the format, the widgets and the writing style.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, static export) + React 19 + TypeScript
- Tailwind CSS v4, Radix UI primitives, `cmdk`, `lucide-react`
- `react-markdown` and `rehype-highlight` for lessons, CodeMirror for the editors
- [Pyodide](https://pyodide.org) for Python in the browser. It is copied from its npm package at build time and served from this site (MPL-2.0 licence)
- Zustand for saved state, React Hook Form + Zod for forms and backups

## Getting started

Requirements: Node.js 22.18+ and npm.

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
npm run typecheck  # TypeScript
npm test        # unit tests
npm run content # check every file in /content
```

## Project structure

```
content/                 # courses, interview questions, papers and projects, in Markdown
scripts/content.ts       # npm run content, new:lesson and new:course
src/
├── app/                 # App Router pages, one folder per route
├── components/
│   ├── layout/          # App shell, sidebar, topbar, search
│   ├── labs/            # Charts and panels of the labs
│   ├── shared/          # Markdown, questions, code editor
│   ├── ui/              # Design-system primitives (button, card, badge…)
│   └── widgets/         # Interactive parts of lessons
├── lib/                 # Rules for progress and review, small in-browser models
│   └── content/         # Reads /content into typed modules (generated/ is not committed)
└── stores/              # Saved state (Zustand)
```

Navigation and search entries live in `src/lib/constants.ts`. Add your route there when you build a new page.

## Contributing

Contributions of every size are welcome — a lesson, a correction, a bug fix, docs, or design polish. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started, and look for issues labelled **good first issue**.

> **Note for AI coding agents:** this project uses a recent Next.js with breaking changes. See [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE) © spideyyy-man and contributors
