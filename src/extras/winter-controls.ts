/* ------------------------------------------------------------------ *
 * Frostbloom winter dock v5
 *
 * A small frost-glass dock that lives in the composer toolbar, in the
 * empty gap just left of the native model selector:
 *
 *  - a draggable reasoning-effort slider (Off / Low / High / Max) that
 *    drives the app's own model menu, so it changes the real selection;
 *  - the snow switch, moved off the top-right corner where it covered
 *    other buttons.
 *
 * The native menu is the source of truth: the slider reads the current
 * effort back from the model button's aria-label and re-syncs whenever
 * the app changes the model / effort outside the slider.
 * ------------------------------------------------------------------ */

import { isDarkTheme, type SnowController } from './snow-fx';

const DOCK_ID = 'dsh-frostbloom-winter-dock';
const STYLE_ID = 'dsh-frostbloom-winter-style';
const EFFORTS = ['Off', 'Low', 'High', 'Max'] as const;
const HINTS: Record<string, string> = {
  Off: '关闭推理',
  Low: '轻量推理',
  High: '深入推理',
  Max: '最深推理',
};

const SNOW_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" ' +
  'stroke-width="1.55" stroke-linecap="round"><path d="M12 2.8v18.4M4 7.4l16 9.2M20 7.4 4 16.6"/>' +
  '<path d="M12 5.4 9.8 3.4M12 5.4l2.2-2M12 18.6l-2.2 2M12 18.6l2.2 2M4.7 9.6l-1-2.7M4.7 9.6l-2.7 1' +
  'M19.3 14.4l1 2.7M19.3 14.4l2.7-1M4.7 14.4l-2.7 1M4.7 14.4l-1 2.7M19.3 9.6l2.7 1M19.3 9.6l1-2.7"/></svg>';
const SPARK_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c.7 5.6 3.2 8.1 ' +
  '8.8 9.5-5.6 1.4-8.1 3.9-8.8 9.5-.7-5.6-3.2-8.1-8.8-9.5 5.6-1.4 8.1-3.9 8.8-9.5Z" ' +
  'fill="currentColor"/></svg>';
const BOLT_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">' +
  '<path d="M13 2 4.5 13.2H11l-1 8.8 9-12.2h-6.4L13 2Z"/></svg>';
const RESET_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" ' +
  'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.7"/>' +
  '<path d="M20 4v5h-5"/></svg>';
const RELOAD_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" ' +
  'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8.1 8.1 0 0 0-14.8-4.3"/>' +
  '<path d="M4 5v5h5"/><path d="M4 13a8.1 8.1 0 0 0 14.8 4.3"/><path d="M20 19v-5h-5"/></svg>';

const STYLE = `
#${DOCK_ID}{
  --dbw-ink:#3f556d; --dbw-sub:#70859b; --dbw-border:rgba(126,160,198,.52);
  --dbw-bg1:rgba(255,255,255,.93); --dbw-bg2:rgba(230,242,253,.86);
  --dbw-shadow:0 6px 18px rgba(54,86,120,.16),0 1px 2px rgba(54,86,120,.10),inset 0 1px 0 rgba(255,255,255,.95);
  --dbw-rail:linear-gradient(180deg,rgba(104,140,180,.26),rgba(140,172,208,.16));
  --dbw-fill1:color-mix(in oklch,var(--bloom-accent, #4a6c8c) 28%, #e8f3fd);
  --dbw-fill2:color-mix(in oklch,var(--bloom-accent, #4a6c8c) 82%, #b9d8f2);
  --dbw-glow:color-mix(in oklch,var(--bloom-accent, #4a6c8c) 42%, transparent);
  --dbw-tick:rgba(255,255,255,.92); --dbw-tickBorder:rgba(119,154,193,.55); --dbw-tickOn:#4e84b9;
  --dbw-thumbBorder:rgba(128,165,205,.7); --dbw-spark:#477cb2;
  --dbw-thumbShadow:0 2px 6px rgba(42,80,122,.32),0 0 0 3px rgba(150,193,236,.16);
  --dbw-snowColor:#4c7aa8; --dbw-snowOff:#90a5ba; --dbw-snowOnGlow:rgba(110,164,222,.45);
  --dbw-focus:color-mix(in oklch,var(--bloom-accent, #4a6c8c) 72%, transparent);
  --dbw-titleGrad:linear-gradient(90deg,color-mix(in oklch,var(--bloom-accent, #4a6c8c) 82%, #0c2236) 0%,var(--bloom-accent, #4a6c8c) 52%,color-mix(in oklch,var(--bloom-accent, #4a6c8c) 72%, #b8d8f2) 100%);
  --dbw-popBorder:rgba(144,174,210,.55);
  --dbw-popBg1:rgba(255,255,255,.97); --dbw-popBg2:rgba(238,246,255,.95);
  --dbw-popShadow:0 20px 48px rgba(48,78,114,.22),0 2px 8px rgba(48,78,114,.12),inset 0 1px 0 rgba(255,255,255,.92);
  --dbw-railBg:rgba(34,52,74,.16);
  --dbw-popFill:linear-gradient(90deg,color-mix(in oklch,var(--bloom-accent, #4a6c8c) 42%, #d8ecff) 0%,var(--bloom-accent, #4a6c8c) 55%,color-mix(in oklch,var(--bloom-accent, #4a6c8c) 60%, #dff2ff) 100%);
  --dbw-dot:rgba(40,64,96,.42); --dbw-hover:rgba(54,96,144,.09);
  position:fixed; z-index:2147483002; display:none; align-items:center; gap:5px;
  pointer-events:none; user-select:none; -webkit-user-select:none;
  color:var(--dbw-ink);
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
}
#${DOCK_ID}[data-dark="true"]{
  --dbw-ink:#d9e8f9; --dbw-sub:#9eb6d1; --dbw-border:rgba(146,182,219,.26);
  --dbw-bg1:rgba(27,44,66,.88); --dbw-bg2:rgba(13,26,44,.86);
  --dbw-shadow:0 7px 20px rgba(0,0,0,.46),0 1px 2px rgba(0,0,0,.36),inset 0 1px 0 rgba(255,255,255,.09);
  --dbw-rail:linear-gradient(180deg,rgba(8,20,36,.62),rgba(46,72,104,.34));
  --dbw-fill1:color-mix(in oklch,var(--bloom-accent, #8fb6ec) 24%, #14283d);
  --dbw-fill2:color-mix(in oklch,var(--bloom-accent, #8fb6ec) 78%, #bfe2ff);
  --dbw-glow:color-mix(in oklch,var(--bloom-accent, #8fb6ec) 50%, transparent);
  --dbw-tick:rgba(182,209,240,.66); --dbw-tickBorder:rgba(14,30,48,.8); --dbw-tickOn:#f1f8ff;
  --dbw-thumbBorder:rgba(188,218,248,.78); --dbw-spark:#3f6da1;
  --dbw-thumbShadow:0 2px 8px rgba(0,0,0,.5),0 0 0 3px rgba(142,191,246,.17);
  --dbw-snowColor:#d1e7ff; --dbw-snowOff:#69829f; --dbw-snowOnGlow:rgba(122,178,244,.6);
  --dbw-focus:color-mix(in oklch,var(--bloom-accent, #8fb6ec) 80%, transparent);
  --dbw-titleGrad:linear-gradient(90deg,color-mix(in oklch,var(--bloom-accent, #8fb6ec) 82%, #ffffff) 0%,var(--bloom-accent, #8fb6ec) 52%,color-mix(in oklch,var(--bloom-accent, #8fb6ec) 65%, #b6e0ff) 100%);
  --dbw-popBorder:rgba(255,255,255,.13);
  --dbw-popBg1:rgba(28,34,42,.98); --dbw-popBg2:rgba(16,21,28,.98);
  --dbw-popShadow:0 22px 54px rgba(0,0,0,.55),0 2px 10px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.08);
  --dbw-railBg:rgba(255,255,255,.12);
  --dbw-popFill:linear-gradient(90deg,color-mix(in oklch,var(--bloom-accent, #8fb6ec) 45%, #12283e) 0%,var(--bloom-accent, #8fb6ec) 55%,color-mix(in oklch,var(--bloom-accent, #8fb6ec) 70%, #d0ebff) 100%);
  --dbw-dot:rgba(255,255,255,.65); --dbw-hover:rgba(255,255,255,.08);
}
#${DOCK_ID} > *{ pointer-events:auto; }
.dbw-reason{
  display:flex; align-items:center; justify-content:center; gap:6px; box-sizing:border-box;
  width:var(--dbw-chipw,104px); height:28px; padding:0 9px;
  border-radius:999px; border:1px solid var(--dbw-border);
  background:linear-gradient(180deg,var(--dbw-bg1),var(--dbw-bg2));
  box-shadow:var(--dbw-shadow);
  backdrop-filter:blur(16px) saturate(1.18); -webkit-backdrop-filter:blur(16px) saturate(1.18);
  outline:none; cursor:pointer; overflow:hidden; font:inherit; white-space:nowrap;
  transition:border-color .15s ease, box-shadow .15s ease;
}
.dbw-reason:hover{ border-color:var(--dbw-focus); }
.dbw-reason[data-open="true"]{ border-color:var(--dbw-focus); box-shadow:var(--dbw-shadow),0 0 0 3px var(--dbw-glow); }
#${DOCK_ID}[data-compact] .dbw-reason{ padding:0 5px; gap:0; }
#${DOCK_ID}[data-compact] .dbw-cap{ display:none; }
#${DOCK_ID}[data-compact] .dbw-mini-bolt{ display:inline-flex; }
#${DOCK_ID}[data-compact] .dbw-val{ min-width:0; font-size:11px; }
#${DOCK_ID}[data-tiny] .dbw-mini-bolt{ display:none; }
#${DOCK_ID}[data-tiny] .dbw-reason{ padding:0 4px; }
#${DOCK_ID}[data-tiny] .dbw-val{ font-size:10.5px; }
.dbw-mini-bolt{
  display:none; flex:0 0 auto; width:10px; height:10px; margin-right:3px;
  color:var(--bloom-accent, #5b86b0);
}
.dbw-mini-bolt svg{ display:block; width:100%; height:100%; }
.dbw-reason:focus-visible, .dbw-snow:focus-visible, .dbw-reload:focus-visible, .dbw-pop-railwrap:focus-visible, .dbw-pop-reset:focus-visible{
  outline:2px solid var(--dbw-focus); outline-offset:2px;
}
.dbw-cap{
  flex:0 0 auto; font-size:10px; font-weight:500; letter-spacing:.08em;
  color:var(--dbw-sub); line-height:1;
}
.dbw-val{
  flex:0 0 auto; min-width:23px; font-size:12.5px; font-weight:750; letter-spacing:.01em;
  line-height:1; font-variant-numeric:tabular-nums;
  background:var(--dbw-titleGrad); -webkit-background-clip:text; background-clip:text; color:transparent;
}
.dbw-reason[data-level="off"] .dbw-val{ background:none; color:var(--dbw-sub); }
.dbw-reason[data-busy="true"]{ cursor:progress; opacity:.82; }
.dbw-reason[data-error="true"]{ border-color:rgba(212,112,112,.7); }

/* Floating effort card — big gradient rail, gradient title, spark dots and a
   white knob, in the spirit of the GPT / ZCode thinking dials. */
.dbw-pop{
  position:fixed; left:0; top:0; width:236px; box-sizing:border-box;
  display:none; padding:10px 16px 13px; z-index:2147483003;
  border-radius:18px; border:1px solid var(--dbw-popBorder);
  background:linear-gradient(180deg,var(--dbw-popBg1),var(--dbw-popBg2));
  box-shadow:var(--dbw-popShadow);
  backdrop-filter:blur(22px) saturate(1.25); -webkit-backdrop-filter:blur(22px) saturate(1.25);
  color:var(--dbw-ink); user-select:none; -webkit-user-select:none;
}
.dbw-pop[data-open="true"]{ display:block; animation:dbwPopIn .16s cubic-bezier(.2,.8,.2,1); }
@keyframes dbwPopIn{ from{ opacity:0; transform:translateY(5px) scale(.985); } to{ opacity:1; transform:none; } }
.dbw-pop-head{ display:flex; align-items:center; gap:8px; height:22px; }
.dbw-bolt{ flex:0 0 18px; width:18px; height:18px; display:inline-flex; align-items:center; justify-content:center; color:var(--dbw-sub); }
.dbw-bolt svg{ width:13px; height:13px; display:block; }
.dbw-pop-title{
  flex:1; min-width:0; text-align:center; font-size:14.5px; font-weight:800;
  letter-spacing:.02em; line-height:1;
  background:var(--dbw-titleGrad); -webkit-background-clip:text; background-clip:text; color:transparent;
}
.dbw-pop[data-level="off"] .dbw-pop-title{ background:none; color:var(--dbw-sub); }
.dbw-pop-reset{
  flex:0 0 24px; width:24px; height:24px; margin-right:-4px; padding:0; border:0; border-radius:50%;
  display:inline-flex; align-items:center; justify-content:center; background:transparent;
  color:var(--dbw-sub); cursor:pointer; transition:background .15s ease, color .15s ease;
}
.dbw-pop-reset:hover{ background:var(--dbw-hover); color:var(--dbw-ink); }
.dbw-pop-reset svg{ width:15px; height:15px; display:block; }
.dbw-pop-sub{
  margin:2px 0 9px; min-height:14px; text-align:center; font-size:11px; line-height:1.3;
  letter-spacing:.01em; color:var(--dbw-sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
}
.dbw-pop-railwrap{
  position:relative; height:30px; margin:0 11px; cursor:pointer; touch-action:none; outline:none;
}
.dbw-pop-rail{
  position:absolute; left:0; right:0; top:50%; height:10px; margin-top:-5px; border-radius:99px;
  background:var(--dbw-railBg); box-shadow:inset 0 1px 3px rgba(0,0,0,.16);
}
.dbw-pop-fill{
  position:absolute; left:0; top:0; height:100%; width:0%; border-radius:inherit;
  background:var(--dbw-popFill); box-shadow:0 0 14px var(--dbw-glow);
  transition:width .16s cubic-bezier(.2,.7,.2,1);
}
.dbw-pop-dot{
  position:absolute; top:50%; width:2.5px; height:2.5px; margin:-1.25px 0 0 -1.25px;
  border-radius:50%; background:var(--dbw-dot); box-shadow:0 0 4px var(--dbw-glow);
  opacity:.62; pointer-events:none;
}
.dbw-pop-dot[data-on="true"]{ opacity:.95; }
.dbw-pop-thumb{
  position:absolute; top:50%; left:0%; width:22px; height:22px; margin:-11px 0 0 -11px;
  border-radius:50%; box-sizing:border-box; border:1px solid var(--dbw-thumbBorder);
  background:radial-gradient(circle at 38% 30%, #ffffff 0%, #f4f8fc 55%, #d9e5f1 100%);
  box-shadow:var(--dbw-thumbShadow); pointer-events:none;
  transition:left .16s cubic-bezier(.2,.7,.2,1);
}
.dbw-pop-railwrap[data-dragging="true"] .dbw-pop-fill,
.dbw-pop-railwrap[data-dragging="true"] .dbw-pop-thumb{ transition:none; }
.dbw-pop-railwrap[data-dragging="true"] .dbw-pop-thumb{
  box-shadow:0 3px 12px rgba(20,40,70,.35),0 0 0 5px rgba(150,193,236,.2);
}
.dbw-snow{
  flex:0 0 28px; width:28px; height:28px; box-sizing:border-box; padding:0;
  display:inline-flex; align-items:center; justify-content:center; border-radius:50%;
  border:1px solid var(--dbw-border); color:var(--dbw-snowColor);
  background:linear-gradient(180deg,var(--dbw-bg1),var(--dbw-bg2));
  box-shadow:var(--dbw-shadow);
  backdrop-filter:blur(16px) saturate(1.18); -webkit-backdrop-filter:blur(16px) saturate(1.18);
  cursor:pointer; transition:opacity .15s ease, transform .15s ease, box-shadow .15s ease, color .15s ease;
}
.dbw-snow svg{ width:15px; height:15px; display:block; }
.dbw-snow[aria-pressed="false"]{ color:var(--dbw-snowOff); opacity:.74; }
.dbw-snow[aria-pressed="true"]{ box-shadow:var(--dbw-shadow),0 0 12px var(--dbw-snowOnGlow); }
.dbw-snow:hover{ transform:translateY(-1px); }
.dbw-reload{
  flex:0 0 28px; width:28px; height:28px; box-sizing:border-box; padding:0;
  display:inline-flex; align-items:center; justify-content:center; border-radius:50%;
  border:1px solid var(--dbw-border); color:var(--dbw-snowColor);
  background:linear-gradient(180deg,var(--dbw-bg1),var(--dbw-bg2));
  box-shadow:var(--dbw-shadow);
  backdrop-filter:blur(16px) saturate(1.18); -webkit-backdrop-filter:blur(16px) saturate(1.18);
  cursor:pointer; transition:opacity .15s ease, transform .15s ease, box-shadow .15s ease, color .15s ease;
}
.dbw-reload svg{ width:15px; height:15px; display:block; }
.dbw-reload:hover{ transform:translateY(-1px); color:var(--dbw-focus); }
.dbw-reload:active{ transform:translateY(0) scale(.96); }
@media (prefers-reduced-motion: reduce){
  .dbw-pop[data-open="true"]{ animation:none; }
  .dbw-pop-fill,.dbw-pop-thumb,.dbw-snow,.dbw-reload,.dbw-reason{ transition:none; }
}
`;

interface EffortRead {
  idx: number;
  label: string;
}

function isShown(el: Element | null | undefined): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  try {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.01;
  } catch {
    return false;
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const waitFor = async <T>(
  find: () => T | null | undefined,
  timeout: number,
): Promise<T | null> => {
  const start = performance.now();
  let value = find() ?? null;
  while (!value && performance.now() - start < timeout) {
    await sleep(24);
    value = find() ?? null;
  }
  return value;
};

const textOf = (el: Element): string =>
  ((el.getAttribute('aria-label') ?? '') + ' ' + (el.textContent ?? ''))
    .replace(/\s+/g, ' ')
    .trim();

export function initWinterDock(snow?: SnowController): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (document.getElementById(DOCK_ID)) return;

  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  const root = document.createElement('div');
  root.id = DOCK_ID;
  root.innerHTML =
    '<button type="button" class="dbw-reason" aria-haspopup="dialog" aria-expanded="false" ' +
    'aria-label="更改推理等级" title="更改推理等级">' +
    '<span class="dbw-mini-bolt" aria-hidden="true">' + BOLT_SVG + '</span>' +
    '<span class="dbw-cap">推理</span><span class="dbw-val">Max</span>' +
    '</button>' +
    '<button type="button" class="dbw-reload" aria-label="重载界面" title="重载界面（F5 / Ctrl+R）">' + RELOAD_SVG + '</button>' +
    '<button type="button" class="dbw-snow" aria-label="飘雪与积雪特效开关" ' +
    'aria-pressed="true" title="飘雪 / 积雪：开（点击关闭）">' + SNOW_SVG + '</button>' +
    '<div class="dbw-pop" role="dialog" aria-label="推理强度" aria-hidden="true" data-open="false">' +
    '<div class="dbw-pop-head">' +
    '<span class="dbw-bolt" aria-hidden="true">' + BOLT_SVG + '</span>' +
    '<span class="dbw-pop-title">Max</span>' +
    '<button type="button" class="dbw-pop-reset" aria-label="恢复到初始推理等级" ' +
    'title="恢复到初始推理等级">' + RESET_SVG + '</button>' +
    '</div>' +
    '<div class="dbw-pop-sub">推理强度</div>' +
    '<div class="dbw-pop-railwrap" role="slider" tabindex="0" aria-label="推理等级" ' +
    'aria-valuemin="0" aria-valuemax="3" aria-valuenow="3" aria-valuetext="Max">' +
    '<div class="dbw-pop-rail"><span class="dbw-pop-fill"></span>' +
    '<i class="dbw-pop-dot" data-pos="0.07" style="left:7%"></i>' +
    '<i class="dbw-pop-dot" data-pos="0.24" style="left:24%"></i>' +
    '<i class="dbw-pop-dot" data-pos="0.41" style="left:41%"></i>' +
    '<i class="dbw-pop-dot" data-pos="0.57" style="left:57%"></i>' +
    '<i class="dbw-pop-dot" data-pos="0.73" style="left:73%"></i>' +
    '<i class="dbw-pop-dot" data-pos="0.9" style="left:90%"></i>' +
    '<span class="dbw-pop-thumb"></span></div></div>' +
    '</div>';
  document.body.appendChild(root);

  const reason = root.querySelector<HTMLButtonElement>('.dbw-reason')!;
  const valEl = root.querySelector<HTMLElement>('.dbw-val')!;
  const pop = root.querySelector<HTMLElement>('.dbw-pop')!;
  const popTitle = root.querySelector<HTMLElement>('.dbw-pop-title')!;
  const popSub = root.querySelector<HTMLElement>('.dbw-pop-sub')!;
  const popReset = root.querySelector<HTMLButtonElement>('.dbw-pop-reset')!;
  const popRailwrap = root.querySelector<HTMLElement>('.dbw-pop-railwrap')!;
  const popRail = root.querySelector<HTMLElement>('.dbw-pop-rail')!;
  const popFill = root.querySelector<HTMLElement>('.dbw-pop-fill')!;
  const popThumb = root.querySelector<HTMLElement>('.dbw-pop-thumb')!;
  const popDots = Array.from(root.querySelectorAll<HTMLElement>('.dbw-pop-dot'));
  const snowBtn = root.querySelector<HTMLButtonElement>('.dbw-snow')!;
  const reloadBtn = root.querySelector<HTMLButtonElement>('.dbw-reload')!;

  let actualIdx = -1;
  let levelIdx = 3;
  let dragging = false;
  let dragPointer = -1;
  let busy = false;
  let queued: number | null = null;
  let open = false;
  let initialIdx = -1;
  let modelName = '';

  const isOurs = (el: Element): boolean => root.contains(el);

  const findTrigger = (): HTMLElement | null => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        'button[aria-label*="选择模型"], [role="button"][aria-label*="选择模型"], button[aria-label*="推理等级"]',
      ),
    );
    for (const el of nodes) {
      if (isOurs(el) || !isShown(el)) continue;
      const label = el.getAttribute('aria-label') ?? '';
      if (/推理等级/.test(label)) return el;
    }
    for (const el of nodes) {
      if (isOurs(el) || !isShown(el)) continue;
      if (/选择模型|推理等级/.test(el.getAttribute('aria-label') ?? '')) return el;
    }
    return null;
  };

  const parseEffort = (trigger: HTMLElement): EffortRead | null => {
    const label = trigger.getAttribute('aria-label') ?? '';
    const m = label.match(/推理等级\s*[：:，,\s]*([A-Za-z]+)/);
    if (m) {
      const idx = EFFORTS.findIndex((e) => e.toLowerCase() === m[1].toLowerCase());
      if (idx >= 0) return { idx, label: EFFORTS[idx] };
    }
    const text = textOf(trigger);
    for (let i = EFFORTS.length - 1; i >= 0; i--) {
      if (new RegExp('(?:^|\\s)' + EFFORTS[i] + '(?:\\s|$)').test(text)) {
        return { idx: i, label: EFFORTS[i] };
      }
    }
    return null;
  };

  const parseModelName = (trigger: HTMLElement): string => {
    const label = trigger.getAttribute('aria-label') ?? '';
    const m = label.match(/当前\s*([^，,]+?)\s*[，,]\s*推理等级/);
    return m ? m[1].trim() : '';
  };

  const paint = (): void => {
    const idx = Math.max(0, Math.min(3, levelIdx));
    const label = EFFORTS[idx] ?? 'Max';
    popFill.style.width = `${(idx / 3) * 100}%`;
    popThumb.style.left = `${(idx / 3) * 100}%`;
    const ratio = idx / 3;
    popDots.forEach((dot) => {
      const p = Number(dot.dataset.pos ?? '0');
      dot.dataset.on = String(p <= ratio + 0.035);
    });
    valEl.textContent = label;
    popTitle.textContent = label;
    popSub.textContent = idx === 3
      ? '使用额度消耗更快'
      : (modelName ? `${modelName} ›` : (HINTS[label] ?? label));
    pop.dataset.level = label.toLowerCase();
    reason.dataset.level = label.toLowerCase();
    popRailwrap.setAttribute('aria-valuenow', String(idx));
    popRailwrap.setAttribute('aria-valuetext', label);
    reason.setAttribute('aria-label', `更改推理等级（当前 ${label}）`);
    reason.title = `推理等级：${label}（${HINTS[label] ?? label}）— 点击调整`;
    popReset.title = initialIdx >= 0
      ? `恢复到初始推理等级：${EFFORTS[initialIdx]}`
      : '恢复到初始推理等级';
  };

  const syncSnow = (): void => {
    const on = snow ? snow.isEnabled() : false;
    snowBtn.style.display = snow ? '' : 'none';
    snowBtn.setAttribute('aria-pressed', String(on));
    snowBtn.title = on ? '飘雪 / 积雪：开（点击关闭）' : '飘雪 / 积雪：关（点击开启）';
  };

  const positionPop = (): void => {
    if (!open) return;
    const trigger = findTrigger();
    if (!trigger) return;
    const tr = trigger.getBoundingClientRect();
    const popW = pop.offsetWidth || 236;
    const popH = pop.offsetHeight || 112;
    const left = Math.min(
      Math.max(8, tr.right - popW),
      Math.max(8, window.innerWidth - popW - 8),
    );
    let top = tr.top - popH - 12;
    if (top < 8) top = Math.min(window.innerHeight - popH - 8, tr.bottom + 10);
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(Math.max(8, top))}px`;
  };

  const setOpen = (next: boolean): void => {
    if (next === open) return;
    if (next && actualIdx < 0) return;
    open = next;
    pop.dataset.open = String(open);
    pop.setAttribute('aria-hidden', String(!open));
    reason.setAttribute('aria-expanded', String(open));
    reason.dataset.open = String(open);
    if (open) {
      popRailwrap.focus({ preventScroll: true });
      positionPop();
    }
  };

  root.style.display = 'none';
  root.dataset.dark = isDarkTheme() ? 'true' : 'false';
  paint();
  syncSnow();

  const visibleMenus = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]')).filter(
      (m) => !isOurs(m) && isShown(m),
    );

  const optionText = (el: Element): string => (el.textContent ?? '').replace(/\s+/g, ' ').trim();

  const findEffortOption = (label: string): HTMLElement | null => {
    for (const menu of visibleMenus()) {
      const options = Array.from(
        menu.querySelectorAll<HTMLElement>('[role="menuitemradio"], [role="menuitem"], [role="option"]'),
      );
      for (const option of options) {
        if (!isShown(option)) continue;
        if (optionText(option) === label) return option;
      }
    }
    return null;
  };

  const findReasoningRow = (): HTMLElement | null => {
    for (const menu of visibleMenus()) {
      const rows = Array.from(
        menu.querySelectorAll<HTMLElement>('[role="menuitem"], [role="button"], button'),
      );
      for (const row of rows) {
        if (!isShown(row)) continue;
        if (/推理等级/.test(textOf(row))) return row;
      }
    }
    return null;
  };

  const closeWithEscape = async (): Promise<void> => {
    const target = (document.activeElement as HTMLElement | null) ?? document.body;
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true,
      } as KeyboardEventInit),
    );
    await sleep(70);
  };

  const applyNativeEffort = async (targetIdx: number): Promise<void> => {
    const label = EFFORTS[targetIdx];
    const trigger = findTrigger();
    if (!trigger) throw new Error('model selector not found');
    let option = findEffortOption(label);
    if (!option) {
      let row = findReasoningRow();
      if (!row) {
        if (visibleMenus().length) {
          trigger.focus();
          await closeWithEscape();
        }
        trigger.click();
        row = await waitFor(findReasoningRow, 950);
        if (!row) {
          trigger.focus();
          await closeWithEscape();
          trigger.click();
          row = await waitFor(findReasoningRow, 950);
        }
      }
      if (!row) throw new Error('reasoning row not found');
      row.click();
      option = await waitFor(() => findEffortOption(label), 1200);
    }
    if (!option) throw new Error(`option ${label} not found`);
    option.click();
    const applied = await waitFor(() => {
      const t = findTrigger();
      return t && parseEffort(t)?.idx === targetIdx ? t : null;
    }, 1500);
    if (!applied) throw new Error(`effort ${label} did not apply`);
  };

  const requestCommit = (targetIdx: number): void => {
    if (actualIdx < 0 || targetIdx === actualIdx || targetIdx < 0 || targetIdx > 3) return;
    if (busy) {
      queued = targetIdx;
      return;
    }
    busy = true;
    reason.dataset.busy = 'true';
    void (async () => {
      try {
        await applyNativeEffort(targetIdx);
        actualIdx = targetIdx;
        levelIdx = targetIdx;
        paint();
      } catch (err) {
        console.warn('[dsh-frostbloom-winter] reasoning switch failed', err);
        if (actualIdx >= 0) levelIdx = actualIdx;
        paint();
        root.dataset.error = 'true';
        window.setTimeout(() => { delete root.dataset.error; }, 900);
      } finally {
        busy = false;
        delete reason.dataset.busy;
        const q = queued;
        queued = null;
        if (q !== null && q !== actualIdx && !dragging) requestCommit(q);
      }
    })();
  };

  const setLevelFromX = (clientX: number): void => {
    const rect = popRail.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const idx = Math.round(f * 3);
    if (idx !== levelIdx) {
      levelIdx = idx;
      paint();
    }
  };

  reason.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (actualIdx < 0) return;
    setOpen(!open);
  });

  popRailwrap.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || actualIdx < 0) return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
    dragging = true;
    dragPointer = e.pointerId;
    popRailwrap.dataset.dragging = 'true';
    try { popRailwrap.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    setLevelFromX(e.clientX);
  });
  popRailwrap.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== dragPointer) return;
    e.preventDefault();
    setLevelFromX(e.clientX);
  });
  const finishDrag = (e: PointerEvent): void => {
    if (!dragging || e.pointerId !== dragPointer) return;
    dragging = false;
    dragPointer = -1;
    popRailwrap.dataset.dragging = 'false';
    try { popRailwrap.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    e.preventDefault();
    e.stopPropagation();
    const target = levelIdx;
    if (target !== actualIdx) requestCommit(target);
  };
  popRailwrap.addEventListener('pointerup', finishDrag);
  popRailwrap.addEventListener('pointercancel', () => {
    if (!dragging) return;
    dragging = false;
    dragPointer = -1;
    popRailwrap.dataset.dragging = 'false';
    if (actualIdx >= 0) levelIdx = actualIdx;
    paint();
  });

  popRailwrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      reason.focus({ preventScroll: true });
      return;
    }
    if (actualIdx < 0) return;
    let next = levelIdx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'PageUp') next = Math.min(3, levelIdx + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'PageDown') next = Math.max(0, levelIdx - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 3;
    else return;
    e.preventDefault();
    e.stopPropagation();
    if (next !== levelIdx) {
      levelIdx = next;
      paint();
    }
    requestCommit(levelIdx);
  });

  pop.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
    reason.focus({ preventScroll: true });
  });

  // The chip toggles its own popup; clicking anywhere else closes it.
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!open) return;
      const t = e.target;
      if (t instanceof Node && root.contains(t)) return;
      setOpen(false);
    },
    true,
  );

  popReset.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy || dragging || initialIdx < 0 || initialIdx === levelIdx) return;
    levelIdx = initialIdx;
    paint();
    requestCommit(initialIdx);
  });

  snowBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!snow) return;
    snow.toggle();
    syncSnow();
  });
  window.addEventListener('dsh-frostbloom-snow-change', syncSnow);

  const reloadPage = (): void => {
    try {
      window.location.reload();
    } catch {
      window.location.href = window.location.href;
    }
  };
  reloadBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    reloadPage();
  });
  window.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing || e.defaultPrevented) return;
      const key = e.key.toLowerCase();
      const isF5 = key === 'f5' && !e.altKey && !e.metaKey;
      const isCtrlR = (e.ctrlKey || e.metaKey) && !e.altKey && key === 'r';
      if (!isF5 && !isCtrlR) return;
      e.preventDefault();
      e.stopPropagation();
      reloadPage();
    },
    true,
  );

  const updateLayout = (): void => {
    if (dragging) return;
    const trigger = findTrigger();
    if (!trigger) {
      root.style.display = 'none';
      root.removeAttribute('data-compact');
      root.removeAttribute('data-tiny');
      setOpen(false);
      return;
    }
    const tr = trigger.getBoundingClientRect();
    if (tr.width < 2 || tr.height < 2) {
      root.style.display = 'none';
      root.removeAttribute('data-compact');
      root.removeAttribute('data-tiny');
      setOpen(false);
      return;
    }
    const composer = trigger.closest<HTMLElement>('[data-composer-card], [data-composer-seat]') ??
      (() => {
        const card = document.querySelector<HTMLElement>('[data-composer-card]');
        return card && card.contains(trigger) ? card : null;
      })();
    let leftLimit = Math.max(8, tr.left - 460);
    if (composer) {
      const cr = composer.getBoundingClientRect();
      leftLimit = Math.max(leftLimit, cr.left + 8);
      let edge = leftLimit;
      composer
        .querySelectorAll<HTMLElement>('button, [role="button"], [role="combobox"], select, [tabindex]')
        .forEach((el) => {
          if (el === trigger || trigger.contains(el) || el.contains(trigger) || isOurs(el)) return;
          if (!isShown(el)) return;
          const r = el.getBoundingClientRect();
          // Only controls sitting in the same toolbar row as the model button matter.
          if (r.bottom < tr.top - 6 || r.top > tr.bottom + 6) return;
          if (r.right > tr.left - 4) return;
          edge = Math.max(edge, r.right + 10);
        });
      leftLimit = Math.max(leftLimit, edge);
    }
    const space = tr.left - 8 - leftLimit;
    const snowW = snow ? 28 : 0;
    const reloadW = 28;
    const gap = 5;
    const fixedW = reloadW + (snow ? snowW + gap : 0);
    let chipW = 0;
    if (actualIdx >= 0) {
      const room = space - fixedW - gap;
      // Full chip is "推理" + level. Below 104px it collapses to a bolt + level,
      // and below 50px to the level only, so 1280px-class windows still get it.
      if (room >= 30) chipW = Math.min(104, Math.floor(room));
    }
    const compact = chipW > 0 && chipW < 104;
    const tiny = chipW > 0 && chipW < 50;
    const total = fixedW + (chipW > 0 ? chipW + gap : 0);
    if (total <= 0 || space < total) {
      root.style.display = 'none';
      root.removeAttribute('data-compact');
      root.removeAttribute('data-tiny');
      setOpen(false);
      return;
    }
    reason.style.display = chipW > 0 ? '' : 'none';
    root.toggleAttribute('data-compact', compact);
    root.toggleAttribute('data-tiny', tiny);
    if (chipW > 0) root.style.setProperty('--dbw-chipw', `${chipW}px`);
    root.style.left = `${tr.left - 8 - total}px`;
    root.style.top = `${Math.round(tr.top + (tr.height - 28) / 2)}px`;
    root.style.display = 'flex';
    if (open) positionPop();
  };

  const refresh = (): void => {
    const trigger = findTrigger();
    const read = trigger ? parseEffort(trigger) : null;
    const nextModel = trigger ? parseModelName(trigger) : '';
    const modelChanged = nextModel !== modelName;
    modelName = nextModel;
    actualIdx = read ? read.idx : -1;
    // Remember the level this model started on; later commits (drag / menu)
    // update the active level, so re-capturing here would make Reset a no-op.
    if (read && (initialIdx < 0 || modelChanged)) initialIdx = read.idx;
    if (!read) {
      setOpen(false);
    } else if (busy || dragging) {
      // A pending commit or drag preview must not be overwritten by the
      // stale native label while the native menu is being driven.
    } else if (levelIdx !== read.idx || modelChanged) {
      levelIdx = read.idx;
      paint();
    }
    const darkNow = isDarkTheme();
    if (root.dataset.dark !== String(darkNow)) root.dataset.dark = String(darkNow);
    if (snow) {
      const on = snow.isEnabled();
      if (snowBtn.getAttribute('aria-pressed') !== String(on)) syncSnow();
    }
    updateLayout();
  };

  refresh();
  const timer = window.setInterval(() => {
    if (!root.isConnected) {
      window.clearInterval(timer);
      return;
    }
    refresh();
  }, 450);
  window.addEventListener('resize', updateLayout, { passive: true });
  window.addEventListener('dsh-frostbloom-variant-change', refresh);
  document.addEventListener('focusin', refresh, true);
}
