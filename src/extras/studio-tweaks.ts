/**
 * Home Studio (数据台) compact layout + native control theming.
 *
 * The base theme ships the studio's layout; these overrides keep it compact
 * enough that the whole 概览 tab fits under the composer, turn the yearly
 * heatmap into larger cells that fill the row and scroll vertically inside a
 * short faded viewport, and give the project <select> a matching dark/light
 * color-scheme so option names stay readable.
 */
const STYLE_ID = 'dsh-frostbloom-studio-tweaks';

const CSS = `
/* compact panel */
#dsh-frostbloom-home-studio {
  gap: 5px;
  padding: 8px 10px;
  border-radius: 12px;
  font-size: 11px;
  color-scheme: light;
  scrollbar-width: thin;
}
body[data-ds-dark-theme] #dsh-frostbloom-home-studio { color-scheme: dark; }

#dsh-frostbloom-home-studio .dsh-frostbloom-hs-tabs { gap: 2px; padding: 1px; border-radius: 7px; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-tab,
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-chip,
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-range {
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 10.5px;
  line-height: 1.2;
}

#dsh-frostbloom-home-studio .dsh-frostbloom-hs-controls { gap: 5px; }

/* native project dropdown: keep dark popup readable on the dark theme */
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-select {
  color-scheme: light;
  padding: 3px 6px;
  border-radius: 6px;
  font: 10.5px/1.2 inherit;
}
body[data-ds-dark-theme] #dsh-frostbloom-home-studio .dsh-frostbloom-hs-select { color-scheme: dark; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-select option {
  color: #1b2532;
  background-color: #ffffff;
}
body[data-ds-dark-theme] #dsh-frostbloom-home-studio .dsh-frostbloom-hs-select option {
  color: #eef3fb;
  background-color: #1a2330;
}

/* six stat cards in one row on wide panels; smaller padding and type */
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-grid {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 4px;
}
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-card {
  gap: 1px;
  padding: 4px 7px;
  border-radius: 8px;
}
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-k { font-size: 9.5px; line-height: 12px; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-v { font-size: 13px; line-height: 16px; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-v--model { font-size: 11px; line-height: 15px; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-sub { font-size: 9px; line-height: 11px; }

/* heatmap: 52 weeks x 7 rows, cells stretch to fill the row; a 4.5-row window
   shows a faded fold and scrolls vertically for the remaining rows */
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat-wrap { padding-top: 0; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat-scroll {
  --hs-heat-cell-h: 12px;
  --hs-heat-gap: 3px;
  position: relative;
  max-height: calc(var(--hs-heat-cell-h) * 4.5 + var(--hs-heat-gap) * 4);
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklch, var(--bloom-accent, #6b8f71), transparent 45%) transparent;
  -webkit-mask-image: linear-gradient(to bottom, #000 0, #000 calc(100% - 13px), transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0, #000 calc(100% - 13px), transparent 100%);
}
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat-scroll.is-heat-end {
  -webkit-mask-image: none;
  mask-image: none;
}
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat-scroll::-webkit-scrollbar { width: 5px; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat-scroll::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: color-mix(in oklch, var(--bloom-accent, #6b8f71), transparent 50%);
}
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat-scroll::-webkit-scrollbar-track { background: transparent; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat {
  grid-template-rows: repeat(7, var(--hs-heat-cell-h));
  grid-auto-columns: minmax(0, 1fr);
  gap: var(--hs-heat-gap);
  justify-content: stretch;
  align-content: start;
  width: 100%;
  padding-bottom: 2px;
}
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-cell { border-radius: 3px; }

#dsh-frostbloom-home-studio .dsh-frostbloom-hs-foot { font-size: 10px; line-height: 1.3; gap: 3px 8px; }

@media (max-width: 980px) {
  #dsh-frostbloom-home-studio .dsh-frostbloom-hs-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 620px) {
  #dsh-frostbloom-home-studio .dsh-frostbloom-hs-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
`;

export function initStudioTweaks(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}
