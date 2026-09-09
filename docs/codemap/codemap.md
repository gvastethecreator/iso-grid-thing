# Code map: iso-grid-thing

Generated: 2026-09-09T22:43:36Z | Commit: `b883db59e941` | Schema: 2
Generation: `3aeb1cfcf7246e1c0944268b3701c6a8ec881bbcc1a47f2d2aee7a58a2444160`
Scope: . | Inventory: working-tree
Nodes: 59 | Edges: 179 | Flows: 0

## Coverage

- Analysis: **partial**; 48 analyzed of 49 included files.
- Configuration files: 1; omitted untracked files: 0.
- Unresolved references and analysis limits: 37.
- Static references and call paths do not prove runtime execution or test coverage.

## Modules

- `App.tsx` | module | Repository | callers: index.tsx | callees: components/Header.tsx, components/IsometricGrid.tsx, components/ZoomControls.tsx, components/panels/AssetTimeline.tsx | tests: 0 | entry: none
- `components/Controls.tsx` | module | Repository | callers: components/panels/AssetsPanel.tsx, components/panels/GridSettingsPanel.tsx, components/panels/StylingPanel.tsx | callees: external:javascript:lucide-react, external:javascript:react, external:javascript:react, lib/color.ts | tests: 0 | entry: none
- `components/Header.tsx` | module | Repository | callers: App.tsx | callees: external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/IsometricGrid.tsx` | module | Repository | callers: App.tsx | callees: external:javascript:gsap, external:javascript:react, external:javascript:react, lib/assetLayout.ts | tests: 0 | entry: none
- `components/ZoomControls.tsx` | module | Repository | callers: App.tsx | callees: external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/panels/AssetTimeline.tsx` | module | Repository | callers: App.tsx | callees: external:javascript:lucide-react, external:javascript:react, external:javascript:react, lib/assetLayout.ts | tests: 0 | entry: none
- `components/panels/AssetsPanel.tsx` | module | Repository | callers: App.tsx | callees: components/Controls.tsx, components/panels/FloatingPanel.tsx, external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/panels/FloatingPanel.tsx` | module | Repository | callers: components/panels/AssetsPanel.tsx, components/panels/GridSettingsPanel.tsx, components/panels/StylingPanel.tsx | callees: external:javascript:lucide-react, external:javascript:react, external:javascript:react | tests: 0 | entry: none
- `components/panels/GridSettingsPanel.tsx` | module | Repository | callers: App.tsx | callees: components/Controls.tsx, components/panels/FloatingPanel.tsx, external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/panels/StylingPanel.tsx` | module | Repository | callers: App.tsx | callees: components/Controls.tsx, components/panels/FloatingPanel.tsx, external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `external:javascript:@playwright/test` | external | External | callers: playwright.config.ts, playwright.config.ts, tests/e2e/app.spec.ts, tests/e2e/app.spec.ts | callees: none | tests: 0 | entry: none
- `external:javascript:@tailwindcss/vite` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:@vitejs/plugin-react` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:gsap` | external | External | callers: components/IsometricGrid.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:lucide-react` | external | External | callers: components/Controls.tsx, components/Header.tsx, components/ZoomControls.tsx, components/panels/AssetTimeline.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:node:url` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:react` | external | External | callers: App.tsx, App.tsx, components/Controls.tsx, components/Controls.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:react-dom` | external | External | callers: index.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:vite` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:vitest` | external | External | callers: lib/assetLayout.test.ts, lib/assetLayout.test.ts, lib/assetUrls.test.ts, lib/assetUrls.test.ts | callees: none | tests: 15 | entry: none
- Showing 20 of 59 nodes. Query `impact --module <path>` or open the HTML hierarchy for the rest.

## Edges

- `App.tsx` -> `components/Header.tsx` | imports
- `App.tsx` -> `components/IsometricGrid.tsx` | imports
- `App.tsx` -> `components/ZoomControls.tsx` | imports
- `App.tsx` -> `components/panels/AssetTimeline.tsx` | imports
- `App.tsx` -> `components/panels/AssetsPanel.tsx` | imports
- `App.tsx` -> `components/panels/GridSettingsPanel.tsx` | imports
- `App.tsx` -> `components/panels/StylingPanel.tsx` | imports
- `App.tsx` -> `external:javascript:react` | calls
- `App.tsx` -> `external:javascript:react` | imports
- `App.tsx` -> `hooks/useHistory.ts` | calls
- `App.tsx` -> `hooks/useHistory.ts` | imports
- `App.tsx` -> `lib/assetUrls.ts` | calls
- `App.tsx` -> `lib/assetUrls.ts` | imports
- `App.tsx` -> `lib/gridDefaults.ts` | calls
- `App.tsx` -> `lib/gridDefaults.ts` | imports
- `App.tsx` -> `lib/gridParamsEqual.ts` | imports
- `App.tsx` -> `lib/keyboardShortcuts.ts` | calls
- `App.tsx` -> `lib/keyboardShortcuts.ts` | imports
- `App.tsx` -> `lib/svgExport.ts` | calls
- `App.tsx` -> `lib/svgExport.ts` | imports
- `App.tsx` -> `lib/viewZoom.ts` | calls
- `App.tsx` -> `lib/viewZoom.ts` | imports
- `App.tsx` -> `lib/workspaceFile.ts` | calls
- `App.tsx` -> `lib/workspaceFile.ts` | imports
- `App.tsx` -> `types.ts` | imports (type only)
- `components/Controls.tsx` -> `external:javascript:lucide-react` | imports
- `components/Controls.tsx` -> `external:javascript:react` | calls
- `components/Controls.tsx` -> `external:javascript:react` | imports
- `components/Controls.tsx` -> `lib/color.ts` | calls
- `components/Controls.tsx` -> `lib/color.ts` | imports
- `components/Header.tsx` -> `external:javascript:lucide-react` | imports
- `components/Header.tsx` -> `external:javascript:react` | imports
- `components/IsometricGrid.tsx` -> `external:javascript:gsap` | imports
- `components/IsometricGrid.tsx` -> `external:javascript:react` | calls
- `components/IsometricGrid.tsx` -> `external:javascript:react` | imports
- `components/IsometricGrid.tsx` -> `lib/assetLayout.ts` | calls
- `components/IsometricGrid.tsx` -> `lib/assetLayout.ts` | imports
- `components/IsometricGrid.tsx` -> `lib/gridPaths.ts` | calls
- `components/IsometricGrid.tsx` -> `lib/gridPaths.ts` | imports
- `components/IsometricGrid.tsx` -> `lib/projection.ts` | calls
- `components/IsometricGrid.tsx` -> `lib/projection.ts` | imports
- `components/IsometricGrid.tsx` -> `lib/viewZoom.ts` | calls
- `components/IsometricGrid.tsx` -> `lib/viewZoom.ts` | imports
- `components/IsometricGrid.tsx` -> `types.ts` | imports (type only)
- `components/ZoomControls.tsx` -> `external:javascript:lucide-react` | imports
- `components/ZoomControls.tsx` -> `external:javascript:react` | imports
- `components/panels/AssetTimeline.tsx` -> `external:javascript:lucide-react` | imports
- `components/panels/AssetTimeline.tsx` -> `external:javascript:react` | calls
- `components/panels/AssetTimeline.tsx` -> `external:javascript:react` | imports
- `components/panels/AssetTimeline.tsx` -> `lib/assetLayout.ts` | calls
- Showing 50 of 179 edges; JSON contains every edge and its evidence.

## Unknown

- `components/IsometricGrid.tsx:81`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:152`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:153`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:160`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:161`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:164`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:176`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:181`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:210`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:212`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:219`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:224`: object-member-call-not-resolved (gsap)

## Flows

- no source-backed call path from a recognized trigger

## Architecture changes

- Nodes: +0 / -0; edges: +0 / -0.
- Boundary changes: 0; new cycles: 0.

## Read next

- Use `status` before relying on this generation.
- Use `impact --changed` for possible impact and related test evidence.
- Use `diff --before <model> --after <model>` for architecture changes.
