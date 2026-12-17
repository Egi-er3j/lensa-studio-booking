import type { ThemeKey } from "@/types";

interface ThemeSpec {
  from: string;
  to: string;
  glow: string;
  text: string;
  shade: string;
  name: string;
}

export const ARTWORK_THEMES: Record<ThemeKey, ThemeSpec> = {
  warm: { from: "#2D2118", to: "#7C4A27", glow: "#F5C487", text: "#FAF7F2", shade: "#1A120C", name: "Warm" },
  noir: { from: "#0F0E0D", to: "#2B2623", glow: "#D97706", text: "#FAF7F2", shade: "#000000", name: "Noir" },
  daylight: { from: "#EAE4DB", to: "#CFC6B8", glow: "#FFFFFF", text: "#1C1917", shade: "#A89E8E", name: "Daylight" },
  sage: { from: "#1F2A24", to: "#465B4F", glow: "#DCE7DD", text: "#FAF7F2", shade: "#121A16", name: "Sage" },
  rose: { from: "#3A2322", to: "#8B5A53", glow: "#F6D3CC", text: "#FAF7F2", shade: "#241514", name: "Rose" },
  cobalt: { from: "#18222F", to: "#3B4F66", glow: "#CBD5E1", text: "#FAF7F2", shade: "#0E151E", name: "Cobalt" },
};

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Editorial SVG artwork: luxe gradient, arch silhouettes, lens flare, minimal type. */
export function artworkSvg(theme: ThemeKey, title = "", subtitle = ""): string {
  const t = ARTWORK_THEMES[theme];
  const serif = "Georgia, 'Times New Roman', serif";
  const sans = "'Helvetica Neue', Arial, sans-serif";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.from}"/><stop offset="1" stop-color="${t.to}"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${t.glow}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${t.glow}" stop-opacity="0.35"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="arch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.glow}" stop-opacity="0.34"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0.04"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.shade}" stop-opacity="0"/><stop offset="1" stop-color="${t.shade}" stop-opacity="0.55"/></linearGradient>
</defs>
<rect width="800" height="600" fill="url(#bg)"/>
<circle cx="585" cy="175" r="300" fill="url(#glow)"/>
<path d="M610 600V410a75 75 0 0 1 150 0V600Z" fill="url(#arch)" opacity="0.6"/>
<path d="M60 600V440a60 60 0 0 1 120 0V600Z" fill="url(#arch)" opacity="0.45"/>
<path d="M250 600V310a150 150 0 0 1 300 0V600Z" fill="url(#arch)" stroke="${t.glow}" stroke-opacity="0.4" stroke-width="1.5"/>
<path d="M292 600V314a108 108 0 0 1 216 0V600Z" fill="${t.shade}" fill-opacity="0.22"/>
<rect y="430" width="800" height="170" fill="url(#floor)"/>
<circle cx="585" cy="175" r="30" fill="${t.glow}" fill-opacity="0.95"/>
<circle cx="585" cy="175" r="58" fill="none" stroke="${t.glow}" stroke-opacity="0.5" stroke-width="1.5"/>
<circle cx="585" cy="175" r="96" fill="none" stroke="${t.glow}" stroke-opacity="0.2" stroke-width="1"/>
<circle cx="478" cy="268" r="11" fill="${t.glow}" fill-opacity="0.35"/>
<circle cx="408" cy="330" r="20" fill="none" stroke="${t.glow}" stroke-opacity="0.35" stroke-width="1.5"/>
<circle cx="330" cy="398" r="6" fill="${t.glow}" fill-opacity="0.45"/>
<rect x="24" y="24" width="752" height="552" fill="none" stroke="${t.text}" stroke-opacity="0.22" stroke-width="1"/>
<text x="52" y="72" font-family="${sans}" font-size="15" letter-spacing="7" fill="${t.text}" fill-opacity="0.85">LENSASTUDIO</text>
<text x="748" y="72" text-anchor="end" font-family="${sans}" font-size="12" letter-spacing="4" fill="${t.text}" fill-opacity="0.6">${esc(t.name.toUpperCase())} · MKS</text>
${subtitle ? `<text x="52" y="${title ? 500 : 540}" font-family="${sans}" font-size="13" letter-spacing="5" fill="${t.text}" fill-opacity="0.7">${esc(subtitle.toUpperCase())}</text>` : ""}
${title ? `<text x="52" y="542" font-family="${serif}" font-style="italic" font-size="34" fill="${t.text}">${esc(title)}</text>` : ""}
</svg>`;
}

const cache = new Map<string, string>();

export function artworkDataUri(theme: ThemeKey, title = "", subtitle = ""): string {
  const key = `${theme}|${title}|${subtitle}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artworkSvg(theme, title, subtitle))}`;
  cache.set(key, uri);
  return uri;
}
