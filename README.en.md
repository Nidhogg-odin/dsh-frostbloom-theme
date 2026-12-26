<h1 align="center">Frostbloom for DSH</h1>

<p align="center"><a href="README.md">简体中文</a> / <strong>English</strong></p>

<p align="center">A Chinese-inspired glass theme for DeepSeek Harness: 15 Morandi palettes, three glass materials, snow that accumulates and reacts to you, a reload control for the UI, and a local dashboard.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5fa8b2" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/theme-v1.1.0-5b8def" alt="Frostbloom v1.1.0" />
  <img src="https://img.shields.io/badge/DSH-%E2%89%A50.2.2--rc.1-5b8def" alt="DSH >= 0.2.2-rc.1" />
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-6a9f8e" alt="Zero runtime dependencies" />
</p>

<p align="center">
  <strong><a href="#install">Install</a></strong> · <a href="#features">Features</a> · <a href="#screenshots">Screenshots</a> · <a href="#auto-update">Auto-update</a> · <a href="#feedback-and-sponsoring">Feedback &amp; sponsoring</a> · <a href="LICENSE">MIT License</a>
</p>

![Frostbloom dark mode: snow accumulated above the composer](assets/screenshots/frostbloom-dark.png)

## Features

| 15 palettes · light and dark | ≥ 4.5:1 | Zero runtime dependencies |
| :-- | :-- | :-- |
| Chinese-inspired low-saturation Morandi colours named after classical poems | All light and dark accent/background pairs pass WCAG AA | No extra runtime dependencies; switch from the top bar |

- **Glass and backgrounds to taste**: liquid, frosted and matte glass. Dark backgrounds support Starry sky, Code matrix or Off, with theme-coloured stars and meteors at night.
- **Interactive snow**: a snow blanket grows along the composer's top edge and wraps around its rounded corners. Flakes fall toward the pile above the composer, and only flakes that actually cross the snow surface add height. Landing points are random and each flake adds only a little, so the pile differs from place to place; as it thickens, higher spots slowly relax toward lower ground while keeping gentle roof-snow ripples.
  - Hover above the snow to raise a breeze and fine powder; **hold the mouse button and sweep across the snow** to knock chunks and powder off, leaving only a thin rim where you swept — the snow then regrows from fresh flakes. A single click only makes a small dent; typing kicks up powder; sending a message knocks the layer down.
  - Only the two ends auto-slide: once an end bank is thick enough it drops as a rounded lip, while the middle never collapses on its own. In light mode the snowfall is clearly blue; in dark mode it stays airy white. A snowflake button in the toolbar toggles the effect.
- **Reasoning-effort popover**: the reasoning chip in the composer (“推理 High”, or a compact “High”) opens a gradient slider for Off / Low / High / Max. It stays in sync with the native model menu in both directions, supports reset and keyboard input, and now matches the active theme's accent colour. Narrow windows fold it into a compact or tiny chip instead of hiding it.
- **Toolbar reload button**: a new ↻ button in the composer toolbar reloads the theme front end. It also supports `F5`, `Ctrl+R`, and `Ctrl+Shift+R`, so theme updates no longer require restarting DSH.
- **Year-round activity heatmap**: the blank-session dashboard shows local sessions, turns, total tokens, cache hit rate, most-used model and a full-year heatmap (52 weeks × 7 rows, 12px cells, vertically scrollable; about 4.5 rows visible by default with a bottom fade). Overview / Models / Quota tabs are supported.
- **Auto-update**: checks this project's GitHub Releases in the background once every 24 hours (can be disabled in Settings) and shows an update banner. Copies installed from GitHub can update in place with one click.
- **Details**: theme-coloured input effects, seasonal glass rims, reduced-motion support, Light / Dark / System modes, and starry/meteor backgrounds for dark mode.

## Screenshots

| Light · snow and blue snowfall | Sweep · hold and drag to knock snow off |
| :-- | :-- |
| ![Light mode](assets/screenshots/frostbloom-light.png) | ![Sweep snow](assets/screenshots/frostbloom-sweep.png) |

| Reasoning effort · theme accent colour | Year-round activity heatmap |
| :-- | :-- |
| ![Reasoning effort](assets/screenshots/frostbloom-reasoning.png) | ![Dashboard](assets/screenshots/frostbloom-dashboard.png) |

| Hover breeze | Drag · carve a gap in the snow |
| :-- | :-- |
| ![Hover breeze](assets/screenshots/frostbloom-wind.png) | ![Drag snow](assets/screenshots/frostbloom-drag.png) |

<sub>Screenshots come from local DSH Web builds and a feature preview page (redacted data); the sweep and auto-update images are from candidate/real-page verification.</sub>

## Install

Frostbloom is distributed through **GitHub source and releases**, not via npm or a plugin marketplace. Requirements: DSH ≥ 0.2.2-rc.1; this version was verified on DSH 0.3.0-rc.5.

### Option A — install from GitHub (enables in-app one-click updates)

1. Open DSH's plugin manager and install this project from GitHub (for example `github:Nidhogg-odin/dsh-frostbloom-theme#<full 40-character commit SHA for the release tag>`). You can also download the repository or release archive and use the local-directory option below.
2. Enable it and restart as instructed by the installation result (`application` / `nextStep`). Verify that `dsh-frostbloom-theme` v1.1.0 is loaded.
3. The theme switcher appears in the top bar and “Frostbloom appearance” in Settings. When a new release is announced, use **Update now** in the bottom-right banner, then refresh (or restart DSH if the result asks you to).

### Option B — install from a local directory (simplest; no in-app updates)

1. Get this repository (`git clone https://github.com/Nidhogg-odin/dsh-frostbloom-theme.git` or a release archive) and make sure `package.json` and `cordis.patch.yml` are present.
2. In DSH, ask the agent to install the local directory through the official plugin tooling: run `plugin_manager list_bundles`, then `install_bundle` for the local directory. Follow the returned `application` / `nextStep` to enable/restart, and verify that `dsh-frostbloom-theme` v1.1.0 is loaded.
3. A local-directory or link-installed copy is maintained by you: update with `git pull`, rebuild (or download a new release), then reinstall/reload through the plugin manager and restart/refresh as instructed. **Update now** only works for bundles installed from GitHub; for local installs the host reports a failure — switch to the GitHub install method to use it.

> Do not copy files into the profile's `node_modules` to “overwrite-upgrade”. Use the official plugin management flow; if DSH is already open, restart or refresh as instructed by the installation result.

## Auto-update

- About 4 seconds after startup the theme checks GitHub's `releases/latest` (formal releases only, never prereleases). The result and a 24-hour timestamp are kept locally; **a browser checks at most once every 24 hours**. The latest formal release tag is resolved to the full commit SHA used for the in-app update; if the commit cannot be resolved, no banner or install is attempted.
- When a new version exists, a banner appears in the bottom-right:
  - **Update now** calls DSH's own `pluginManager.updateBundle` with that release's GitHub commit SHA. After success, a **Refresh page** button appears. The theme must be installed from GitHub for this to work;
  - **Later / close** suppresses the banner for this version. **Changelog** opens the GitHub Release page.
- To turn checks off: Settings → Frostbloom appearance → About Frostbloom → **Check for updates on startup**. With it off, no theme version-check request is made; turning it back on takes effect at the next startup.
- Network failures, GitHub rate limits and timeouts are silent and never affect the theme. In-app updates rely on host `pluginManager.updateBundle` and a Git installation; older hosts or local installs show an explicit failure message.
- Version comparison follows SemVer and ignores a leading `v`. When releasing, update `package.json`, `src/meta.ts` and `CHANGELOG.md` together so the in-app update and the “What's new” section stay in sync.

## Usage

- **Switch theme**: click the palette button in the top bar to choose one of 15 palettes, Light / Dark / System, and toggle snow.
- **Adjust the look**: Settings → Frostbloom appearance covers glass mode, blur strength, seasonal frost rim, edge glow, typography, motion and power saving; About Frostbloom holds the update-check toggle, sponsor and feedback links.
- **Reload the UI**: click the ↻ button in the composer toolbar, or press `F5` / `Ctrl+R` / `Ctrl+Shift+R`. Use this for front-end theme updates; if the update prompt asks for a DSH restart, follow it.
- **Play with snow**: hover along the composer's top edge for a breeze; hold and sweep across the snow to knock it down to a thin rim; a single click makes a small dent; typing lifts powder and thins the surface; snow regrows from fresh flakes after you stop. The end lips slide only when thick enough; the middle accumulates and levels naturally.
- **Reasoning effort**: click the reasoning chip in the composer toolbar to open the popover and drag between Off / Low / High / Max; changing “Reasoning level” in the native model menu also syncs both ways. The reset button at the top-right of the popover restores the default level.
- **Dashboard**: shown below the composer on blank sessions; use All / 30 days / 7 days to change the range, the project dropdown to filter, and scroll the full-year heatmap vertically.

## Privacy and network

This theme **sends no usage analytics, telemetry or account data**. Feedback, Star and changelog links point to this project's GitHub repository, while the sponsor link points to the author's Afdian page; they open only when you click them. Bloom's telemetry and voting entries have been removed; the recording helpers in `src/track.ts` are no-ops.

With **Check for updates on startup** enabled, the client reads `https://raw.githubusercontent.com/Nidhogg-odin/dsh-frostbloom-theme/main/release.json` once after startup (GitHub's raw host, CORS-enabled and not rate-limited); the manifest only contains a version, a commit SHA and a release page URL. If the manifest is unavailable, it falls back to `https://api.github.com/.../releases/latest` so updates still work on restricted networks. These requests only locate and compare versions, run at most once per 24 hours, and can be disabled in Settings; no third-party analytics service is involved. DSH's own “Check for updates” button belongs to the host, not this theme.

## Feedback and sponsoring

- **Feedback / ideas**: open an [Issue](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/issues) on GitHub. The theme's bottom-bar Feedback link pre-fills basic diagnostics (DSH version, theme version, window size, enabled modules, etc. — no conversation content) to help triage; you can also describe reproduction steps and attach a screenshot.
- **How to see other people's feedback**: all feedback lives in GitHub Issues. Open the repository's Issues page; if you Watch the repository, new issues and comments arrive in your GitHub notifications. There is no separate feedback server or email setup. You can label items (bug / enhancement / question) as they come in.
- **Sponsoring**: you can support the project through [Afdian](https://ifdian.net/a/frostbloom), either as a one-off amount or monthly. Both the menu footer and About Frostbloom link to it; the tiers are a custom amount, ¥5/month “檐下听雪” and ¥20/month “灯火可亲”. Sponsoring is entirely optional.
- **Security**: if you find a vulnerability, describe the impact in an Issue without publishing sensitive exploit details, or contact the maintainer privately on GitHub.

## Development

Requires Node.js 20+. The build uses esbuild to emit a single-file IIFE for the browser and an ESM entry for Node:

```bash
npm install
npm run build
```

- Source lives in `src/`; `lib/` holds the built, loadable artifacts and is what the repository ships.
- `scripts/build.mjs` reads the section of `CHANGELOG.md` matching the `package.json` version and injects up to eight entries into the menu's “What's new”.
- Only esbuild is installed as a dev dependency; the theme has zero runtime dependencies.
- Before committing, make sure `lib/client.js` and `lib/index.js` are fresh, `node scripts/build.mjs` completes without errors, and the theme loads in a real DSH page (reasoning chip, heatmap, snow and update classes verified).
- Main folders: `src/extras/` (snow, toolbar, dashboard), `src/css/` (styles), `src/client.ts` (update banner and host bindings), `src/version.ts` (version and GitHub Release lookup), `src/detail.ts` (settings) and `src/switcher.ts` (appearance menu and footer).

## Changelog

### 1.1.2 (2026-12-27)

- **Fixed**: update checks now prefer the static `release.json` manifest with the GitHub API as a fallback, fixing missing update notices when an unauthenticated API request returns 403 on restricted networks.

### 1.1.1 (2026-12-27)

- **Changed**: the sponsor entry now points to Afdian (custom amount, ¥5/month “檐下听雪”, ¥20/month “灯火可亲”); the menu footer, About page and README links were updated.

### 1.1.0 (2026-12-27)

- **New**: GitHub Releases auto-update check and in-app one-click update (refresh to apply); toolbar ↻ reload button and `F5` / `Ctrl+R` / `Ctrl+Shift+R`; press-and-sweep snow interaction (chunks slide off, then snow regrows); sponsor link; year-round scrollable heatmap.
- **Fixed**: the reasoning chip being hidden at 1366 / 1280px widths; reasoning controls, title and slider now use the current theme accent; reload and reasoning chips squeezing other toolbar buttons.
- **Changed**: thinner, rounder snow with lower roof-snow ripples that level out as the layer thickens; snow is driven by visible flake landings, concentrated above the pile, with different local accumulation rhythms; Chinese / English READMEs rewritten.

Full history: [CHANGELOG.md](CHANGELOG.md) and [GitHub Releases](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/releases).

## Licence & credits

Frostbloom is a modified fork of [Bloom for DSH](https://github.com/webkubor/dsh-bloom-theme) v0.35.3 by webkubor (MIT License). The palette concept and base framework come from upstream; Frostbloom maintains the modifications, snow physics, reasoning popover, dashboard and compact layout.

- MIT License: [LICENSE](LICENSE)
- Upstream attribution and changes: [NOTICE](NOTICE)
- Upstream repository: https://github.com/webkubor/dsh-bloom-theme

This is a community theme, not affiliated with or endorsed by DeepSeek or the Bloom author.

[Issues](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/issues) · [Releases](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/releases) · [Sponsor](https://ifdian.net/a/frostbloom)
