/**
 * 插件身份与版本 —— 最底层模块，不 import 任何东西。
 *
 * PLUGIN_ID 必须与 package.json 的 name 完全一致，否则 DSH 报
 * `loaded without registering`（`npm run check` 第 1 组会校验）。
 *
 * 浏览器端拿不到 package.json（DSH 只 serve roster 里的 client.js，
 * `/plugins/<id>/package.json` 返回空），所以版本号只能内置。
 */

export const STORAGE_KEY = 'dsh-frostbloom-variant'
export const STORAGE_MOTION_KEY = 'dsh-frostbloom-motion'
export const STORAGE_FROST_KEY = 'dsh-frostbloom-frost'
export const STORAGE_EDGE_GLOW_KEY = 'dsh-frostbloom-edge-glow'
export const STORAGE_MOTION_POWER_KEY = 'dsh-frostbloom-motion-power'
export const STORAGE_TEXT_TONE_KEY = 'dsh-frostbloom-text-tone'
export const STORAGE_UPDATE_CHECK_KEY = 'dsh-frostbloom-update-check'
export const STORAGE_FONT_SCALE_KEY = 'dsh-frostbloom-font-scale'
export const STORAGE_LINE_HEIGHT_KEY = 'dsh-frostbloom-line-height'
export const STORAGE_BLUR_STRENGTH_KEY = 'dsh-frostbloom-blur-strength'

export const PLUGIN_ID = 'dsh-frostbloom-theme'

/** 当前版本 —— 与 package.json 的 version 保持一致。 */
export const PLUGIN_VERSION = '1.1.0'

/**
 * UI 上显示的版本 —— 本地预览构建带 `-preview` 后缀。
 *
 * 为什么要分开：本地用 `link:` 装的时候，版本号跟 npm 发布版一模一样（都是 0.30.7），
 * 菜单里写着「Frostbloom v0.30.7」，你分不出这是线上版还是本机正在改的预览版。
 * `BLOOM_PREVIEW=1 npm run build` 会让 bundle 注入这个标记（见 scripts/bundle.mjs）。
 *
 * ⚠️ 只用于显示。更新检查、version-sync 门禁、诊断数据必须继续用 PLUGIN_VERSION ——
 * 带后缀的版本号过不了 semver 比较，也对不上 package.json。
 */
declare const __BLOOM_PREVIEW__: string | undefined
export const PLUGIN_VERSION_LABEL =
  typeof __BLOOM_PREVIEW__ !== 'undefined' && __BLOOM_PREVIEW__
    ? `${PLUGIN_VERSION}-preview`
    : PLUGIN_VERSION
