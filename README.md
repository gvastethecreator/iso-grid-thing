<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/grid.svg?title=Iso+Grid+Thing&subtitle=Build+isometric+grids,+arrange+local+media,+and+export+portable+workspaces&logo=react&theme=violet&align=center&mode=dark" />
    <img alt="Iso Grid Thing" src="https://shieldcn.dev/header/grid.svg?title=Iso+Grid+Thing&subtitle=Build+isometric+grids,+arrange+local+media,+and+export+portable+workspaces&logo=react&theme=violet&align=center&mode=light" />
  </picture>
</p>

<p align="center">
  <a href="https://github.com/gvastethecreator/iso-grid-thing/actions/workflows/ci.yml"><img alt="CI status" src="https://shieldcn.dev/github/ci/gvastethecreator/iso-grid-thing.svg?workflow=CI&branch=main&variant=secondary&size=xs" /></a>
  <a href="https://github.com/gvastethecreator/iso-grid-thing/stargazers"><img alt="GitHub stars" src="https://shieldcn.dev/github/stars/gvastethecreator/iso-grid-thing.svg?variant=secondary&size=xs" /></a>
  <a href="https://github.com/gvastethecreator/iso-grid-thing/commits/main"><img alt="Last commit" src="https://shieldcn.dev/github/last-commit/gvastethecreator/iso-grid-thing.svg?variant=secondary&size=xs" /></a>
  <a href="https://gvastethecreator.github.io/iso-grid-thing/"><img alt="Live app" src="https://shieldcn.dev/badge/demo-live-7c3aed.svg?logo=githubpages&variant=branded&size=xs" /></a>
</p>

<p align="center">
  A client-only React workspace for isometric and frontal grids, local media layouts, and portable exports.
  <br />
  <a href="https://gvastethecreator.github.io/iso-grid-thing/"><strong>Open the live app</strong></a>
</p>

## Product tour

| Isometric workspace                                                                                                                                    | Media layout and controls                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/assets/screenshots/overview.png" alt="Iso Grid Thing isometric workspace with media on the grid, styling controls, and undo history" /> | <img src="docs/assets/screenshots/media-layout.png" alt="Iso Grid Thing with two selected items, a filled block of cells, and bulk asset controls" /> |
| **Same grid in 2D**                                                                                                                                    | **Mobile settings**                                                                                                                                   |
| <img src="docs/assets/screenshots/frontal-grid.png" alt="Iso Grid Thing showing the same grid and selection in the 2D projection" />                   | <img src="docs/assets/screenshots/mobile-settings.png" alt="Iso Grid Thing settings panel on a mobile viewport" />                                    |

## What it does

- Shows one grid in a shared viewer that animates between isometric and frontal 2D. Content, selection, and edits are the same in both projections.
- Builds grids with editable dimensions, quick size presets, projection, rotation, padding, colors, opacity, and line styles.
- Places local images and videos by dropping them on a cell, then edits them with drag, scale, fit, rotation, radius, timeline selection, and automatic layout. Moves snap to whole cells.
- Selects several items at once, edits them together, and fills a block of cells with copies of one item.
- Supports pan, zoom, undo, redo, a clickable undo history, keyboard shortcuts, and responsive side panels.
- Exports PNG images and portable JSON workspaces with embedded media.
- Keeps imported media inside the browser session. The app has no backend service.

## Quick start

Install Node.js 24 or newer and pnpm 12.0.0 or newer.

```sh
pnpm install
pnpm run dev
```

Open `http://127.0.0.1:40333`.

## Commands

```sh
pnpm run dev           # local development
pnpm run format:check  # format check
pnpm run lint          # lint
pnpm run typecheck     # TypeScript
pnpm run test          # Vitest 5 unit tests
pnpm run check         # format, lint, types, and unit tests
pnpm run build         # production build
pnpm run test:e2e      # Playwright Chromium tests
pnpm run ci            # full check, production build, and Chromium tests
pnpm run deps:outdated # available dependency updates
pnpm run deps:audit    # dependency security audit
```

VS Code exposes the same common commands in `.vscode/tasks.json`, including `lint:fix` and format write.

## Keyboard

- Undo: `Ctrl+Z` / `Cmd+Z`
- Redo: `Ctrl+Shift+Z` / `Cmd+Shift+Z` or `Ctrl+Y` / `Cmd+Y`
- Delete the selection: `Delete` or `Backspace`
- Select all items: `Ctrl+A` / `Cmd+A`
- Add an item to the selection: `Shift`-click or `Ctrl`-click
- Select a block of cells: `Shift`-drag on the canvas, then drop a file inside it or use **Fill selection**
- Nudge the selection one cell: arrow keys (`Shift` for five cells)
- Switch isometric and 2D: `V`
- Zoom: `+` / `-` / `0`, or the mouse wheel
- Close a side panel and clear the selection: `Escape`

## Documentation

- [Setup](docs/setup.md): local install, checks, production preview, and GitHub Pages.

## Status

- pnpm is the only supported package manager.
- Unit tests run on Vitest 5 with `pnpm run test`.
- The application does not require Bun, environment variables, or a backend.
- GitHub Pages deploys the production build from the `main` branch.
- No open-source license has been selected. All rights remain reserved.

## Support

<p align="center">
  <a href="https://github.com/sponsors/gvastethecreator"><img src="https://shieldcn.dev/badge/%E2%9D%A4-sponsor+this+project-red.svg?animate=pulse" alt="Sponsor this project" /></a>
</p>

Support continued development through [GitHub Sponsors](https://github.com/sponsors/gvastethecreator) or [Ko-fi](https://ko-fi.com/gvaste).
