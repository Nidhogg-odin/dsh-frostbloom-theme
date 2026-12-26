import { initHomeStudio } from '../home-studio.js'
import { initSnow, type SnowController } from './snow-fx.js'
import { initWinterDock } from './winter-controls.js'
import { initStudioTweaks } from './studio-tweaks.js'

/**
 * 霜华 Frostbloom 的扩展层启动入口。
 *
 * 飘雪、物理扬雪、推理强度弹窗和紧凑数据台由 extras 提供；Home Studio 需要
 * 等主题的 shell.overlay 挂载后再初始化。所有 init 都自带 DOM 守卫，插件重载
 * 或页面局部刷新时不会重复创建面板。
 */
let started = false

export function startFrostbloomExtras(): void {
  if (started || typeof document === 'undefined') return
  started = true

  let tries = 0
  const startHome = () => {
    if (typeof document === 'undefined') return
    if (!document.querySelector('.dsh-frostbloom-overlay')) {
      if (tries++ < 160) window.setTimeout(startHome, 400)
      return
    }
    try {
      const w = window as unknown as { __dshBloomHomeStudio?: unknown }
      if (!w.__dshBloomHomeStudio) w.__dshBloomHomeStudio = initHomeStudio()
    } catch (err) {
      console.warn('[dsh-frostbloom-extras] home studio init failed', err)
    }
  }

  const start = () => {
    try {
      initStudioTweaks()
    } catch (err) {
      console.warn('[dsh-frostbloom-extras] studio tweaks failed', err)
    }
    let controller: SnowController | undefined
    try {
      controller = initSnow()
    } catch (err) {
      console.warn('[dsh-frostbloom-extras] snow failed', err)
    }
    try {
      initWinterDock(controller)
    } catch (err) {
      console.warn('[dsh-frostbloom-extras] winter controls failed', err)
    }
    startHome()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.setTimeout(start, 300), { once: true })
  } else {
    window.setTimeout(start, 300)
  }
}
