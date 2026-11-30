# Rustogram

An Instagram-style photo-sharing desktop app. Windows-first, with macOS and Linux builds from the same code.

- **Shell:** [Tauri v2](https://tauri.app) (Rust) with the system WebView (WebView2 on Windows)
- **UI:** React 19 + TypeScript + Vite, plain CSS Modules on top of design tokens (no CSS framework)
- **Design:** Figma file *Rustogram — Desktop App* (tokens, 38 icons, 25+ components, 20+ screens and responsive tests). CSS variable names (`--rg-*`) match the Figma variable code syntax.

## Getting started

Requirements: Node 20+, Rust (stable, MSVC toolchain on Windows), and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) (on Windows: Visual Studio C++ Build Tools and WebView2, which ships with Windows 11).

```bash
npm install
npm run tauri dev      # desktop app with hot reload
npm run dev            # just the web UI at http://localhost:1420 (design QA in a browser)
npm run build          # type-check + production web build
npm run tauri build    # installers (MSI / NSIS on Windows)
npm run typecheck
npm run test:e2e       # layout + interaction tests (drives the installed Microsoft Edge)
```

### Tests and CI

`npm run test:e2e` runs 32 layout and interaction tests in a real Chromium browser (Microsoft Edge by default). Override with `E2E_BROWSER_CHANNEL` (e.g. `chrome`), `E2E_BROWSER_PATH` or `E2E_PORT`.

GitHub Actions (`.github/workflows/`):

- **CI** (`ci.yml`): type-check, web build and `cargo fmt --check` on Linux; the e2e suite on Windows.
- **Build desktop app** (`build.yml`): installers for Windows (NSIS + MSI), macOS (universal DMG) and Linux (deb + AppImage), uploaded as workflow artifacts. The binaries are unsigned.

## Project layout

```
src/
  styles/tokens.css      design tokens (Light + Dark), text/paint/effect styles as CSS variables
  components/            Avatar, Button, IconButton, Sidebar, TitleBar, PostCard, GridTile, ... (one .tsx + .module.css each)
  screens/               Feed, Profile, Explore, Reels, Messages, Settings
    panels/              Search + Notifications flyouts
    overlays/            Create Post, Post Detail, Story viewer
  state/store.tsx        app state (reducer + context)
  data/                  types and mock data (no backend yet)
src-tauri/               Rust shell: tauri.conf.json, tauri.windows.conf.json (custom title bar), capabilities/
e2e/                     Playwright (Edge) tests
```

## Responsive behaviour (window 900x640 minimum)

| Window width | Sidebar | Right rail |
|---|---|---|
| >= 1280 | expanded (244px) | shown |
| < 1280 | icons only (72px) | shown while there is room (>= 880px free) |
| ~ < 950 | icons only | hidden |

Profile and Explore use a fluid 3-column grid, Messages narrows its list to 320px, modals shrink to `viewport - 96px`, and the Search / Notifications flyouts overlay the page below 1000px.

## Windows title bar

On Windows the window is created without native decorations (`src-tauri/tauri.windows.conf.json`) and the app draws its own 32px title bar (`components/TitleBar.tsx`) with drag and window controls. macOS and Linux keep their native window chrome.

## QA URL parameters

Handy for screenshots and design review (work in a browser tab and in `tauri dev`):

`?route=feed|explore|reels|messages|profile|settings` `&panel=search|notifications` `&overlay=create|post|story` `&state=loading|offline|empty` `&theme=light|dark` `&titlebar=1`

## Status

Frontend runs on mock data; there is no backend or authentication yet. See `notes-and-progress.md` (local, git-ignored) for the working log.
