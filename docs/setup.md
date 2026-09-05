# Setup

Install Node.js 24 or newer and pnpm 12.0.0 or newer. The repository pins `pnpm@12.0.0` in `package.json`.

## Local development

1. Run `pnpm install`.
2. Run `pnpm run dev`.
3. Open `http://127.0.0.1:5173`.

The app does not need environment variables or a backend.

## Validation

`pnpm run check` runs the format, lint, type, and unit-test gates. Unit tests use Vitest 5 (`pnpm run test`). `pnpm run ci` also builds the production app and runs the Playwright Chromium suite.

Run a single gate:

```sh
pnpm run format:check
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run test:e2e
pnpm run deps:outdated
pnpm run deps:audit
```

## Production preview

1. Run `pnpm run build`.
2. Run `pnpm run preview`.

## GitHub Pages

`.github/workflows/pages.yml` validates and builds the app, uploads `dist/`, and deploys it to GitHub Pages. The build uses `BASE_PATH=/iso-grid-thing/` so Vite emits project-site URLs.

Before the first deployment, set **Settings -> Pages -> Build and deployment -> Source** to **GitHub Actions**. If the repository name or hosting path changes, update `BASE_PATH` in the workflow.

## Package manager

Use pnpm for installs and scripts. Keep `pnpm-lock.yaml` committed. Do not add Bun, npm, or Yarn lockfiles.

`pnpm-workspace.yaml` lists `minimumReleaseAgeExclude` entries when a package is newer than the pnpm supply-chain cutoff. The current exception is `lucide-react@1.31.0`.

TypeScript 7 strict mode needs the declared `@types/react` and `@types/react-dom` packages.
