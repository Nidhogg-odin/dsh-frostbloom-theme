/**
 * Home Studio (数据台) compact layout + native control theming.
 *
 * The base theme ships the studio's layout; these overrides keep it compact
 * enough that the whole 概览 tab fits under the composer without scrolling,
 * turn the 140-day heatmap into square cells, and give the project <select>
 * a matching dark/light color-scheme so option names stay readable.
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

/* heatmap: real 10px squares; rows no longer stretch to fill the panel */
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat-wrap { padding-top: 1px; }
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-heat {
  grid-template-rows: repeat(7, 10px);
  grid-auto-columns: 10px;
  gap: 2px;
  justify-content: center;
  align-content: start;
}
#dsh-frostbloom-home-studio .dsh-frostbloom-hs-cell { border-radius: 2.5px; }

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
