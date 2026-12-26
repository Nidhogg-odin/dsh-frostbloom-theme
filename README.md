<h1 align="center">霜华 · Frostbloom for DSH</h1>

<p align="center"><strong>简体中文</strong> / <a href="README.en.md">English</a></p>

<p align="center">给 DeepSeek Harness 的一套中国风玻璃主题：15 套莫兰迪配色、三种玻璃质感、会积雪也会被扫开的雪、能随手重载界面的工具，以及本地数据台。</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5fa8b2" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/theme-v1.1.0-5b8def" alt="Frostbloom v1.1.0" />
  <img src="https://img.shields.io/badge/DSH-%E2%89%A50.2.2--rc.1-5b8def" alt="DSH >= 0.2.2-rc.1" />
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-6a9f8e" alt="Zero runtime dependencies" />
</p>

<p align="center">
  <strong><a href="#安装">安装</a></strong> · <a href="#功能">功能</a> · <a href="#截图">截图</a> · <a href="#自动更新">自动更新</a> · <a href="#反馈与打赏">反馈与打赏</a> · <a href="LICENSE">MIT License</a>
</p>

![霜华深色模式：输入框上方的积雪与飘雪](assets/screenshots/frostbloom-dark.png)

## 功能

| 15 套配色 · 明暗双模式 | ≥ 4.5:1 | 0 个运行时依赖 |
| :-- | :-- | :-- |
| 朱砂、青莲、黛蓝、雾青……诗词命名的低饱和莫兰迪配色 | 15 套主题的明暗主色/底色组合均达到 WCAG AA 对比度 | 不引入额外的运行时依赖，顶栏一键切换 |

- **玻璃与背景自由搭配**：流动性、磨砂、毛玻璃三种材质；深色背景支持星空、代码矩阵或关闭，夜间的星辉与流星会跟随主题色。
- **会互动的积雪**：输入框上沿积着一整条贴合圆角的雪毯，雪片从雪堆上方落下，真正落到雪面的雪片才会让积雪一点点加高。落雪位置是随机的，每片雪只加很小一层，所以各处厚薄略有不同；随着雪层变厚，突出处会向低处慢慢摊平，表面保留细微的屋顶积雪式起伏。
  - 悬停在雪面上会带起微风与细雪；**按住鼠标横向扫过雪面**，积雪会以团块和细雪落下，扫过的地方只剩薄雪边，松手后重新由落雪慢慢积起；轻点只压出一个小雪坑；打字会扬起雪粉；发送消息时雪面会被带落。
  - 只有左右两端积得足够厚时会自动整块下滑，形成圆润的雪唇；中间不会无故塌落。浅色模式飘雪是清楚的蓝色，深色模式保持清透的白。工具栏上的雪花按钮可随时开关。
- **推理等级弹窗**：输入框工具栏里的推理胶囊（「推理 High」或紧凑的「High」）会打开一个渐变滑条，在 Off / Low / High / Max 间调整模型思考强度；与原生模型菜单双向同步，支持重置与键盘操作。弹窗、标题与滑条配色跟随当前主题主色。窗口变窄时自动收成小胶囊或迷你胶囊，不会再被挤没。
- **工具栏重载按钮**：输入框工具栏里新增一个 ↻ 圆钮；点击即可重新加载主题前端。也支持 `F5`、`Ctrl+R` 或 `Ctrl+Shift+R`，主题更新后不必重启整个 DSH。
- **全年活动热力图**：空白会话页的数据台展示本机会话数、对话轮次、Token 总量、缓存命中率、最常用模型与完整年度热力图（52 周 × 7 行，每格 12px，可上下滚动；默认只露出约 4.5 行并带底部渐隐）。支持概览 / 模型 / 模型配额切换。
- **自动更新**：启动后在后台检查本项目 GitHub Releases（每 24 小时最多一次，可在设置中关闭），发现新版会在右下角提示；从 GitHub 方式安装的主题可直接点「立即更新」在应用内升级。
- **细节**：主题色输入动效、按季节与昼夜变化的玻璃边缘、减少动态效果偏好、浅色/深色/跟随系统，以及夜间的星空/流星背景。

## 截图

| 浅色 · 积雪与蓝色飘雪 | 扫雪 · 按住横扫后雪成团落下 |
| :-- | :-- |
| ![浅色模式](assets/screenshots/frostbloom-light.png) | ![扫雪](assets/screenshots/frostbloom-sweep.png) |

| 推理等级 · 跟随主题色 | 全年活动热力图 |
| :-- | :-- |
| ![推理等级](assets/screenshots/frostbloom-reasoning.png) | ![数据台](assets/screenshots/frostbloom-dashboard.png) |

| 悬停起风 | 拖雪 · 扫出一条雪沟 |
| :-- | :-- |
| ![悬停起风](assets/screenshots/frostbloom-wind.png) | ![拖雪](assets/screenshots/frostbloom-drag.png) |

<sub>截图来自本机 DSH Web 构建与功能预览页（脱敏数据）；自动更新、扫雪为候选版本的实机/页面截图。</sub>

## 安装

霜华通过 **GitHub 源码 / Release** 分发，**不在 npm 或插件市场**。需要 DSH ≥ 0.2.2-rc.1；本项目在 DSH 0.3.0-rc.5 上完成验收。

### 方式 A：从 GitHub 安装（支持应用内一键更新）

1. 在 DSH 中打开插件管理，使用 GitHub 来源安装本项目（例如 `github:Nidhogg-odin/dsh-frostbloom-theme#<发布标签对应的完整 40 位提交 SHA>`；也可以先把仓库或 Release 压缩包下载到本地，再按下述本地目录方式安装）。
2. 按安装结果返回的 `application` / `nextStep` 启用并重启。确认加载的是 `dsh-frostbloom-theme` v1.1.0。
3. 顶栏出现主题切换按钮，设置里出现「霜华 外观」。以后发新版时，右下角的更新提示可以点「立即更新」；更新完成后刷新页面（或按提示重启 DSH）。

### 方式 B：从本地目录安装（最简单，但不支持应用内一键更新）

1. 下载本仓库（`git clone https://github.com/Nidhogg-odin/dsh-frostbloom-theme.git` 或 Release 压缩包），确认目录里有 `package.json` 与 `cordis.patch.yml`。
2. 在 DSH 里让 Agent 使用官方插件工具安装本地目录：先 `plugin_manager list_bundles`，再对本地目录执行 `install_bundle`。按返回的 `application` / `nextStep` 完成启用与重启，并确认加载的是 `dsh-frostbloom-theme` v1.1.0。
3. 本地目录 / 链接安装的副本由你手动维护：更新时 `git pull`、重新构建（或下载新 Release），然后在插件管理里重新加载/重装，并按提示重启或刷新。应用内「立即更新」只适用于从 GitHub 安装的 bundle；本地安装时宿主通常会返回失败原因，按提示改为 GitHub 安装即可。

> 不需要、也不建议手动复制文件到 profile 的 `node_modules` 来“覆盖升级”。请通过官方插件管理流程安装；如果 DSH 已打开，按安装结果提示重启或刷新后生效。

## 自动更新

- 主题启动约 4 秒后检查 GitHub 的 `releases/latest`（只读取正式版，不读取预发布版）。检查结果和 24 小时时间戳只保存在本地，**同一浏览器 24 小时内最多检查一次**。读取的是最新正式版的 tag，并解析为该 tag 对应的完整 commit SHA，用于应用内更新；解析失败时不会提示或安装，避免装错。
- 发现新版本后，右下角会显示更新提示：
  - **立即更新**：调用 DSH 宿主自带的 `pluginManager.updateBundle`，以该版本的 GitHub 提交 SHA 安装新版；成功后会给出「刷新页面」按钮。需要当前主题是从 GitHub 安装的版本；
  - **稍后 / 关闭**：当前版本不再为这个新版本弹提示；打开「更新日志」可直接去 GitHub Release 页。
- 关闭检查：设置 → 霜华 外观 → 关于 霜华 → **启动时检查更新**。关掉后不会发起主题版本检查请求；手动打开开关将在下次启动时生效。
- 网络不可用、GitHub 限流或超时都静默失败，不会影响主题使用。自动更新依赖宿主 `pluginManager.updateBundle` 及 Git 安装方式；旧宿主或本地安装会在提示里给出明确的失败信息。
- 版本号规则遵循 SemVer，`v` 前缀会被忽略。发版时请同步更新 `package.json`、`src/meta.ts` 与 `CHANGELOG.md`，让应用内更新与菜单里的「本版更新」显示一致。

## 使用

- **切换主题**：点顶栏的调色盘按钮，选择 15 套配色、浅色/深色/跟随系统，以及雪花开关。
- **调整质感**：设置 → 霜华 外观，可调玻璃材质、模糊强度、季节霜凝边框、边缘光晕、排版权重、动效与省电策略；「关于 霜华」处有关闭更新检查、打赏与反馈入口。
- **重载界面**：点输入框工具栏的 ↻ 圆钮，或按 `F5` / `Ctrl+R` / `Ctrl+Shift+R`。仅主题前端更新时用这个就够了；若更新提示要求重启 DSH，请按提示重启。
- **玩雪**：悬停输入框上沿会起风；按住鼠标横向扫过雪面会把雪扫落，只剩薄边；单击会压出一个小雪坑；打字会扬起雪粉并让雪面变薄；松手后积雪会从落雪慢慢长回来。两端雪唇会在积厚时自动下滑，中心区域只做自然的积累和平整。
- **推理等级**：点输入框工具栏里的推理胶囊打开弹窗，拖动滑条在 Off / Low / High / Max 间调整；也可在原生模型菜单里改，两边会同步。点弹窗右上角的重置圆钮可恢复默认档位。
- **数据台**：空白会话页下方展示；「全部 / 30 天 / 7 天」切换统计范围，项目下拉筛选；全年热力图可上下滚动。

## 隐私与网络

本主题**不发送任何使用统计、埋点或账号数据**。界面里的反馈、Star、更新日志指向本项目 GitHub 仓库，打赏链接指向作者的爱发电主页；只有你主动点击时才会打开外部页面。上游 Bloom 的统计与投票入口已移除，`src/track.ts` 的记录函数为空操作。

在「启动时检查更新」开启时，客户端会在启动后读取一次 `https://raw.githubusercontent.com/Nidhogg-odin/dsh-frostbloom-theme/main/release.json`（GitHub 原文件服务，带 CORS 且不限流）；该清单只有版本号、commit SHA 与发布页地址。清单不可用时才回退到 `https://api.github.com/.../releases/latest`，以免受限网络下拿不到更新。上述请求只用于版本比较和安装定位，最多每 24 小时一次，可在设置中关闭；不经由任何第三方统计服务。DSH 自己「检查更新」的按钮属于宿主功能，与本主题无关。

## 反馈与打赏

- **提交反馈 / 建议**：在 GitHub 仓库的 [Issues](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/issues) 新建 Issue。主题菜单底栏的「反馈」链接会自动附上基础诊断（DSH 版本、主题版本、窗口尺寸、启用模块等，不含对话内容），方便定位问题；也可以直接写清楚复现步骤并附截图。
- **怎么查看别人提交的反馈**：反馈统一存在 GitHub Issues 中。你只需要打开仓库的 Issues 页面查看；点 Watch / 订阅通知后，新 Issue 和评论会出现在 GitHub 通知里。没有额外的反馈服务器，也不需要配置邮箱。你也可以用标签（bug / enhancement / question）管理。Issue 模板、截图与日志会随反馈一起保留在 GitHub 上。
- **打赏**：可以通过 [爱发电](https://ifdian.net/a/frostbloom) 一次性或按月支持。菜单底栏与「关于 霜华」里都提供打赏入口；方案有自选金额，以及 ¥5/月「檐下听雪」、¥20/月「灯火可亲」。打赏完全自愿，不影响功能。
- **安全隐患**：如果是安全问题，建议在 Issue 中只描述影响、不公开敏感利用细节，或通过 GitHub 私信仓库维护者。

## 开发

需要 Node.js 20+。本仓库用 esbuild 直接产出浏览器端单文件 IIFE 与 Node 端 ESM 文件：

```bash
npm install
npm run build
```

- 源码在 `src/`；`lib/` 是可直接加载的构建产物，也是仓库发布的内容。
- 构建脚本 `scripts/build.mjs` 会把当前 `CHANGELOG.md` 里与 `package.json` 版本匹配的条目取最多 8 条，注入菜单「本版更新」。
- 只安装了 esbuild 作为开发依赖；主题本身在运行时零依赖。
- 提交前至少确认 `lib/client.js` 与 `lib/index.js` 已更新、`node scripts/build.mjs` 无报错，并在真实 DSH 页面中验证主题加载、推理胶囊、热力图与雪效。
- 主要目录：`src/extras/`（雪效、工具栏、数据台）、`src/css/`（样式）、`src/client.ts`（更新提示与宿主绑定）、`src/version.ts`（版本与 GitHub Release 查询）、`src/detail.ts`（设置页）、`src/switcher.ts`（外观菜单与底栏）。

## 更新日志

### 1.1.2（2026-12-27）

- **修复**：自动更新检查优先读取 `release.json` 静态清单，GitHub API 只作兜底，修复受限网络下 403 导致检测不到新版本的问题。

### 1.1.1（2026-12-27）

- **改动**：打赏入口切换为爱发电（自选金额、¥5/月「檐下听雪」、¥20/月「灯火可亲」），菜单底栏、关于页与 README 的打赏链接一并更新。

### 1.1.0（2026-12-27）

- **新增**：GitHub Releases 自动更新检查 + 应用内一键更新（刷新页面生效）；工具栏 ↻ 重载按钮与 `F5` / `Ctrl+R` / `Ctrl+Shift+R`；按住扫雪互动（雪团滑落、再慢慢积回）；打赏入口；52 周全年可滚动热力图。
- **修复**：窄窗口（1366 / 1280px）推理胶囊被隐藏；推理控件、标题与滑条改为跟随当前主题主色；重载与推理胶囊会挤压工具栏的问题。
- **改动**：输入框积雪更薄、更圆润，中段起伏降低并随厚度增加逐渐摊平；雪量由落雪驱动，各处落雪节奏不同、落雪集中在雪堆上方；重写中文 / 英文 README。

完整记录见 [CHANGELOG.md](CHANGELOG.md) 与 [GitHub Releases](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/releases)。

## 许可与致谢

霜华基于 [Bloom for DSH](https://github.com/webkubor/dsh-bloom-theme) v0.35.3（作者 webkubor，MIT License）修改而来；配色灵感与基础框架来自上游。本仓库的修改、雪效、推理弹窗、数据台与紧凑布局由霜华维护。

- MIT License：见 [LICENSE](LICENSE)
- 上游署名与改动说明：见 [NOTICE](NOTICE)
- 上游仓库：https://github.com/webkubor/dsh-bloom-theme

本项目是社区主题，与 DeepSeek 官方及 Bloom 作者均无隶属或背书关系。

[问题反馈](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/issues) · [更新记录](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/releases) · [打赏](https://ifdian.net/a/frostbloom)
