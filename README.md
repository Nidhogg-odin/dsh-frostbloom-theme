<h1 align="center">霜华 · Frostbloom for DSH</h1>

<p align="center"><strong>简体中文</strong> / <a href="README.en.md">English</a></p>

<p align="center">给 DeepSeek Harness 的一套中国风玻璃主题：15 套莫兰迪配色、三种玻璃质感、会积雪也会被推开的雪，以及顺手的小工具。</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5fa8b2" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/DSH-%E2%89%A50.2.2--rc.1-5b8def" alt="DSH >= 0.2.2-rc.1" />
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-6a9f8e" alt="Zero runtime dependencies" />
</p>

<p align="center">
  <strong><a href="#安装">安装</a></strong> · <a href="#功能">功能</a> · <a href="#截图">截图</a> · <a href="LICENSE">MIT License</a>
</p>

![霜华深色模式：输入框上方的积雪与飘雪](assets/screenshots/frostbloom-dark.png)

## 功能

| 15 套配色 · 明暗双模式 | ≥ 4.5:1 | 0 个运行时依赖 |
| :-- | :-- | :-- |
| 朱砂、青莲、黛蓝、雾青……诗词命名的低饱和莫兰迪配色 | 15 套主题的明暗主色/底色组合均达到 WCAG AA 对比度 | 不引入额外的运行时依赖，顶栏一键切换 |

- **玻璃与背景自由搭配**：流动性、磨砂、毛玻璃三种材质；深色背景支持星空、代码矩阵或关闭，夜间的星辉与流星会跟随主题色。
- **会互动的积雪**：输入框顶缘会慢慢积起一道雪帽，边缘贴合圆角；浅色模式下飘雪是清楚的蓝色，深色模式保持清透的白。鼠标划过会带起风与细雪，按住拖动能把雪推开，打字会从输入框上沿扬起一团雪粉。工具栏的雪花按钮可随时开关。
- **推理强度弹窗**：输入框工具栏里的「推理」小胶囊会打开一个渐变滑条，可在 Off / Low / High / Max 之间调整模型思考强度；与原生模型菜单双向同步，支持重置与键盘操作，窗口变窄时还能自动折成小标签。
- **紧凑数据台**：空白会话页展示本机会话数、对话轮次、Token 总量、缓存命中率、最常用模型与活跃热力图，支持概览 / 模型 / 模型配额切换；小窗口下六列排列、正方形热图，无需滚动。
- **细节**：主题色输入动效、按季节与昼夜变化的玻璃边缘、减少动态效果偏好支持，以及夜间的星空/流星背景。

## 截图

| 浅色 · 积雪与蓝色飘雪 | 拖雪 · 鼠标推开雪面 |
| :-- | :-- |
| ![浅色模式](assets/screenshots/frostbloom-light.png) | ![拖雪](assets/screenshots/frostbloom-drag.png) |

| 推理强度弹窗 | 紧凑数据台 |
| :-- | :-- |
| ![推理强度弹窗](assets/screenshots/frostbloom-reasoning.png) | ![数据台](assets/screenshots/frostbloom-dashboard.png) |

<sub>截图来自本地 DSH Web 构建，部分为功能夹具（脱敏数据）。</sub>

## 安装

霜华通过 GitHub 源码 / Release 分发，**不在 npm 或插件市场**。推荐路径：

1. 下载本仓库（`git clone https://github.com/Nidhogg-odin/dsh-frostbloom-theme.git` 或 Release 压缩包），确认目录里有 `package.json` 与 `cordis.patch.yml`。
2. 在 DSH 里让 Agent 使用官方插件工具安装本地目录：先 `plugin_manager list_bundles`，再对本地目录执行 `install_bundle`。按返回的 `application` / `nextStep` 完成启用与重启，并确认加载的是 `dsh-frostbloom-theme` v1.0.0。
3. 打开 DSH，顶栏会出现主题切换按钮；设置页会出现「霜华 外观」。

> 不需要、也不建议手动复制文件到 profile 的 `node_modules`。请通过官方插件管理流程安装并重启；如果 DSH 已打开，按安装结果提示重启或刷新后生效。

## 使用

- **切换主题**：点顶栏的调色盘按钮，选择 15 套配色、浅色/深色/跟随系统，以及雪花开关。
- **调整质感**：设置 → 霜华 外观，可调玻璃材质、模糊强度、季节霜凝边框、边缘光晕、排版权重、动效与省电策略等。
- **玩雪**：鼠标划过输入框上沿会起风；按住拖动可以扫出一条雪沟；在输入框打字会把雪粉扬起来并让雪面变薄。松手后雪会按自然速度重新积起来。
- **推理强度**：点输入框工具栏里的「推理 Max」（或当前等级）打开渐变滑条；也可以打开原生模型菜单中的「推理等级」修改，两边会同步。

## 隐私

本主题**不发送任何使用统计、埋点或后台版本轮询请求**。界面里的反馈、Star 与更新日志都指向本项目 GitHub 仓库，只有你主动点击时才会访问外部链接。上游 Bloom 的统计与投票入口已经移除，`src/track.ts` 中的记录函数为空操作。

## 开发

需要 Node.js 20+。本仓库用 esbuild 直接产出浏览器端单文件 IIFE 与 Node 端 ESM 文件：

```bash
npm install
npm run build
```

- 源码在 `src/`；`lib/` 是可直接加载的构建产物，也是仓库发布的内容。
- 只需要安装宿主声明的 esbuild；主题本身在运行时零依赖。
- 提交前至少确认 `lib/client.js` 与 `lib/index.js` 已更新，且 `node scripts/build.mjs` 无报错。

## 许可与致谢

霜华基于 [Bloom for DSH](https://github.com/webkubor/dsh-bloom-theme) v0.35.3（作者 webkubor，MIT License）修改而来；配色灵感与基础框架来自上游。本仓库的修改、雪效、推理弹窗、数据台与紧凑布局由霜华维护。

- MIT License：见 [LICENSE](LICENSE)
- 上游署名与改动说明：见 [NOTICE](NOTICE)
- 上游仓库：https://github.com/webkubor/dsh-bloom-theme

本项目是社区主题，与 DeepSeek 官方及 Bloom 作者均无隶属或背书关系。

[问题反馈](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/issues) · [更新记录](https://github.com/Nidhogg-odin/dsh-frostbloom-theme/releases)
