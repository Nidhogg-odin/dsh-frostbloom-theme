<h1 align="center">Frostbloom for DSH</h1>

<p align="center"><a href="README.md">简体中文</a> / <strong>English</strong></p>

<p align="center">A Chinese-inspired glass theme for DeepSeek Harness: 15 Morandi palettes, three glass materials, snow that piles up and reacts to you, plus a few handy touches.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5fa8b2" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/DSH-%E2%89%A50.2.2--rc.1-5b8def" alt="DSH >= 0.2.2-rc.1" />
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-6a9f8e" alt="Zero runtime dependencies" />
</p>

<p align="center">
  <strong><a href="#install">Install</a></strong> · <a href="#features">Features</a> · <a href="#screenshots">Screenshots</a> · <a href="LICENSE">MIT License</a>
</p>

![Frostbloom dark mode: snow accumulated above the composer](assets/screenshots/frostbloom-dark.png)

## Features

| 15 palettes · light and dark | ≥ 4.5:1 | Zero runtime dependencies |
| :-- | :-- | :-- |
| Chinese-inspired low-saturation Morandi colours named after classical poems | All light and dark accent/background pairs pass WCAG AA | No extra runtime dependencies; switch from the top bar |

- **Glass and backgrounds to taste**: liquid, frosted and matte glass. Dark backgrounds support Starry sky, Code matrix or Off, with theme-coloured stars and meteors at night.
- **Interactive snow**: a snow cap slowly grows along the composer's top edge and wraps around its rounded corners. In light mode the snowfall is clearly blue; in dark mode it stays airy white. Hover to raise a gust of powder, drag to carve a trench, and type to kick up a puff of snow from the top edge. A snowflake button in the toolbar toggles the effect.
- **Reasoning-effort popover**: the compact “reasoning” chip in the composer opens a gradient slider for Off / Low / High / Max. It stays in sync with the native model menu in both directions, supports reset and keyboard input, and folds into a tiny chip when space is tight.
- **Compact Home Studio**: on blank sessions, a local dashboard shows sessions, turns, total tokens, cache hit rate, most-used model and an activity heatmap with Overview / Models / Quota tabs; narrow windows use six columns, square cells and no inner scrolling.
- **Details**: theme-coloured input effects, seasonal glass rims, reduced-motion support and starry/meteor backgrounds for dark mode.

## Screenshots

| Light · snow and blue snowfall | Dragging · pushing snow aside |
| :-- | :-- |
| ![Light mode](assets/screenshots/frostbloom-light.png) | ![Drag snow](assets/screenshots/frostbloom-drag.png) |

| Reasoning popover | Compact dashboard |
| :-- | :-- |
| ![Reasoning popover](assets/screenshots/frostbloom-reasoning.png) | ![Dashboard](assets/screenshots/frostbloom-dashboard.png) |

<sub>Screenshots come from a local DSH Web build; some use redacted fixture data.</sub>

## Install

Frostbloom is distributed through GitHub source and releases — **not via npm or the plugin marketplace**. Recommended path:

1. Get this repository (`git clone https://github.com/Nidhogg-odin/dsh-frostbloom-theme.git` or a release archive) and make sure `package.json` and `cordis.patch.yml` are present.
2. In DSH, ask the agent to install the local directory through the official plugin tooling: run `plugin_manager list_bundles`, then `install_bundle` for the local directory. Follow the returned `application` / `nextStep` to enable/restart and verify that `dsh-frostbloom-theme` v1.0.0 is loaded.
3. Open DSH: the theme switcher appears in the top bar, and “Frostbloom appearance” appears in Settings.

> Do not copy files into the profile's `node_modules` manually. Use the official plugin installation flow and restart when asked; if DSH is already open, restart or refresh as instructed by the installation result.

## Usage

- **Switch theme**: click the palette button in the top bar to pick one of the 15 palettes, Light / Dark / System, and toggle snow.
- **Adjust the material**: Settings → Frostbloom appearance covers glass mode, blur strength, seasonal frost rim, edge glow, typography, motion and power saving.
- **Play with snow**: hover along the composer's top edge for a breeze, hold and drag to sweep a trench, type to lift powder and thin the cap. Snow regrows at a natural pace after you stop.
- **Reasoning effort**: click the “reasoning Max” (or current level) chip in the composer toolbar to open the gradient slider. Changing “Reasoning level” in the native model menu also updates it, and vice versa.

## Privacy

This theme **sends no usage analytics, telemetry or background version polling**. Feedback, Star and changelog links point to this project's GitHub repository and are only contacted when you click them. Bloom's telemetry and voting entries have been removed; the recording helpers in `src/track.ts` are no-ops.

## Development

Requires Node.js 20+. The build uses esbuild to emit a single-file IIFE for the browser and an ESM entry for Node:

```bash
npm install
npm run build
```

- Source lives in `src/`; `lib/` holds the built, loadable artifacts and is what the repository ships.
- Only esbuild is installed as a dev dependency; the theme has zero runtime dependencies.
- Before committing, verify `lib/client.js` and `lib/index.js` are fresh and `node scripts/build.mjs` completes without errors.

## Licence & credits

Frostbloom is a modified fork of [Bloom for DSH](https://github.com/webkubor/dsh-bloom-theme) v0.35.3 by webkubor (MIT License). The palette concept and base framework come from upstream; Frostbloom maintains the modifications, snow physics, reasoning popover, dashboard and compact layout.

- MIT License: [LICENSE](LICENSE)
- Upstream attribution and changes: [NOTICE](NOTICE)
- Upstream repository: https://github.com/webkubor/dsh-bloom-theme

This is a community theme, not affiliated with or endorsed by DeepSeek or the Bloom author.

[Issues](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/issues) · [Releases](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/releases)
