# Agent Instructions

## Project

Client-only pnpm + Vite + React app for isometric and frontal grids and local media layout. Keep the current workflow and visual language unless the user asks for a redesign.

Stack pins: Node >=24, pnpm 12, Vite 8, React 19, Vitest 5. `pnpm run test` is `vitest run`. Discovery: `lib/**/*.test.ts`, `hooks/**/*.test.ts`, `components/**/*.test.{ts,tsx}`.

## Commands

- Install: `pnpm install`
- Dev server: `pnpm run dev`
- Format write: `pnpm run format`
- Format check: `pnpm run format:check`
- Lint: `pnpm run lint`
- Lint fix: `pnpm run lint:fix`
- Typecheck: `pnpm run typecheck`
- Unit tests: `pnpm run test`
- Unit tests watch: `pnpm run test:watch`
- Full local check: `pnpm run check`
- Build: `pnpm run build`
- Preview: `pnpm run preview`
- End-to-end tests: `pnpm run test:e2e`
- Full CI gate: `pnpm run ci`
- Outdated: `pnpm run deps:outdated`
- Audit: `pnpm run deps:audit`

## Guardrails

- Use pnpm. Do not add npm, Yarn, or Bun lockfiles.
- Keep the app client-only. Do not add backend storage or remote services without approval.
- Treat imported images and videos as local browser-session assets.
- Keep docs synchronized with package scripts and Vite config.
- Do not commit `.local/`, `.scratch/`, `node_modules/`, `dist/`, `.vitest/`, logs, or local environment files.
