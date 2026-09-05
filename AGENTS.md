# Agent Instructions

## Project

This is a pnpm + Vite + React browser app for building isometric grids and arranging media assets. Preserve the current product workflow and visual language unless the user explicitly asks for a redesign.

Stack pins: Node >=24, pnpm 12, Vite 8, React 19, Vitest 5. `pnpm run test` is `vitest run` and discovers `lib/**/*.test.ts`, `hooks/**/*.test.ts`, and `components/**/*.test.{ts,tsx}`.

## Commands

- Install: `pnpm install`
- Dev server: `pnpm run dev`
- Format check: `pnpm run format:check`
- Lint: `pnpm run lint`
- Typecheck: `pnpm run typecheck`
- Unit tests: `pnpm run test`
- Full local check: `pnpm run check`
- Build: `pnpm run build`
- End-to-end tests: `pnpm run test:e2e`
- Full CI gate: `pnpm run ci`
- Audit: `pnpm run deps:audit`

## Guardrails

- Use pnpm as the package manager. Do not add npm, Yarn, or Bun lockfiles.
- Keep the app client-only; do not add backend storage or remote services without approval.
- Treat imported images and videos as local browser-session assets.
- Keep docs synchronized with package scripts and Vite config.
- Do not commit `.local/`, `.scratch/`, `node_modules/`, `dist/`, logs, or local environment files.
