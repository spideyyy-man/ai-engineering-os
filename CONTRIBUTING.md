# Contributing to AI Engineering OS

Thanks for wanting to help! This guide explains how to get a change from your machine into the project.

## Ways to contribute

- **Write or correct a lesson.** Open the [lesson studio](https://spideyyy-man.github.io/ai-engineering-os/studio/) in your browser, or read the [author guide](content/README.md). No code changes are needed.
- **Build a feature.** Open an issue first that says what you'd like to do, so two people don't build the same thing.
- **Fix a bug** or improve accessibility, responsiveness or performance.
- **Improve docs** — README, code comments, setup notes.
- **Propose an idea** by opening a feature-request issue.

## Development setup

1. Fork the repo and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/ai-engineering-os.git
   cd ai-engineering-os
   npm install
   ```
2. Create a branch from `main`:
   ```bash
   git checkout -b feat/short-name
   ```
3. Run the dev server with `npm run dev` and open http://localhost:3000.

## Guidelines

- **Next.js version:** this project uses Next.js 16, which has breaking changes from older versions. Check the docs in `node_modules/next/dist/docs/` before relying on an API you remember.
- **TypeScript everywhere**, no `any` unless there is a good reason.
- **Reuse the design system** in `src/components/ui` and the layout pieces in `src/components/layout` (e.g. `PageHeader`) rather than adding new one-off styles.
- **Use theme tokens** (`text-foreground`, `bg-accent`, `border-border`…) instead of hard-coded colors, so light and dark mode both work.
- **New routes** go in `src/app/<route>/page.tsx`; register them in `src/lib/constants.ts`.
- **No secrets in code.** Use `.env.local` (git-ignored) and document any new variable in the README.
- Keep pull requests focused — one feature or fix per PR.

## Before opening a pull request

```bash
npm run lint
npm run typecheck
npm test        # needs Node.js 22.18+
npm run build
```

All four must pass. Then:

- Write a clear PR title, e.g. `feat(roadmap): add interactive learning roadmap`.
- Describe what changed and why, and add screenshots for UI changes (light and dark mode if you can).
- Link the issue it closes (`Closes #12`).

### Commit messages

We loosely follow [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `chore:`.

## Code of Conduct

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).
