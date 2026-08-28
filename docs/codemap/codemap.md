# Code map · iso-grid-thing

generated: 2026-08-28T04:35:48Z
commit: c446d577e55b
scope: .

counts: 11 nodes · 16 edges · 0 flows · 0 unknown

## Modules

- `app` · `App.tsx` · module · App
  callers: index (imports)
  callees: components (imports), external-dependencies (imports), hooks (imports), lib (imports), types (imports)
  tests: (none)
  entry: App.tsx:DEFAULT_GRID_PARAMS

- `components` · `components` · interface · Components
  callers: app (imports)
  callees: external-dependencies (imports), lib (imports), types (imports)
  tests: (none)
  entry: components/Controls.tsx:ControlProps

- `external-dependencies` · `App.tsx` · external · External
  callers: app (imports), components (imports), hooks (imports), index (imports), lib (imports), playwright-config (imports), vite-config (imports), vitest-config (imports)
  callees: (none)
  tests: (none)
  entry: App.tsx:react

- `hooks` · `hooks` · module · Hooks
  callers: app (imports)
  callees: external-dependencies (imports)
  tests: (none)
  entry: hooks/useHistory.ts:useHistory

- `index` · `index.tsx` · module · Index
  callers: (none)
  callees: app (imports), external-dependencies (imports)
  tests: (none)
  entry: index.tsx:rootElement

- `lib` · `lib` · module · Lib
  callers: app (imports), components (imports)
  callees: external-dependencies (imports), types (imports)
  tests: lib/assetLayout.test.ts, lib/gridPaths.test.ts, lib/projection.test.ts, lib/workspaceFile.test.ts
  entry: lib/assetLayout.ts:getAssetGridSize

- `playwright-config` · `playwright.config.ts` · module · Playwright.Config
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: playwright.config.ts:import { defineConfig, devices } from "@playwright/test";

- `repository` · `package.json` · module · Repository
  callers: (none)
  callees: (none)
  tests: (none)
  entry: package.json:{

- `types` · `types.ts` · module · Types
  callers: app (imports), components (imports), lib (imports)
  callees: (none)
  tests: lib/assetLayout.test.ts, lib/workspaceFile.test.ts
  entry: types.ts:PlayableAsset

- `vite-config` · `vite.config.ts` · module · Vite.Config
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: vite.config.ts:normalizeBasePath

- `vitest-config` · `vitest.config.ts` · module · Vitest.Config
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: vitest.config.ts:import { defineConfig } from "vitest/config";

## Edges

- app -> components · imports
- app -> external-dependencies · imports
- app -> hooks · imports
- app -> lib · imports
- app -> types · imports
- components -> external-dependencies · imports
- components -> lib · imports
- components -> types · imports
- hooks -> external-dependencies · imports
- index -> app · imports
- index -> external-dependencies · imports
- lib -> external-dependencies · imports
- lib -> types · imports
- playwright-config -> external-dependencies · imports
- vite-config -> external-dependencies · imports
- vitest-config -> external-dependencies · imports

## Unknown

- none

## Flows

- none
