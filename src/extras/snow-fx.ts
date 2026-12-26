/* ------------------------------------------------------------------ *
 * Frostbloom winter snow v9
 *
 *  - A thin, continuous snow blanket covering the whole top rim of the
 *    composer card (Claude-style), with soft drifts that feather smoothly
 *    into both ends.  Each end quietly piles up a little extra overhang;
 *    when it gets too deep the shoulder lets go and sheds a small cascade
 *    down the side, then slowly fills back in.
 *  - Sparse, quiet micro-snow: tiny soft dots far away, a few slowly
 *    rotating six-armed crystals in the foreground. The dark palette
 *    stays white; the light palette uses frost-blue flakes so they are
 *    actually readable on a white page.
 *  - Pointer physics: moving the cursor above / through the blanket
 *    lifts powder in the wake; press-dragging pushes a deeper swath.
 *    A plain click never digs a hole. Typing lifts snow near the caret
 *    (Enter or Send raises the whole blanket).
 *  - Returns a controller so the winter dock can host the snow switch
 *    next to the composer instead of floating in the top-right corner.
 *  - Snow only accumulates on the composer. Chat bubbles, dialogs and
 *    Home Studio are left alone.
 *
 * Layer is appended to document.body at a high z-index so the snow cap
 * sits above the glass cards / dialogs. Pointer events pass through.
 * ------------------------------------------------------------------ */

const SNOW_KEY = 'dsh-frostbloom-snow';
const SNOW_ID = 'dsh-frostbloom-snow';
const END_FILL_SLIDE_AT = 0.82;
const END_BANK_SLIDE_AT = 0.78;
const END_SLIDE_MS = 1150;
const DEPOSIT_SIGMA = 3.6;
const TAU = Math.PI * 2;

interface Palette {
  glow: string;
  core: string;
  crystal: string;
  capTop: string;
  capMid: string;
  capBot: string;
  capEdge: string;
  capDeep: string;
  capShadow: string;
  mist: readonly [number, number, number];
}

export function isDarkTheme(): boolean {
  try {
    // Frostbloom / DSH mark the active scheme on <body>.  The document element
    // can keep a stale dark marker while the page is actually light, so it
    // must not be used here (v6: dock used to turn dark in light mode).
    const body = document.body;
    if (body) {
      if (body.hasAttribute('data-ds-dark-theme')) return true;
      const bg = getComputedStyle(body).backgroundColor;
      const m = bg.match(/\d+(?:\.\d+)?/g);
      if (m && m.length >= 3) {
        const [r, g, b] = m.slice(0, 3).map(Number);
        if (r + g + b > 0) return r * 0.299 + g * 0.587 + b * 0.114 < 128;
      }
    }
  } catch { /* ignore */ }
  return false;
}

function makePalette(dark: boolean): Palette {
  return dark
    ? {
        glow: '188,219,255',
        core: '255,255,255',
        crystal: '225,240,255',
        capTop: '#ffffff',
        capMid: '#e9f3fd',
        capBot: '#bccfe2',
        capEdge: 'rgba(255,255,255,0.95)',
        capDeep: 'rgba(24,42,66,0.38)',
        capShadow: 'rgba(0,0,0,0.34)',
        mist: [226, 241, 255],
      }
    : {
        // Frost-blue flakes, readable on a white page. (The dark palette
        // keeps its white snow core — the user explicitly likes it.)
        // v8: light mode uses blue for every particle, including chunk
        // bodies and highlights (white flecks vanish on the white page).
        glow: '68,128,202',
        core: '24,86,162',
        crystal: '14,74,148',
        capTop: '#fbfdff',
        capMid: '#eef6ff',
        capBot: '#b9d2e8',
        capEdge: 'rgba(255,255,255,0.97)',
        capDeep: 'rgba(62,102,144,0.42)',
        capShadow: 'rgba(39,70,108,0.32)',
        mist: [128, 170, 218],
      };
}

interface EndBank {
  side: -1 | 1;
  mask: Float32Array;
  bankMax: number;
  sliding: number;
  slideTotal: number;
  drop: Float32Array | null;
  dust: number;
  slides: number;
}

interface Surface {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  pad: number;
  bins: number;
  heights: Float32Array;
  profile: Float32Array;
  settle: Float32Array;
  maxH: number;
  seed: number;
  ends: EndBank[];
}

interface Flake {
  x: number;
  y: number;
  r: number;
  baseVx: number;
  vy: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
  rot: number;
  rotSpeed: number;
  crystal: boolean;
  chunk: boolean;
  depth: number;
}

interface Powder {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number;
  spin: number;
  vspin: number;
  sway: number;
  phase: number;
  alpha: number;
  crystal: boolean;
  clump: boolean;
  gravity: number;
}

export interface SnowController {
  isEnabled(): boolean;
  setEnabled(on: boolean): void;
  toggle(): void;
}

interface SnowDebug {
  state(): {
    enabled: boolean;
    dark: boolean;
    surface: {
      x: number;
      y: number;
      w: number;
      h: number;
      maxH: number;
      pad: number;
      total: number;
      peak: number;
      bins: number;
    } | null;
    powder: number;
    puffs: number;
    down: boolean;
    particles: number;
    flakeMix: { total: number; crystals: number; chunks: number; powder: number };
    liftedMix: { total: number; powder: number; flakes: number; chunks: number };
    landed: number;
    ends: {
      side: 'left' | 'right';
      bank: number;
      bankMax: number;
      fill: number;
      sliding: boolean;
      slides: number;
    }[];
  };
  snap(): void;
  advance(ms: number): void;
  simulatePress(on: boolean, x: number, y: number): void;
  depositAt(x: number, amount: number): void;
  heights(): number[];
  profile(): number[];
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number;
  alpha: number;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const hash01 = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const rgba = (rgb: string, a: number) => `rgba(${rgb},${clamp(a, 0, 1).toFixed(3)})`;

const snowDepthFor = (width: number) => clamp(width * 0.039, 18, 34);
const capPadOf = (radius: number) => clamp(radius * 0.40 + 2, 5, 22);
const makeProfile = (bins: number, maxH: number, seed: number): Float32Array => {
  const a = new Float32Array(bins);
  for (let i = 0; i < bins; i++) {
    const u = i / Math.max(1, bins - 1);
    // Snow settles evenly along the flat top and thins gently where the top
    // surface starts curving down into each rounded corner.  The rounded lip
    // itself is geometry in drawCaps (never a pinch-to-zero profile).
    const ends = 0.78 + 0.22 * smoothstep(0, 0.13, u) * smoothstep(0, 0.13, 1 - u);
    const swell =
      0.92 +
      0.045 * Math.sin(u * 4.3 + seed) +
      0.035 * Math.sin(u * 9.2 + seed * 1.7 + 0.7) +
      0.022 * Math.sin(u * 18.3 + seed * 2.4 + 1.9) +
      0.010 * Math.sin(u * 34 + seed * 0.7);
    a[i] = Math.max(0, maxH * ends * clamp(swell, 0.82, 1.02));
  }
  return a;
};

const makeSettle = (bins: number, seed: number): Float32Array => {
  const a = new Float32Array(bins);
  let sum = 0;
  for (let i = 0; i < bins; i++) {
    const u = i / Math.max(1, bins - 1);
    // Some patches catch snow faster than others, so the blanket fills in
    // unevenly instead of the whole slab creeping up in lockstep.
    const v = clamp(
      1 +
        0.22 * Math.sin(u * 7.1 + seed * 1.4) +
        0.14 * Math.sin(u * 15.3 + seed * 2.2 + 0.5) +
        0.07 * Math.sin(u * 31 + seed * 0.7),
      0.68,
      1.32,
    );
    a[i] = v;
    sum += v;
  }
  const mean = sum / Math.max(1, bins);
  for (let i = 0; i < bins; i++) a[i] /= mean;
  return a;
};

const makeEndBanks = (bins: number, maxH: number, seed: number): EndBank[] => {
  const mk = (side: -1 | 1, center: number, spread: number): EndBank => {
    const mask = new Float32Array(bins);
    for (let i = 0; i < bins; i++) {
      const u = i / Math.max(1, bins - 1);
      const v = side < 0 ? u : 1 - u;
      // Zero exactly at the rim; the unstable pile lives just inside the
      // rounded corner. Slightly different centres/spreads on the two sides
      // keep the drifts from looking mirrored.
      const edge = smoothstep(0, 0.06, v);
      const mound = Math.exp(-(((v - center) / spread) ** 2));
      mask[i] = edge * mound;
    }
    return {
      side,
      mask,
      bankMax: maxH * 0.26,
      sliding: 0,
      slideTotal: 0,
      drop: null,
      dust: 0,
      slides: 0,
    };
  };
  return [
    mk(-1, 0.052 + hash01(seed + 3) * 0.010, 0.036 + hash01(seed + 11) * 0.006),
    mk(1, 0.052 + hash01(seed + 5) * 0.010, 0.036 + hash01(seed + 13) * 0.006),
  ];
};

export function initSnow(): SnowController | undefined {
  if (typeof document === 'undefined' || typeof window === 'undefined') return undefined;
  const win = window as unknown as {
    __dshBloomSnowController?: SnowController;
    __dshBloomSnowV5?: SnowDebug;
  };
  if (win.__dshBloomSnowController) return win.__dshBloomSnowController;
  if (document.getElementById(SNOW_ID)) return undefined;

  // Frostbloom's winter composer ornament (four blue ice-corner crystals) is
  // removed; the 1.5px cold rim remains. Kept in our own layer so it never
  // depends on Frostbloom's settings persistence.
  try {
    if (!document.getElementById('dsh-frostbloom-snow-fix')) {
      const fix = document.createElement('style');
      fix.id = 'dsh-frostbloom-snow-fix';
      fix.textContent =
        '#dsh-frostbloom-composer-frost::after{display:none!important;}' +
        '#dsh-frostbloom-composer-frost::before{opacity:.55!important;}';
      document.head.appendChild(fix);
    }
  } catch { /* ignore */ }

  const layer = document.createElement('div');
  layer.id = SNOW_ID;
  layer.style.cssText =
    'position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden;';

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
  layer.appendChild(canvas);

  document.body.appendChild(layer);

  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  // A tiny repeating grain gives the slab a snow-like texture instead of a
  // flat vector fill.  Generated once per theme (cached pattern).
  let grainPattern: CanvasPattern | null = null;
  let grainForDark: boolean | null = null;
  const snowGrain = (wantDark: boolean): CanvasPattern | null => {
    if (grainForDark === wantDark) return grainPattern;
    grainForDark = wantDark;
    const tile = document.createElement('canvas');
    tile.width = 96;
    tile.height = 96;
    const g = tile.getContext('2d');
    if (!g) { grainPattern = null; return null; }
    for (let i = 0; i < 260; i++) {
      const gx = hash01(i * 12.13 + 1.7) * 96;
      const gy = hash01(i * 7.37 + 5.1) * 96;
      const gr = 0.35 + hash01(i * 3.71 + 9.3) * 0.85;
      const ga = 0.05 + hash01(i * 5.17 + 2.9) * 0.12;
      g.fillStyle = wantDark
        ? `rgba(228,241,255,${(ga * 1.5).toFixed(3)})`
        : `rgba(70,110,155,${ga.toFixed(3)})`;
      g.beginPath();
      g.arc(gx, gy, gr, 0, Math.PI * 2);
      g.fill();
    }
    grainPattern = ctx.createPattern(tile, 'repeat');
    return grainPattern;
  };

  const reduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stored = (() => {
    try { return localStorage.getItem(SNOW_KEY); } catch { return null; }
  })();
  let enabled = stored === 'on' ? true : stored === 'off' ? false : !reduce;

  let w = Math.max(1, window.innerWidth);
  let h = Math.max(1, window.innerHeight);
  let dpr = 1;
  let raf = 0;
  let running = false;
  let lastT = 0;
  let lastCollect = 0;
  let lastTypingAt = 0;
  let dark = isDarkTheme();
  let pal = makePalette(dark);

  let surface: Surface | null = null;
  let flakes: Flake[] = [];
  let landed = 0;
  const powder: Powder[] = [];
  const puffs: Puff[] = [];

  const ptr = {
    x: -9999,
    y: -9999,
    t: 0,
    vx: 0,
    vy: 0,
    activeUntil: 0,
    down: false,
    snowDown: false,
  };

  /* ---------------------------- helpers ---------------------------- */

  const visible = (el: HTMLElement): boolean => {
    try {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      if (r.bottom < 0 || r.top > h || r.right < 0 || r.left > w) return false;
      const cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) !== 0;
    } catch {
      return false;
    }
  };

  const pickComposer = (): HTMLElement | null => {
    const sels = [
      '[data-composer-card]',
      '[data-composer-seat] [class*="_card"]',
      '[class*="_composer"] [class*="_card"]',
      '[class*="_composerHero"] [class*="_card"]',
      '[data-composer-seat]',
    ];
    for (const sel of sels) {
      try {
        const el = document.querySelector(sel) as HTMLElement | null;
        if (el && visible(el) && el.getBoundingClientRect().height >= 36) return el;
      } catch { /* ignore */ }
    }
    try {
      const input = document.querySelector(
        '[data-composer-seat] [contenteditable="true"], [data-composer-seat] textarea, [class*="_composer"] [contenteditable="true"]',
      ) as HTMLElement | null;
      if (input) {
        let el: HTMLElement | null = input;
        for (let i = 0; i < 6 && el; i++) {
          el = el.parentElement;
          if (!el) break;
          if (el.matches('[data-composer-card]')) return el;
          const r = el.getBoundingClientRect();
          if (r.width >= 220 && r.height >= 36 && r.height <= 260 && visible(el)) return el;
        }
      }
    } catch { /* ignore */ }
    return null;
  };

  const radiusOf = (el: HTMLElement, r: DOMRect): number => {
    let radius = 14;
    try {
      const cs = getComputedStyle(el);
      const v = parseFloat(cs.borderTopLeftRadius) || 0;
      if (v > 0) radius = clamp(v, 0, Math.min(r.width, r.height) / 2);
    } catch { /* ignore */ }
    return radius;
  };

  const binsFor = (width: number): number => clamp(Math.round(width / 6), 48, 170);

  const makeSurface = (el: HTMLElement): Surface | null => {
    if (!visible(el)) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 90 || r.height < 18) return null;
    const radius = radiusOf(el, r);
    const bins = binsFor(r.width);
    const maxH = snowDepthFor(r.width);
    const seed = Math.random() * Math.PI * 2;
    const profile = makeProfile(bins, maxH, seed);
    const settle = makeSettle(bins, seed);
    const heights = new Float32Array(bins);
    for (let i = 0; i < bins; i++) heights[i] = profile[i] * 0.02;
    return {
      el,
      x: r.left,
      y: r.top,
      w: r.width,
      h: r.height,
      radius,
      pad: capPadOf(radius),
      bins,
      heights,
      profile,
      settle,
      maxH,
      seed,
      ends: makeEndBanks(bins, maxH, seed),
    };
  };

  const syncSurface = (): void => {
    const el = pickComposer();
    if (!el) {
      surface = null;
      return;
    }
    let r: DOMRect;
    try { r = el.getBoundingClientRect(); } catch { surface = null; return; }
    if (r.width < 90 || r.height < 18) {
      surface = null;
      return;
    }
    if (!surface || surface.el !== el) {
      surface = makeSurface(el);
      return;
    }
    const s = surface;
    s.x = r.left;
    s.y = r.top;
    s.h = r.height;
    s.radius = radiusOf(el, r);
    s.pad = capPadOf(s.radius);

    const widthChanged = Math.abs(r.width - s.w) > 0.75;
    if (widthChanged) {
      const oldHeights = s.heights;
      const oldBins = s.bins;
      const oldMax = s.maxH;
      const newBins = binsFor(r.width);
      const newMax = snowDepthFor(r.width);
      const scale = oldMax > 0.1 ? newMax / oldMax : 1;
      const next = new Float32Array(newBins);
      for (let i = 0; i < newBins; i++) {
        const j = Math.min(oldBins - 1, Math.round((i / Math.max(1, newBins - 1)) * (oldBins - 1)));
        next[i] = (oldHeights[j] ?? 0) * scale;
      }
      s.bins = newBins;
      s.heights = next;
      s.profile = makeProfile(newBins, newMax, s.seed);
      s.settle = makeSettle(newBins, s.seed);
      s.maxH = newMax;
      s.ends = makeEndBanks(newBins, newMax, s.seed);
    } else if (Math.abs(snowDepthFor(r.width) - s.maxH) > 0.25) {
      s.maxH = snowDepthFor(r.width);
      s.profile = makeProfile(s.bins, s.maxH, s.seed);
      s.ends = makeEndBanks(s.bins, s.maxH, s.seed);
    }
    for (let i = 0; i < s.bins; i++) {
      let cap = s.profile[i] ?? 0;
      for (const e of s.ends) cap += e.bankMax * (e.mask[i] ?? 0);
      if ((s.heights[i] ?? 0) > cap) s.heights[i] = cap;
    }
    s.w = r.width;
  };

  const collectSurfaces = (force = false): void => {
    const now = performance.now();
    if (!force && now - lastCollect < 550) return;
    lastCollect = now;
    dark = isDarkTheme();
    pal = makePalette(dark);
    syncSurface();
  };

  const capSpan = (s: Surface): { left: number; right: number; span: number } => {
    // Cover the whole top rim, including the rounded corners.
    const left = s.x;
    const right = s.x + s.w;
    return { left, right, span: Math.max(0, right - left) };
  };

  const cornerRadiusAt = (s: Surface): number =>
    clamp(Number.isFinite(s.radius) ? s.radius : 0, 0, Math.min(s.h * 0.5, s.w * 0.35));

  /**
   * Lower edge of the blanket: flat across the top rim, then hugging the
   * composer's rounded top corners down to the card sides.
   */
  const baseYAt = (s: Surface, x: number): number => {
    const x0 = s.x;
    const x1 = s.x + s.w;
    const top = s.y + 2;
    const r = cornerRadiusAt(s);
    const xi = clamp(x, x0, x1);
    if (r > 0.5) {
      if (xi < x0 + r) {
        const d = x0 + r - xi;
        return top + r - Math.sqrt(Math.max(0, r * r - d * d));
      }
      if (xi > x1 - r) {
        const d = xi - (x1 - r);
        return top + r - Math.sqrt(Math.max(0, r * r - d * d));
      }
    }
    return top;
  };

  const heightAt = (s: Surface, x: number): number => {
    const { left, span } = capSpan(s);
    if (span <= 0) return 0;
    const u = (x - left) / span;
    if (u < 0 || u > 1) return 0;
    const f = clamp(u * (s.bins - 1), 0, s.bins - 1);
    const i = Math.floor(f);
    const t = f - i;
    const a = s.heights[i] ?? 0;
    const b = s.heights[Math.min(s.bins - 1, i + 1)] ?? 0;
    return lerp(a, b, t);
  };

  const bankCapAt = (s: Surface, i: number): number => {
    let v = 0;
    for (const e of s.ends) v += e.bankMax * (e.mask[i] ?? 0);
    return v;
  };

  const capAt = (s: Surface, i: number): number =>
    (s.profile[i] ?? 0) + bankCapAt(s, i);

  const endFill = (s: Surface, e: EndBank): number => {
    let wsum = 0;
    let hsum = 0;
    for (let i = 0; i < s.bins; i++) {
      const m = e.mask[i] ?? 0;
      if (m < 0.12) continue;
      const p = s.profile[i] ?? 0;
      if (p < 0.8) continue;
      wsum += m;
      hsum += m * Math.min(1, (s.heights[i] ?? 0) / p);
    }
    return wsum > 1e-4 ? hsum / wsum : 1;
  };

  // What the shoulder's overhang would be right now, expressed on the same
  // 0..bankMax scale as the heap that can still settle there.  Landing flakes
  // are the only thing that raises it (there is no timer-driven fill).
  const endBankNow = (s: Surface, e: EndBank): number => {
    let wsum = 0;
    let msum = 0;
    let m2 = 0;
    for (let i = 0; i < s.bins; i++) {
      const m = e.mask[i] ?? 0;
      if (m < 0.08) continue;
      const ex = Math.max(0, (s.heights[i] ?? 0) - (s.profile[i] ?? 0));
      wsum += m * ex;
      msum += m;
      m2 += m * m;
    }
    if (msum <= 1e-4 || m2 <= 1e-4) return 0;
    return Math.min(e.bankMax, wsum / m2);
  };

  const resetEndBanks = (s: Surface): void => {
    for (const e of s.ends) {
      e.sliding = 0;
      e.slideTotal = 0;
      e.drop = null;
      e.dust = 0;
    }
  };

  const addSnow = (s: Surface, x: number, amount: number): void => {
    const { left, span } = capSpan(s);
    if (span <= 0) return;
    const center = clamp((x - left) / span, 0, 1) * (s.bins - 1);
    const i0 = Math.max(0, Math.floor(center - 3 * DEPOSIT_SIGMA));
    const i1 = Math.min(s.bins - 1, Math.ceil(center + 3 * DEPOSIT_SIGMA));
    const ci = clamp(Math.round(center), 0, s.bins - 1);
    const drift = 1 + 0.35 * Math.max(s.ends[0].mask[ci] ?? 0, s.ends[1].mask[ci] ?? 0);
    for (let i = i0; i <= i1; i++) {
      const g = Math.exp(-0.5 * ((i - center) / DEPOSIT_SIGMA) ** 2);
      if (g < 0.02) continue;
      const cap = capAt(s, i);
      const h = s.heights[i] ?? 0;
      if (h >= cap) continue;
      const gain = s.settle[i] ?? 1;
      s.heights[i] = Math.min(cap, h + amount * g * gain * drift);
    }
  };

  /**
   * Remove snow around x. `frac` takes a fraction of the local height,
   * `lift` takes a flat thickness (px); the stronger of the two wins.
   * Returns the approximate amount removed (px-height summed).
   */
  const lowerSnow = (s: Surface, x: number, radius: number, frac: number, lift: number): number => {
    const { left, span } = capSpan(s);
    if (span <= 0) return 0;
    const binW = span / Math.max(1, s.bins - 1);
    const center = ((x - left) / span) * (s.bins - 1);
    const sigma = Math.max(1.1, radius / Math.max(0.5, binW));
    const i0 = Math.max(0, Math.floor(center - 3 * sigma));
    const i1 = Math.min(s.bins - 1, Math.ceil(center + 3 * sigma));
    let removed = 0;
    for (let i = i0; i <= i1; i++) {
      const g = Math.exp(-0.5 * ((i - center) / sigma) ** 2);
      if (g < 0.015) continue;
      const h = s.heights[i] ?? 0;
      const take = Math.max(h * frac * g, Math.min(h, lift * g));
      if (take > 0) {
        s.heights[i] = Math.max(0, h - take);
        removed += take;
      }
    }
    return removed;
  };

  /* -------------------------- particles --------------------------- */

  const makeFlake = (randomY = true): Flake => {
    const depth = Math.pow(Math.random(), 1.5);
    // Falling snow mix: more six-armed flakes than before, a small share of
    // tiny snow clods, and mostly fine powder dots in between.
    const roll = Math.random();
    const crystal = roll < 0.28;
    const chunk = !crystal && roll < 0.35;
    const r = crystal
      ? rand(1.9, 2.95)
      : chunk
        ? rand(0.95, 1.65) * (dark ? 1 : 1.06)
        : (0.42 + depth * 0.9 + Math.random() * 0.28) * (dark ? 1 : 1.12);
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -12 - Math.random() * 30,
      r,
      baseVx: (Math.random() - 0.5) * 5,
      // A little quicker than before so the density of visible snowfall reads
      // clearly against the cap it is actually building.
      vy: 13 + depth * 34 + Math.random() * 8,
      swayAmp: 4 + depth * 9,
      swaySpeed: 0.3 + Math.random() * 0.6,
      phase: Math.random() * TAU,
      alpha: clamp(
        (dark ? 0.26 : 0.5) + depth * (dark ? 0.52 : 0.44) + (crystal ? 0.08 : chunk ? 0.04 : 0),
        0,
        0.98,
      ),
      rot: Math.random() * TAU,
      rotSpeed: (Math.random() - 0.5) * 0.5,
      crystal,
      chunk,
      depth,
    };
  };

  const resetFlake = (p: Flake): void => {
    const f = makeFlake(false);
    p.x = Math.random() * w;
    p.y = -8 - Math.random() * 30;
    p.r = f.r;
    p.baseVx = f.baseVx;
    p.vy = f.vy;
    p.swayAmp = f.swayAmp;
    p.swaySpeed = f.swaySpeed;
    p.phase = f.phase;
    p.alpha = f.alpha;
    p.rot = f.rot;
    p.rotSpeed = f.rotSpeed;
    p.crystal = f.crystal;
    p.chunk = f.chunk;
    p.depth = f.depth;
  };

  // Lifted snow mix: fine powder dominates, flakes come next, snow clods stay
  // rare.  A few shining six-armed flakes make the burst read as snow, while
  // the clods break up the silhouette without becoming big clumps.
  const pickLiftedKind = (): 'fine' | 'flake' | 'chunk' => {
    const roll = Math.random();
    if (roll < 0.24) return 'flake';
    if (roll < 0.33) return 'chunk';
    return 'fine';
  };

  const addPowder = (x: number, y: number, count: number, power = 1, spread = 1): void => {
    // More, lighter grains so swept and shaken snow reads as fine powder.
    const n = Math.max(0, Math.round(count * 1.6));
    for (let i = 0; i < n; i++) {
      if (powder.length >= 1100) powder.shift();
      const kind = pickLiftedKind();
      const crystal = kind === 'flake';
      const clump = kind === 'chunk';
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.3 * spread;
      const sp = (26 + Math.random() * 96) * power * (crystal ? 0.82 : clump ? 0.76 : 1);
      powder.push({
        x: x + (Math.random() - 0.5) * 14 * spread,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(ang) * sp + (Math.random() - 0.5) * 28,
        vy: Math.sin(ang) * sp,
        age: 0,
        life: (crystal ? rand(0.7, 1.3) : clump ? rand(0.5, 1.0) : rand(0.45, 0.95)) * 1000,
        r: crystal ? rand(0.85, 1.6) : clump ? rand(0.8, 1.45) : rand(0.34, 0.92),
        spin: Math.random() * TAU,
        vspin: rand(-1.0, 1.0),
        sway: rand(3, 14),
        phase: Math.random() * TAU,
        alpha: rand(0.6, 0.95),
        crystal,
        clump,
        gravity: crystal ? 32 : clump ? 168 : 145,
      });
    }
  };

  const spraySnow = (
    x: number,
    y: number,
    strength: number,
    pointerVx: number,
    pointerVy: number,
    pressed: boolean,
  ): void => {
    const dir = Math.hypot(pointerVx, pointerVy) || 1;
    const dx = pointerVx / dir;
    const dy = pointerVy / dir;
    const power = clamp(strength, 0.15, 1.8);
    const count = clamp(
      Math.round((pressed ? 3.8 : 2.0) + power * (pressed ? 4.4 : 2.6)),
      1,
      13,
    );
    for (let i = 0; i < count; i++) {
      if (powder.length >= 1100) powder.shift();
      const kind = pickLiftedKind();
      const crystal = kind === 'flake';
      const clump = kind === 'chunk';
      // Fine powder first, then flakes; clods are tiny and rare.
      const r = crystal ? rand(0.82, 1.55) : clump ? rand(0.75, 1.4) : rand(0.34, 0.92);
      const side = (Math.random() - 0.5) * (pressed ? 120 : 90);
      const lift = (pressed ? rand(140, 330) : rand(70, 220)) * power * (clump ? 0.86 : 1);
      const blow = (pressed ? 200 : 130) * power;
      powder.push({
        x: x + rand(-5, 5) + dx * rand(0, 8),
        y: y + rand(-2, 1),
        vx: dx * blow + side + (Math.random() - 0.5) * 32,
        vy: -lift + dy * blow * 0.35 + (Math.random() - 0.5) * 44,
        age: 0,
        life: (crystal ? rand(0.65, 1.25) : clump ? rand(0.45, 0.95) : rand(0.42, 0.9)) * 1000,
        r,
        spin: Math.random() * TAU,
        vspin: rand(-2.4, 2.4),
        sway: rand(2, 12),
        phase: Math.random() * TAU,
        alpha: rand(0.62, 0.96),
        crystal,
        clump,
        gravity: crystal ? 36 : clump ? 190 : 218,
      });
    }
  };

  const addPuff = (x: number, y: number, strength = 1, size = 1): void => {
    if (puffs.length >= 40) puffs.shift();
    puffs.push({
      x,
      y,
      vx: rand(-16, 16) * strength,
      vy: rand(-24, -7) * strength,
      age: 0,
      life: rand(0.45, 0.85) * 1000,
      r: rand(7, 15) * size,
      alpha: 0.30 * strength,
    });
  };

  // Bigger soft clumps released when the blanket is swept by hand: a whole
  // flake of compacted snow lets go, slides down over the composer and fades.
  const addSweepChunk = (x: number, y: number, vx: number, vy: number, size = 1): void => {
    if (powder.length >= 1100) powder.shift();
    powder.push({
      x,
      y,
      vx,
      vy,
      age: 0,
      life: rand(0.85, 1.55) * 1000,
      r: rand(2.2, 5.0) * size,
      spin: Math.random() * TAU,
      vspin: rand(-2.6, 2.6),
      sway: rand(2, 9),
      phase: Math.random() * TAU,
      alpha: rand(0.74, 0.96),
      crystal: false,
      clump: true,
      gravity: rand(380, 520),
    });
  };

  const typingLift = (x: number, power = 1): void => {
    const s = surface;
    if (!s) return;
    const top = baseYAt(s, x) - heightAt(s, x);
    // Each keystroke should visibly shake snow loose: a wider, deeper dent and
    // a generous puff of fine grains (users asked for a stronger typing kick).
    lowerSnow(s, x, 27, 0.072 * power, 2.6 * power);
    addPowder(x + rand(-14, 14), top + 1, 7 + Math.floor(Math.random() * 6), 1.18 * power, 1.0);
    if (Math.random() < 0.85) addPuff(x + rand(-12, 12), top, 0.72 * power, 0.95);
  };

  const whoosh = (s: Surface, x: number): void => {
    const { left, right, span } = capSpan(s);
    if (span <= 0) return;
    let any = 0;
    for (let i = 0; i < s.bins; i++) {
      const u = i / Math.max(1, s.bins - 1);
      const h = s.heights[i] ?? 0;
      const wave = clamp(
        0.56 + 0.20 * Math.sin(u * 8.7 + s.seed * 1.3) + 0.10 * Math.sin(u * 19 + s.seed),
        0.32,
        0.86,
      );
      const take = h * wave;
      if (take > 0) {
        s.heights[i] = Math.max(0, h - take);
        any += take;
      }
    }
    resetEndBanks(s);
    if (any < 0.2) return;
    const n = clamp(Math.floor(span / 58), 8, 16);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n + rand(-0.025, 0.025);
      const px = left + clamp(u, 0.02, 0.98) * span;
      const top = baseYAt(s, px) - heightAt(s, px);
      addPowder(px, top + 1, 4 + Math.floor(Math.random() * 4), 1.35, 1.25);
      if (k % 2 === 0) addPuff(px, top + 2, 0.9, 1.2);
    }
    const cx = clamp(x, left + 20, right - 20);
    for (let k = 0; k < 7; k++) {
      const px = clamp(cx + rand(-170, 170), left + 8, right - 8);
      addPowder(px, baseYAt(s, px) - heightAt(s, px) + 1, 3, 1.75, 2.0);
    }
    addPuff(cx, s.y, 1.15, 1.7);
  };

  /* ---------------------------- drawing ---------------------------- */

  const drawCaps = (t: number): void => {
    const s = surface;
    if (!s) return;
    const { span } = capSpan(s);
    if (span < 40 || s.h < 12) return;
    if (s.y + 4 < 0 || s.y - s.maxH > h + 4) return;

    const r = cornerRadiusAt(s);
    const xL = s.x - 1.8;
    const xR = s.x + s.w + 1.8;
    // Round lip at each end.  A real snow slab thins gently and then wraps the
    // rounded corner with a soft blunt lip instead of a sharp rectangle.
    const rr = clamp(Math.min(s.maxH * 0.30, r * 0.72 + 2), 5, 16);
    const topX0 = xL + rr;
    const topX1 = xR - rr;
    const N = clamp(Math.round((topX1 - topX0) / 3.5), 72, 320);
    const pts: { x: number; y: number }[] = new Array(N + 1);
    let maxNow = 0;
    let minTop = s.y + 2;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = topX0 + u * (topX1 - topX0);
      const xi = clamp(x, s.x + 0.5, s.x + s.w - 0.5);
      let hh = heightAt(s, xi);
      hh *= 1 + 0.012 * Math.sin(u * 57 + s.seed * 3.1) + 0.006 * Math.sin(u * 97 + s.seed);
      if (hh < 0) hh = 0;
      if (hh > maxNow) maxNow = hh;
      const y = baseYAt(s, x) - hh;
      if (y < minTop) minTop = y;
      pts[i] = { x, y };
    }
    if (maxNow < 0.35) return;

    const baseL = baseYAt(s, s.x);
    const baseR = baseYAt(s, s.x + s.w);
    const bottomEdge = s.y + 2 + r;

    const traceBody = (): void => {
      const p0 = pts[0];
      const pN = pts[N];
      ctx.beginPath();
      ctx.moveTo(xL, baseL);
      ctx.lineTo(xL, p0.y + rr);
      ctx.quadraticCurveTo(xL, p0.y, p0.x, p0.y);
      for (let i = 1; i <= N; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.quadraticCurveTo(xR, pN.y, xR, pN.y + rr);
      ctx.lineTo(xR, baseR);
      // Bottom edge follows the composer rim and its rounded top corners.
      const M = clamp(Math.round(s.w / 4), 36, 220);
      for (let i = M; i >= 0; i--) {
        const x = s.x + (i / M) * s.w;
        ctx.lineTo(x, baseYAt(s, x));
      }
      ctx.closePath();
    };

    const traceTop = (): void => {
      const p0 = pts[0];
      const pN = pts[N];
      ctx.beginPath();
      ctx.moveTo(xL, p0.y + rr);
      ctx.quadraticCurveTo(xL, p0.y, p0.x, p0.y);
      for (let i = 1; i <= N; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.quadraticCurveTo(xR, pN.y, xR, pN.y + rr);
    };

    const grad = ctx.createLinearGradient(0, minTop, 0, bottomEdge + 1);
    grad.addColorStop(0, pal.capTop);
    grad.addColorStop(0.58, pal.capMid);
    grad.addColorStop(1, pal.capBot);

    // Soft shadow cast on the card below the snow + main body.
    ctx.save();
    traceBody();
    ctx.shadowColor = pal.capShadow;
    ctx.shadowBlur = 13;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Cool inner shading toward the lower rim: gives the slab volume and
    // makes the corner wrap read as snow sitting on the rounded card.
    ctx.save();
    traceBody();
    ctx.clip();
    const inner = ctx.createLinearGradient(0, minTop, 0, bottomEdge + 2);
    inner.addColorStop(0, 'rgba(255,255,255,0)');
    inner.addColorStop(0.62, 'rgba(255,255,255,0)');
    inner.addColorStop(1, pal.capDeep);
    ctx.globalAlpha = dark ? 0.46 : 0.48;
    ctx.fillStyle = inner;
    ctx.fillRect(xL - 4, minTop - 4, xR - xL + 8, bottomEdge - minTop + 10);

    // Fine snow grain, clipped to the slab.
    const grain = snowGrain(dark);
    if (grain) {
      ctx.globalAlpha = dark ? 0.62 : 0.55;
      ctx.fillStyle = grain;
      ctx.fillRect(xL - 4, minTop - 4, xR - xL + 8, bottomEdge - minTop + 10);
    }
    ctx.restore();

    // Soft cool contour, then the crisp highlight along the top lip.  The
    // light theme uses a hint of blue so the cap stays readable on white.
    ctx.save();
    traceTop();
    ctx.strokeStyle = dark ? 'rgba(178,208,235,0.16)' : 'rgba(74,112,156,0.34)';
    ctx.lineWidth = dark ? 2.2 : 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = pal.capEdge;
    ctx.lineWidth = 1.05;
    ctx.globalAlpha = dark ? 0.9 : 0.82;
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  const drawFlake = (p: Flake, t: number): void => {
    const tw = 0.86 + 0.14 * Math.sin(t * 0.0009 + p.phase);
    const a = clamp(p.alpha * tw, 0, 1);
    if (p.crystal) {
      ctx.globalAlpha = a * (dark ? 0.16 : 0.30);
      ctx.fillStyle = `rgb(${pal.glow})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (dark ? 2.4 : 2.65), 0, TAU);
      ctx.fill();

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = a * (dark ? 0.78 : 0.9);
      ctx.strokeStyle = dark ? 'rgba(233,244,255,1)' : `rgb(${pal.crystal})`;
      ctx.lineWidth = dark ? 0.72 : 0.86;
      ctx.lineCap = 'round';
      const L = p.r * 1.7;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const dx = Math.cos(ang) * L;
        const dy = Math.sin(ang) * L;
        ctx.moveTo(0, 0);
        ctx.lineTo(dx, dy);
        const bx = dx * 0.58;
        const by = dy * 0.58;
        const bl = L * 0.3;
        for (const side of [-1, 1]) {
          const ba = ang + side * 0.9;
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(ba) * bl, by + Math.sin(ba) * bl);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = a * 0.95;
      ctx.fillStyle = dark ? '#ffffff' : `rgb(${pal.core})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.55, p.r * 0.27), 0, TAU);
      ctx.fill();
      ctx.restore();
    } else if (p.chunk) {
      // A tiny, soft snow clod drifting down: irregular pale body with a
      // cool shadow and a small lit crown; small enough to read as a fleck.
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = a * (dark ? 0.18 : 0.34);
      ctx.fillStyle = `rgb(${pal.glow})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 2.0, p.r * 1.55, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a * (dark ? 0.92 : 0.82);
      ctx.fillStyle = dark ? 'rgb(242,249,255)' : 'rgb(150,192,236)';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.14, p.r * 0.86, 0.28, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a * 0.5;
      ctx.fillStyle = dark ? 'rgb(196,221,245)' : `rgb(${pal.crystal})`;
      ctx.beginPath();
      ctx.ellipse(p.r * 0.2, p.r * 0.28, p.r * 0.68, p.r * 0.48, 0.28, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = dark ? '#ffffff' : 'rgb(116,162,220)';
      ctx.beginPath();
      ctx.ellipse(-p.r * 0.28, -p.r * 0.25, p.r * 0.36, p.r * 0.24, -0.3, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.globalAlpha = a * (dark ? 0.20 : 0.42);
      ctx.fillStyle = `rgb(${pal.glow})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (dark ? 2.3 : 2.85), 0, TAU);
      ctx.fill();

      if (!dark) {
        ctx.globalAlpha = a * 0.44;
        ctx.strokeStyle = `rgb(${pal.glow})`;
        ctx.lineWidth = 0.62;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.85, p.r * 1.14), 0, TAU);
        ctx.stroke();
      }

      ctx.globalAlpha = a * 0.98;
      ctx.fillStyle = `rgb(${pal.core})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.45, p.r * (dark ? 0.8 : 1.0)), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const drawPowder = (): void => {
    for (const q of powder) {
      const k = 1 - q.age / q.life;
      if (k <= 0) continue;
      const a = q.alpha * Math.pow(k, 0.8) * Math.min(1, q.age / 40);
      if (q.clump) {
        // A little clod of pushed snow: powder-blue body + soft highlight.
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.spin * 0.5);
        ctx.globalAlpha = a * 0.30;
        ctx.fillStyle = `rgb(${pal.glow})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, q.r * 2.05, q.r * 1.75, 0, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = a * (dark ? 0.94 : 0.84);
        ctx.fillStyle = dark ? 'rgb(244,250,255)' : 'rgb(148,190,236)';
        ctx.beginPath();
        ctx.ellipse(0, 0, q.r * 1.15, q.r * 0.92, 0.25, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = a * 0.46;
        ctx.fillStyle = `rgb(${pal.crystal})`;
        ctx.beginPath();
        ctx.ellipse(q.r * 0.22, q.r * 0.28, q.r * 0.72, q.r * 0.56, 0.25, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = dark ? 'rgb(255,255,255)' : 'rgb(112,160,220)';
        ctx.beginPath();
        ctx.ellipse(-q.r * 0.3, -q.r * 0.3, q.r * 0.42, q.r * 0.3, -0.3, 0, TAU);
        ctx.fill();
        ctx.restore();
        continue;
      }
      if (q.crystal) {
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.spin);
        ctx.globalAlpha = a * 0.75;
        ctx.strokeStyle = dark ? 'rgba(232,244,255,1)' : `rgb(${pal.crystal})`;
        ctx.lineWidth = 0.55;
        ctx.lineCap = 'round';
        const L = q.r * 1.55;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const angled = (i * Math.PI) / 3;
          const dx = Math.cos(angled) * L;
          const dy = Math.sin(angled) * L;
          ctx.moveTo(-dx, -dy);
          ctx.lineTo(dx, dy);
        }
        ctx.stroke();
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = dark ? '#ffffff' : `rgb(${pal.core})`;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0.45, q.r * 0.28), 0, TAU);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.globalAlpha = a * (dark ? 0.16 : 0.42);
        ctx.fillStyle = `rgb(${pal.glow})`;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r * (dark ? 2.2 : 2.7), 0, TAU);
        ctx.fill();
        ctx.globalAlpha = a * 0.97;
        ctx.fillStyle = `rgb(${pal.core})`;
        ctx.beginPath();
        ctx.arc(q.x, q.y, Math.max(0.38, q.r * (dark ? 0.88 : 1.0)), 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  const drawPuffs = (): void => {
    for (const p of puffs) {
      const k = 1 - p.age / p.life;
      if (k <= 0) continue;
      const a = Math.pow(k, 1.2) * p.alpha * (dark ? 1 : 1.55);
      const r = p.r * (1 + (1 - k) * 2.2);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(1, r));
      g.addColorStop(0, rgba(`${pal.mist[0]},${pal.mist[1]},${pal.mist[2]}`, a));
      g.addColorStop(0.55, rgba(`${pal.mist[0]},${pal.mist[1]},${pal.mist[2]}`, a * 0.42));
      g.addColorStop(1, rgba(`${pal.mist[0]},${pal.mist[1]},${pal.mist[2]}`, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fill();
    }
  };

  const drawScene = (t: number): void => {
    ctx.clearRect(0, 0, w, h);
    drawCaps(t);
    for (const p of flakes) drawFlake(p, t);
    drawPowder();
    drawPuffs();
  };

  /* ---------------------------- updates ---------------------------- */

  const shedEndSnow = (s: Surface, e: EndBank): void => {
    const dir = e.side;
    const edgeX = dir < 0 ? s.x : s.x + s.w;
    const n = 2 + (Math.random() < 0.45 ? 1 : 0);
    for (let j = 0; j < n; j++) {
      if (powder.length >= 1100) powder.shift();
      const roll = Math.random();
      const crystal = roll > 0.985;
      const clump = !crystal && roll > 0.66;
      // A thin ribbon along the outer shoulder lets go and slides off the
      // corner; emit from the outside 5% of the drift, biased outward.
      const inward = Math.random() * Math.min(46, s.w * 0.055);
      const x = edgeX - dir * inward;
      const top = baseYAt(s, x) - heightAt(s, x) + 1;
      powder.push({
        x: x + rand(-3, 3),
        y: top + rand(-1, 2),
        vx: dir * rand(2, 16) + rand(-5, 5),
        vy: rand(-18, 8) + (clump ? 4 : 0),
        age: 0,
        life: (clump ? rand(0.55, 1.05) : rand(0.45, 0.9)) * 1000,
        r: crystal ? rand(0.75, 1.25) : clump ? rand(0.8, 1.55) : rand(0.34, 0.9),
        spin: Math.random() * TAU,
        vspin: rand(-2.4, 2.4),
        sway: rand(3, 12),
        phase: Math.random() * TAU,
        alpha: rand(0.6, 0.95),
        crystal,
        clump,
        gravity: crystal ? 40 : clump ? 220 : 175,
      });
    }
    if (Math.random() < 0.18) {
      addPuff(
        edgeX - dir * rand(0, 10),
        s.y + cornerRadiusAt(s) + rand(0, 8),
        0.42,
        0.85,
      );
    }
  };

  const startEndSlide = (s: Surface, e: EndBank): void => {
    const drop = new Float32Array(s.bins);
    for (let i = 0; i < s.bins; i++) {
      const m = e.mask[i] ?? 0;
      if (m < 0.012) continue;
      const base = s.profile[i] ?? 0;
      const h = s.heights[i] ?? 0;
      const extra = Math.max(0, h - base);
      // Remove the whole unstable overhang and shave a small bite out of the
      // rounded shoulder underneath so the end visibly slumps, then regrows.
      drop[i] = Math.min(h, extra * 0.95 + base * 0.12 * m);
    }
    e.drop = drop;
    e.slideTotal = END_SLIDE_MS;
    e.sliding = END_SLIDE_MS;
    e.dust = 30;
    e.slides++;
    const x = e.side < 0 ? s.x + 7 : s.x + s.w - 7;
    addPuff(x, baseYAt(s, x) - heightAt(s, x) + 1, 0.48, 0.9);
  };

  const updateSnow = (dt: number): void => {
    const s = surface;
    if (!s) return;
    // No hidden uniform growth any more: flakes landing on the cap are the
    // only source of new snow.  Only the two end heaps are allowed to slump;
    // the middle of the blanket never slides.
    for (const e of s.ends) {
      if (e.sliding > 0) continue;
      if (endFill(s, e) < END_FILL_SLIDE_AT) continue;
      if (endBankNow(s, e) < e.bankMax * END_BANK_SLIDE_AT) continue;
      startEndSlide(s, e);
    }

    for (const e of s.ends) {
      if (e.sliding <= 0 || !e.drop) continue;
      const step = Math.min(dt, e.sliding);
      const k = step / Math.max(1, e.slideTotal);
      for (let i = 0; i < s.bins; i++) {
        const d = e.drop[i] ?? 0;
        if (d > 0) s.heights[i] = Math.max(0, (s.heights[i] ?? 0) - d * k);
      }
      e.sliding -= step;
      e.dust += step;
      while (e.dust >= 72) {
        e.dust -= 72;
        shedEndSnow(s, e);
      }
      if (e.sliding <= 0) {
        e.sliding = 0;
        e.drop = null;
        e.dust = 0;
      }
    }
  };

  const updateFlakes = (dt: number, t: number): void => {
    const sec = dt / 1000;
    const now = performance.now();
    const windFade = clamp((ptr.activeUntil - now) / 150, 0, 1);
    for (let i = 0; i < flakes.length; i++) {
      const p = flakes[i];
      const prevY = p.y;
      p.y += p.vy * sec;
      p.x += (p.baseVx + Math.sin(t * 0.001 * p.swaySpeed + p.phase) * p.swayAmp) * sec;
      if (windFade > 0) {
        const dx = p.x - ptr.x;
        const dy = p.y - ptr.y;
        const d = Math.hypot(dx, dy);
        const R = 130;
        if (d < R) {
          const wgt = (1 - d / R) * windFade;
          p.x += ptr.vx * wgt * 0.85 * sec;
          p.y += ptr.vy * wgt * 0.85 * sec;
        }
      }
      p.rot += p.rotSpeed * sec;

      if (p.x < -16) p.x = w + 14;
      else if (p.x > w + 16) p.x = -14;

      if (p.y > h + 20) {
        resetFlake(p);
        continue;
      }
      if (p.y < prevY && ptr.activeUntil < now) continue;

      const s = surface;
      if (s && p.y >= prevY) {
        const { left, span } = capSpan(s);
        if (span > 0 && p.x >= left && p.x <= left + span) {
          const top = baseYAt(s, p.x) - heightAt(s, p.x);
          if (prevY <= top + 1 && p.y >= top) {
            const amount =
              2.2 + p.depth * 6.6 + (p.crystal ? 2.0 : p.chunk ? 1.5 : 0);
            addSnow(s, p.x, amount);
            landed++;
            if (Math.random() < 0.34) {
              addPowder(p.x + rand(-4, 4), top, 0.55, 0.55, 0.45);
            }
            resetFlake(p);
            continue;
          }
        }
      }
    }
  };

  const updatePowder = (dt: number): void => {
    const sec = dt / 1000;
    for (let i = powder.length - 1; i >= 0; i--) {
      const q = powder[i];
      q.age += dt;
      if (q.age >= q.life || q.y > h + 30 || q.x < -40 || q.x > w + 40) {
        powder.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-sec * (q.crystal ? 1.2 : q.clump ? 1.7 : 1.35));
      q.vx *= drag;
      q.vy = (q.vy + q.gravity * sec) * drag;
      q.x += (q.vx + Math.sin(q.age * 4 + q.phase) * q.sway) * sec;
      q.y += q.vy * sec;
      q.spin += q.vspin * sec;
    }
  };

  const updatePuffs = (dt: number): void => {
    const sec = dt / 1000;
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.age += dt;
      if (p.age >= p.life) {
        puffs.splice(i, 1);
        continue;
      }
      p.x += p.vx * sec;
      p.y += p.vy * sec;
      p.vx *= Math.exp(-sec * 1.4);
      p.vy *= Math.exp(-sec * 1.0);
    }
  };

  /* ------------------------- pointer / typing ---------------------- */

  /**
   * Where a pointer point sits relative to the snow pile. `w` fades from
   * 1 inside / touching the pile to 0 about 38px above it so a cursor
   * sweep throws a wind wake instead of teleporting snow away.
   */
  const contactInfo = (
    s: Surface,
    px: number,
    py: number,
  ): { h: number; top: number; w: number } | null => {
    const { left, span } = capSpan(s);
    if (span <= 0 || px < left - 14 || px > left + span + 14) return null;
    const h = heightAt(s, px);
    if (h < 0.35) return null;
    const base = baseYAt(s, px);
    if (py > base + 6) return null;
    const top = base - h;
    const above = top - py;
    if (above > 38) return null;
    const w = above <= 0 ? 1 : 1 - smoothstep(0, 38, above);
    return { h, top, w };
  };

  const pushSnow = (
    s: Surface,
    sx: number,
    sy: number,
    pointerVx: number,
    pointerVy: number,
    pressed: boolean,
  ): void => {
    const c = contactInfo(s, sx, sy);
    if (!c) return;
    const speed = Math.hypot(pointerVx, pointerVy);
    const rate = clamp(speed / 820, pressed ? 0.22 : 0.12, 1.5);
    const strength = c.w * (pressed ? 0.75 + rate * 1.25 : 0.34 + rate * 1.1);
    if (strength <= 0.02) return;
    const frac = (pressed ? 0.058 : 0.023) * strength;
    const lift = (pressed ? 0.034 : 0.026) * strength;
    const removed = lowerSnow(s, sx, pressed ? 12 : 16, frac, lift);
    if (removed <= 0.0005) return;
    spraySnow(sx, c.top + rand(-1.5, 2), strength, pointerVx, pointerVy, pressed);
    if (Math.random() < (pressed ? 0.14 : 0.05) + strength * 0.12) {
      addPuff(sx, c.top + 1, 0.45 + strength * 0.55, pressed ? 1.05 : 0.85);
    }
  };

  const sweepSnow = (
    s: Surface,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    pointerVx: number,
    pointerVy: number,
    pressed: boolean,
  ): void => {
    let dx = x1 - x0;
    let dy = y1 - y0;
    let dist = Math.hypot(dx, dy);
    if (dist < 0.7) return;
    // A jump (pointer re-entering, page change) should not carve a swath
    // across the whole window — only work with the tail of the segment.
    if (dist > 260) {
      const k = 220 / dist;
      x0 = x1 - dx * k;
      y0 = y1 - dy * k;
      dist = 220;
      dx = x1 - x0;
      dy = y1 - y0;
    }
    const steps = Math.max(1, Math.ceil(dist / 6));
    if (!pressed) {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        pushSnow(s, x0 + dx * t, y0 + dy * t, pointerVx, pointerVy, false);
      }
      return;
    }

    // Pressed drag: like brushing the snow off a railing.  The stroke keeps a
    // very thin base rim (so the input never looks naked), throws fine powder
    // and lets compacted clumps slide down in front of the composer.  It
    // refills later from the same falling snow as the rest of the blanket.
    let leftX = Infinity;
    let rightX = -Infinity;
    let topSum = 0;
    let topCount = 0;
    let removed = 0;
    const yLo = s.y - s.maxH - 40;
    const yHi = s.y + cornerRadiusAt(s) + 14;
    const binW = s.w / Math.max(1, s.bins - 1);
    const sigma = Math.max(1.2, 13 / Math.max(0.5, binW));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      if (py < yLo || py > yHi) continue;
      if (px < s.x - 10 || px > s.x + s.w + 10) continue;
      const hBefore = heightAt(s, px);
      if (hBefore < 0.4) continue;
      topSum += baseYAt(s, px) - hBefore;
      topCount++;
      if (px < leftX) leftX = px;
      if (px > rightX) rightX = px;
      const xi = clamp((px - s.x) / s.w, 0, 1) * (s.bins - 1);
      const i0 = Math.max(0, Math.floor(xi - 3 * sigma));
      const i1 = Math.min(s.bins - 1, Math.ceil(xi + 3 * sigma));
      for (let j = i0; j <= i1; j++) {
        const g = Math.exp(-0.5 * ((j - xi) / sigma) ** 2);
        if (g < 0.015) continue;
        const h = s.heights[j] ?? 0;
        const rim = (s.profile[j] ?? 0) * 0.085;
        const excess = h - rim;
        if (excess <= 0) continue;
        const take = Math.max(excess * 0.62 * g, Math.min(excess, 4.2 * g));
        if (take > 0) {
          s.heights[j] = h - take;
          removed += take;
        }
      }
    }
    if (!(removed > 0.15) || !Number.isFinite(leftX)) return;
    const cx = (leftX + rightX) / 2;
    const cy = topSum / Math.max(1, topCount);
    const power = clamp(0.75 + removed / 42, 0.75, 1.8);
    spraySnow(cx, cy + 2, power, pointerVx, pointerVy, true);
    addPowder(cx + rand(-18, 18), cy + 1, 4 + Math.min(10, Math.round(removed / 12)), 0.95 + power * 0.1, 1.35);
    if (Math.random() < 0.8) addPuff(cx + rand(-24, 24), cy + 1, 0.55 * power, 1.15);
    const nBig = clamp(Math.round(removed / 55), 1, 5);
    for (let k = 0; k < nBig; k++) {
      const px = clamp(lerp(leftX, rightX, (k + Math.random()) / Math.max(1, nBig)), s.x + 5, s.x + s.w - 5);
      const topNow = baseYAt(s, px) - heightAt(s, px);
      addSweepChunk(
        px + rand(-3, 3),
        topNow + rand(1, 5),
        pointerVx * rand(0.08, 0.2) + rand(-22, 22),
        rand(-55, 8),
        rand(0.85, 1.15),
      );
    }
    return;
  };

  const editableInside = (target: EventTarget | null): HTMLElement | null => {
    const el = target instanceof Element ? target : null;
    if (!el) return null;
    const ed = el.closest(
      'textarea, input, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"], [contenteditable]',
    ) as HTMLElement | null;
    if (ed) return ed;
    const active = document.activeElement as HTMLElement | null;
    if (active && active.isContentEditable) return active;
    return null;
  };

  const targetInComposer = (target: EventTarget | null): Surface | null => {
    if (!surface || !surface.el.isConnected) collectSurfaces(true);
    const s = surface;
    const el = target instanceof Element ? target : null;
    if (!s || !el) return null;
    if (s.el === el || s.el.contains(el)) return s;
    return null;
  };

  const caretX = (card: HTMLElement): number => {
    const r = card.getBoundingClientRect();
    const left = r.left + 18;
    const right = r.right - 18;
    try {
      const active = document.activeElement as HTMLElement | null;
      if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) {
        const er = active.getBoundingClientRect();
        const val = (active as HTMLTextAreaElement).value ?? '';
        const pos = (active as HTMLTextAreaElement).selectionStart ?? val.length;
        const cx = er.left + 12 + Math.min(Math.max(0, er.width - 24), pos * 7.6);
        if (cx >= left && cx <= right) return cx;
      }
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const host = range.startContainer;
        const inside =
          host === card ||
          (host.nodeType === 1
            ? card.contains(host as Node)
            : !!(host.parentElement && card.contains(host.parentElement)));
        if (inside) {
          const rr = range.getBoundingClientRect();
          let cx = rr.left;
          const rects = range.getClientRects();
          if ((!cx || cx < 1) && rects.length > 0) {
            const last = rects[rects.length - 1];
            cx = last.left + last.width;
          }
          if (cx >= left && cx <= right) return cx;
        }
      }
      const active2 = document.activeElement as HTMLElement | null;
      if (active2 && card.contains(active2)) {
        const er = active2.getBoundingClientRect();
        const text = active2.textContent ?? '';
        const cx = er.left + 12 + Math.min(Math.max(0, er.width - 24), text.length * 7.2);
        if (cx >= left && cx <= right) return cx;
      }
    } catch { /* ignore */ }
    return left + (right - left) * 0.34;
  };

  // A plain click no longer digs a pit: only pointer *motion* removes
  // snow, throwing it up as powder. Selectstart is suppressed only while
  // a press that began in the snow zone is dragging, so clicks underneath
  // still behave normally.
  window.addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      if (!enabled || reduce) return;
      const now = performance.now();
      const ox = ptr.x;
      const oy = ptr.y;
      const ot = ptr.t;
      if (ot > 0) {
        const dt0 = now - ot;
        if (dt0 > 0 && dt0 < 220) {
          const ivx = clamp(((e.clientX - ox) / dt0) * 1000, -1600, 1600);
          const ivy = clamp(((e.clientY - oy) / dt0) * 1000, -1600, 1600);
          ptr.vx += (ivx - ptr.vx) * 0.45;
          ptr.vy += (ivy - ptr.vy) * 0.45;
        } else {
          ptr.vx = 0;
          ptr.vy = 0;
        }
      }
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.t = now;
      const speed = Math.hypot(ptr.vx, ptr.vy);
      if (speed > 25) ptr.activeUntil = now + 140;
      const s = surface;
      if (!s || ot <= 0) return;
      const dt = now - ot;
      if (dt <= 0 || dt > 240) return;
      if (Math.min(oy, ptr.y) > s.y + cornerRadiusAt(s) + 8 || Math.max(oy, ptr.y) < s.y - s.maxH - 42) return;
      if (Math.max(ox, ptr.x) < s.x - 16 || Math.min(ox, ptr.x) > s.x + s.w + 16) return;
      const pressed = ptr.down || (e.buttons & 1) === 1;
      sweepSnow(s, ox, oy, ptr.x, ptr.y, ptr.vx, ptr.vy, pressed);
    },
    { capture: true, passive: true },
  );

  window.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      if (!enabled || reduce || e.button !== 0) return;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.t = performance.now();
      ptr.down = true;
      const s = surface;
      ptr.snowDown = !!(s && contactInfo(s, e.clientX, e.clientY));
    },
    { capture: true, passive: true },
  );

  const endPointer = (): void => {
    ptr.down = false;
    ptr.snowDown = false;
    ptr.t = 0;
  };
  window.addEventListener('pointerup', endPointer, { capture: true, passive: true });
  window.addEventListener('pointercancel', endPointer, { capture: true, passive: true });
  window.addEventListener('blur', () => {
    ptr.down = false;
    ptr.snowDown = false;
    ptr.vx = 0;
    ptr.vy = 0;
    ptr.activeUntil = 0;
    ptr.t = 0;
  });

  document.addEventListener(
    'selectstart',
    (e: Event) => {
      if (enabled && !reduce && ptr.down && ptr.snowDown) e.preventDefault();
    },
    true,
  );

  document.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      if (!enabled || reduce) return;
      const s = targetInComposer(e.target);
      if (!s) return;
      if (!editableInside(e.target)) return;
      if (e.isComposing || e.key === 'Process' || e.key === 'Unidentified') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const now = performance.now();
      if (e.key === 'Enter' && !e.shiftKey) {
        if (now - lastTypingAt < 16) return;
        lastTypingAt = now;
        whoosh(s, caretX(s.el));
        return;
      }
      if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') {
        if (now - lastTypingAt < 14) return;
        lastTypingAt = now;
        typingLift(caretX(s.el), 1.2);
      }
    },
    true,
  );

  document.addEventListener(
    'input',
    (e: Event) => {
      if (!enabled || reduce) return;
      const s = targetInComposer(e.target);
      if (!s) return;
      if (!editableInside(e.target)) return;
      if ((e as InputEvent).isComposing) return;
      const now = performance.now();
      if (now - lastTypingAt < 45) return;
      lastTypingAt = now;
      typingLift(caretX(s.el), 1.05);
    },
    true,
  );

  document.addEventListener(
    'compositionend',
    (e: CompositionEvent) => {
      if (!enabled || reduce) return;
      const s = targetInComposer(e.target);
      if (!s) return;
      const now = performance.now();
      if (now - lastTypingAt < 45) return;
      lastTypingAt = now;
      typingLift(caretX(s.el), 1.1);
    },
    true,
  );

  window.addEventListener(
    'click',
    (e: MouseEvent) => {
      if (!enabled || reduce) return;
      const s = surface;
      if (!s) return;
      const el = e.target instanceof Element ? e.target : null;
      if (!el || !s.el.contains(el)) return;
      const b = el.closest('button,[role="button"]') as HTMLElement | null;
      if (!b) return;
      const label = (
        (b.getAttribute('aria-label') ?? '') +
        ' ' +
        (b.getAttribute('title') ?? '') +
        ' ' +
        (b.getAttribute('data-testid') ?? '') +
        ' ' +
        (b.textContent ?? '')
      ).toLowerCase();
      if (!/send|发送/.test(label)) return;
      whoosh(s, caretX(s.el));
    },
    true,
  );

  /* -------------------------- resize / loop ------------------------ */

  const resize = (): void => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, window.innerWidth);
    h = Math.max(1, window.innerHeight);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = clamp(Math.round((w * h) / 12000), 52, 180);
    if (flakes.length < target) {
      while (flakes.length < target) flakes.push(makeFlake(true));
    } else if (flakes.length > target) {
      flakes.length = target;
    }
    for (const p of flakes) {
      if (p.x > w + 16) p.x = Math.random() * w;
      if (p.y > h + 20) p.y = Math.random() * h;
    }
    lastCollect = 0;
  };

  const snapSnowFull = (): void => {
    const s = surface;
    if (!s) return;
    for (let i = 0; i < s.bins; i++) s.heights[i] = s.profile[i];
    resetEndBanks(s);
  };

  const frame = (t: number): void => {
    if (!running) return;
    const dt = Math.min(50, lastT ? t - lastT : 16);
    lastT = t;
    collectSurfaces(false);
    updateSnow(dt);
    updateFlakes(dt, t);
    updatePowder(dt);
    updatePuffs(dt);
    drawScene(t);
    raf = window.requestAnimationFrame(frame);
  };

  const drawStatic = (): void => {
    collectSurfaces(true);
    if (reduce) snapSnowFull();
    drawScene(performance.now());
  };

  const start = (): void => {
    if (running || !enabled || reduce) return;
    running = true;
    lastT = 0;
    raf = window.requestAnimationFrame(frame);
  };

  const stop = (): void => {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    ctx.clearRect(0, 0, w, h);
  };

  const notify = (): void => {
    try {
      window.dispatchEvent(new CustomEvent('dsh-frostbloom-snow-change', { detail: { enabled } }));
    } catch { /* ignore */ }
  };

  const apply = (): void => {
    if (!enabled) {
      stop();
      notify();
      return;
    }
    resize();
    collectSurfaces(true);
    if (reduce) {
      stop();
      snapSnowFull();
      drawStatic();
    } else {
      start();
    }
    notify();
  };

  const snowController: SnowController = {
    isEnabled: () => enabled,
    setEnabled: (on: boolean) => {
      if (enabled === on) return;
      enabled = on;
      try { localStorage.setItem(SNOW_KEY, enabled ? 'on' : 'off'); } catch { /* ignore */ }
      if (enabled && surface) {
        for (let i = 0; i < surface.bins; i++) surface.heights[i] = surface.profile[i] * 0.02;
        resetEndBanks(surface);
      }
      if (!enabled) {
        powder.length = 0;
        puffs.length = 0;
      }
      apply();
    },
    toggle: () => snowController.setEnabled(!enabled),
  };
  win.__dshBloomSnowController = snowController;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
      return;
    }
    if (!enabled) return;
    if (reduce) drawStatic();
    else start();
  });

  window.addEventListener(
    'resize',
    () => {
      resize();
      if (!enabled) return;
      if (reduce) drawStatic();
      else collectSurfaces(true);
    },
    { passive: true },
  );

  window.addEventListener('dsh-frostbloom-variant-change', () => {
    lastCollect = 0;
    if (!enabled) return;
    if (reduce) drawStatic();
  });

  resize();
  collectSurfaces(true);
  apply();

  win.__dshBloomSnowV5 = {
    state: () => {
      const s = surface;
      let total = 0;
      let peak = 0;
      if (s) {
        for (const h of s.heights) {
          total += h;
          if (h > peak) peak = h;
        }
      }
      return {
        enabled,
        dark,
        surface: s
          ? {
              x: s.x,
              y: s.y,
              w: s.w,
              h: s.h,
              maxH: s.maxH,
              pad: s.pad,
              total,
              peak,
              bins: s.bins,
            }
          : null,
        powder: powder.length,
        puffs: puffs.length,
        down: ptr.down,
        particles: powder.length + puffs.length,
        flakeMix: {
          total: flakes.length,
          crystals: flakes.filter((p) => p.crystal).length,
          chunks: flakes.filter((p) => p.chunk).length,
          powder: flakes.filter((p) => !p.crystal && !p.chunk).length,
        },
        liftedMix: {
          total: powder.length,
          powder: powder.filter((q) => !q.crystal && !q.clump).length,
          flakes: powder.filter((q) => q.crystal).length,
          chunks: powder.filter((q) => q.clump).length,
        },
        landed,
        ends: s
          ? s.ends.map((e) => ({
              side: e.side < 0 ? ('left' as const) : ('right' as const),
              bank: endBankNow(s, e),
              bankMax: e.bankMax,
              fill: endFill(s, e),
              sliding: e.sliding > 0,
              slides: e.slides,
            }))
          : [],
      };
    },
    snap: () => {
      const s = surface;
      if (!s) return;
      for (let i = 0; i < s.bins; i++) s.heights[i] = s.profile[i];
      resetEndBanks(s);
    },
    advance: (ms: number) => {
      const total = Math.max(0, Math.min(120000, ms));
      for (let t = 0; t < total; t += 16) updateSnow(16);
    },
    simulatePress: (on: boolean, x: number, y: number) => {
      ptr.down = on;
      const s = surface;
      ptr.snowDown = !!(on && s && contactInfo(s, x, y));
    },
    depositAt: (x: number, amount: number) => {
      if (surface) addSnow(surface, x, clamp(amount, 0, 40));
    },
    heights: () => (surface ? Array.from(surface.heights) : []),
    profile: () => (surface ? Array.from(surface.profile) : []),
  };

  return snowController;
}
