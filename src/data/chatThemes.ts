import { AISTUDIO_PHOTO_THEMES } from "./aistudioAssets";

export type ChatThemeCategory =
  | "romantic"
  | "majestic"
  | "shrines"
  | "makkah"
  | "roses"
  | "simple"
  | "realistic"
  | "cartoon"
  | "anime"
  | "girls"
  | "boys"
  | "football"
  | "animals"
  | "hello-kitty"
  | "powerpuff"
  | "atmospheric";

export type ChatThemeStyle = "realistic" | "cartoon" | "minimal";

export interface ChatThemeDefinition {
  id: string;
  name: string;
  category: ChatThemeCategory;
  tags?: ChatThemeCategory[];
  styleMode: ChatThemeStyle;
  isDark: boolean;
  backgroundCss: string;
  backgroundImageUrl?: string;
  defaultScrim?: number;
  patternUrl?: string;
  patternOpacity?: number;
  sentBubbleClass: string;
  receivedBubbleClass: string;
  previewAccent: string;
}

function svgUri(svgBody: string): string {
  const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320">${svgBody}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(full)}`;
}

// Curated SVG Art Generators for Realistic & Cartoon & Romantic & Majestic Visuals
const ART_ROMANTIC_PETALS = (c1: string, c2: string) =>
  svgUri(
    `<g opacity="0.55">
      <ellipse cx="48" cy="64" rx="18" ry="9" transform="rotate(-25 48 64)" fill="${c1}"/>
      <ellipse cx="185" cy="95" rx="14" ry="7" transform="rotate(35 185 95)" fill="${c2}"/>
      <ellipse cx="265" cy="52" rx="16" ry="8" transform="rotate(-15 265 52)" fill="${c1}"/>
      <ellipse cx="110" cy="215" rx="20" ry="10" transform="rotate(20 110 215)" fill="${c2}"/>
      <ellipse cx="250" cy="235" rx="15" ry="7" transform="rotate(-40 250 235)" fill="${c1}"/>
      <circle cx="92" cy="128" r="3" fill="${c2}" opacity="0.6"/>
      <circle cx="220" cy="165" r="2.5" fill="${c1}" opacity="0.7"/>
      <circle cx="42" cy="260" r="3.5" fill="${c2}" opacity="0.5"/>
    </g>`
  );

const ART_CARTOON_HEARTS_CLOUDS = (c1: string, c2: string) =>
  svgUri(
    `<g stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 70 Q50 50 75 56 Q90 38 115 55 Q134 55 136 74 Q140 90 120 92 L50 92 Q32 90 40 70Z" fill="${c1}" opacity="0.45" stroke="${c2}" stroke-width="2.5"/>
      <path d="M200 180 Q212 162 235 168 Q252 152 274 166 Q292 168 292 184 Q292 198 272 200 L210 200 Q192 198 200 180Z" fill="${c1}" opacity="0.4" stroke="${c2}" stroke-width="2.5"/>
      <path d="M90 220 c-10-14 -32-6 -26 12 c4 12 26 24 26 24 s22-12 26-24 c6-18 -16-26 -26-12z" fill="${c2}" opacity="0.45" stroke="#ffffff" stroke-width="2"/>
      <path d="M238 68 c-8-10 -24-4 -20 9 c3 9 20 18 20 18 s17-9 20-18 c4-13 -12-19 -20-9z" fill="${c2}" opacity="0.4" stroke="#ffffff" stroke-width="2"/>
    </g>`
  );

const ART_MAJESTIC_GEOMETRY = (c1: string, c2: string) =>
  svgUri(
    `<g fill="none" stroke="${c1}" stroke-width="1.3" opacity="0.42">
      <polygon points="160,24 256,80 256,240 160,296 64,240 64,80"/>
      <polygon points="160,52 232,96 232,224 160,268 88,224 88,96" stroke="${c2}"/>
      <circle cx="160" cy="160" r="64"/>
      <circle cx="160" cy="160" r="96" stroke-dasharray="6 6"/>
      <path d="M160 24 L160 296 M64 80 L256 240 M256 80 L64 240" opacity="0.5"/>
    </g>`
  );

const ART_REALISTIC_MOUNTAIN_DEPTH = (c1: string, c2: string, c3: string) =>
  svgUri(
    `<defs>
      <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}" stop-opacity="0.7"/>
        <stop offset="100%" stop-color="${c3}" stop-opacity="0.95"/>
      </linearGradient>
    </defs>
    <circle cx="245" cy="65" r="28" fill="${c2}" opacity="0.32"/>
    <circle cx="245" cy="65" r="44" fill="${c2}" opacity="0.1"/>
    <path d="M0 240 L75 155 L145 205 L215 130 L320 220 L320 320 L0 320 Z" fill="url(#m1)" opacity="0.65"/>
    <path d="M0 275 L105 200 L185 245 L265 180 L320 235 L320 320 L0 320 Z" fill="${c3}" opacity="0.85"/>`
  );

const ART_REALISTIC_RAIN_BOKEH = (c1: string, c2: string) =>
  svgUri(
    `<g>
      <circle cx="62" cy="74" r="24" fill="${c1}" opacity="0.24"/>
      <circle cx="215" cy="58" r="32" fill="${c2}" opacity="0.18"/>
      <circle cx="145" cy="165" r="38" fill="${c1}" opacity="0.14"/>
      <circle cx="268" cy="215" r="22" fill="${c2}" opacity="0.22"/>
      <circle cx="54" cy="248" r="18" fill="${c1}" opacity="0.2"/>
      <line x1="90" y1="20" x2="80" y2="95" stroke="#ffffff" stroke-width="1" opacity="0.2"/>
      <line x1="245" y1="110" x2="232" y2="205" stroke="#ffffff" stroke-width="1" opacity="0.18"/>
      <line x1="160" y1="210" x2="152" y2="295" stroke="#ffffff" stroke-width="1.1" opacity="0.16"/>
    </g>`
  );

const ART_REALISTIC_MARBLE_VEINS = (c1: string) =>
  svgUri(
    `<g fill="none" stroke="${c1}" opacity="0.3">
      <path d="M0 60 Q95 95 160 40 T320 85" stroke-width="2.2"/>
      <path d="M0 165 Q120 120 205 185 T320 140" stroke-width="1.4"/>
      <path d="M35 320 Q110 230 195 255 T295 0" stroke-width="1.8"/>
      <path d="M0 250 Q80 280 170 220 T320 270" stroke-width="1"/>
    </g>`
  );

const ART_CARTOON_SPACE_Doodle = (c1: string, c2: string) =>
  svgUri(
    `<g stroke-linecap="round" stroke-linejoin="round">
      <circle cx="72" cy="78" r="22" fill="${c1}" opacity="0.5" stroke="#ffffff" stroke-width="2.5"/>
      <ellipse cx="72" cy="78" rx="38" ry="9" transform="rotate(-18 72 78)" fill="none" stroke="${c2}" stroke-width="3" opacity="0.7"/>
      <circle cx="242" cy="220" r="28" fill="${c2}" opacity="0.45" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M225 85 L235 60 L245 85 L235 78 Z" fill="${c1}" stroke="#ffffff" stroke-width="2" opacity="0.75"/>
      <circle cx="155" cy="48" r="4" fill="#ffffff" opacity="0.75"/>
      <circle cx="185" cy="150" r="3" fill="${c2}" opacity="0.8"/>
      <circle cx="52" cy="245" r="5" fill="#ffffff" opacity="0.65"/>
      <path d="M125 245 l4 8 l8 4 l-8 4 l-4 8 l-4-8 l-8-4 l8-4z" fill="${c1}" opacity="0.7"/>
    </g>`
  );

const ART_CARTOON_WAVES_POP = (c1: string, c2: string) =>
  svgUri(
    `<g>
      <path d="M0 185 Q45 155 90 185 T180 185 T270 185 T320 185 L320 320 L0 320 Z" fill="${c1}" opacity="0.38" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M0 240 Q45 215 90 240 T180 240 T270 240 T320 240 L320 320 L0 320 Z" fill="${c2}" opacity="0.45" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="68" cy="72" r="24" fill="${c2}" opacity="0.4" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="248" cy="95" r="14" fill="${c1}" opacity="0.45" stroke="#ffffff" stroke-width="2"/>
    </g>`
  );

const ART_MINIMAL_DOTS = (c1: string) =>
  svgUri(
    `<g fill="${c1}" opacity="0.28">
      <circle cx="40" cy="40" r="2"/>
      <circle cx="120" cy="40" r="2"/>
      <circle cx="200" cy="40" r="2"/>
      <circle cx="280" cy="40" r="2"/>
      <circle cx="40" cy="120" r="2"/>
      <circle cx="120" cy="120" r="2"/>
      <circle cx="200" cy="120" r="2"/>
      <circle cx="280" cy="120" r="2"/>
      <circle cx="40" cy="200" r="2"/>
      <circle cx="120" cy="200" r="2"/>
      <circle cx="200" cy="200" r="2"/>
      <circle cx="280" cy="200" r="2"/>
      <circle cx="40" cy="280" r="2"/>
      <circle cx="120" cy="280" r="2"/>
      <circle cx="200" cy="280" r="2"/>
      <circle cx="280" cy="280" r="2"/>
    </g>`
  );

const ART_TECH_CIRCUIT = (c1: string) =>
  svgUri(
    `<g fill="none" stroke="${c1}" stroke-width="1.4" opacity="0.32">
      <path d="M20 40 H90 L120 70 H210"/>
      <path d="M300 120 H220 L190 150 H95"/>
      <path d="M40 260 H130 L165 225 H280"/>
      <circle cx="90" cy="40" r="3.5" fill="${c1}"/>
      <circle cx="210" cy="70" r="3.5" fill="${c1}"/>
      <circle cx="95" cy="150" r="3.5" fill="${c1}"/>
      <circle cx="280" cy="225" r="3.5" fill="${c1}"/>
    </g>`
  );

const ART_ANIME_SCENES = (c1: string, c2: string) =>
  svgUri(
    `<g stroke-linecap="round" stroke-linejoin="round">
      <path d="M58 108 H138 M66 122 H130 M76 108 V186 M120 108 V186" stroke="${c1}" stroke-width="4" fill="none" opacity="0.5"/>
      <ellipse cx="242" cy="74" rx="18" ry="22" fill="${c2}" opacity="0.45" stroke="#ffffff" stroke-width="1.8"/>
      <line x1="242" y1="42" x2="242" y2="52" stroke="#ffffff" stroke-width="2" opacity="0.6"/>
      <path d="M210 230 l6 12 l12 6 l-12 6 l-6 12 l-6-12 l-12-6 l12-6z" fill="${c1}" opacity="0.65"/>
      <ellipse cx="145" cy="62" rx="11" ry="5" transform="rotate(-30 145 62)" fill="${c2}" opacity="0.6"/>
      <ellipse cx="42" cy="250" rx="13" ry="6" transform="rotate(25 42 250)" fill="${c1}" opacity="0.55"/>
      <line x1="15" y1="20" x2="95" y2="60" stroke="#ffffff" stroke-width="1.4" opacity="0.25"/>
      <line x1="225" y1="160" x2="305" y2="200" stroke="${c2}" stroke-width="1.4" opacity="0.3"/>
    </g>`
  );

const ART_HELLO_KITTY = (bowColor: string, accent: string) =>
  svgUri(
    `<g stroke-linecap="round" stroke-linejoin="round">
      <!-- Stylized Kitty Ears & Bow Motif -->
      <g transform="translate(46 44)" opacity="0.62">
        <path d="M20 26 L26 6 L44 18 Q56 14 68 18 L86 6 L92 26 Q102 42 92 60 Q78 76 56 76 Q34 76 20 60 Q10 42 20 26 Z" fill="#ffffff" stroke="${accent}" stroke-width="2.5"/>
        <ellipse cx="38" cy="48" rx="3.2" ry="4.5" fill="#1E293B"/>
        <ellipse cx="74" cy="48" rx="3.2" ry="4.5" fill="#1E293B"/>
        <ellipse cx="56" cy="54" rx="4.5" ry="3.2" fill="#FBBF24"/>
        <path d="M12 48 H28 M10 58 H28 M84 48 H100 M84 58 H102" stroke="${accent}" stroke-width="2"/>
        <!-- Iconic Pink Bow -->
        <ellipse cx="74" cy="18" rx="10" ry="7" transform="rotate(-15 74 18)" fill="${bowColor}" stroke="#ffffff" stroke-width="1.5"/>
        <ellipse cx="92" cy="24" rx="10" ry="7" transform="rotate(20 92 24)" fill="${bowColor}" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="83" cy="21" r="5" fill="${bowColor}" stroke="#ffffff" stroke-width="1.5"/>
      </g>
      <!-- Extra Ribbon Bows & Kawaii Hearts -->
      <g transform="translate(205 180) scale(0.85)" opacity="0.58">
        <ellipse cx="22" cy="20" rx="14" ry="9" transform="rotate(-18 22 20)" fill="${bowColor}" stroke="#ffffff" stroke-width="2"/>
        <ellipse cx="52" cy="20" rx="14" ry="9" transform="rotate(18 52 20)" fill="${bowColor}" stroke="#ffffff" stroke-width="2"/>
        <circle cx="37" cy="20" r="6.5" fill="${bowColor}" stroke="#ffffff" stroke-width="2"/>
      </g>
      <path d="M84 226 c-8-11 -25-5 -20 9 c3 9 20 19 20 19 s17-10 20-19 c5-14 -12-20 -20-9z" fill="${bowColor}" opacity="0.45" stroke="#ffffff" stroke-width="1.8"/>
      <circle cx="242" cy="72" r="5" fill="#ffffff" opacity="0.65"/>
      <circle cx="172" cy="138" r="4" fill="${bowColor}" opacity="0.6"/>
      <circle cx="268" cy="272" r="4" fill="#ffffff" opacity="0.6"/>
    </g>`
  );

const ART_POWERPUFF = (c1: string, c2: string, c3: string) =>
  svgUri(
    `<g stroke-linecap="round" stroke-linejoin="round">
      <!-- Dynamic Tri-Color Flying Hero Trails -->
      <path d="M-10 95 Q85 45 170 95 T335 75" fill="none" stroke="${c1}" stroke-width="10" opacity="0.38"/>
      <path d="M-10 125 Q85 75 170 125 T335 105" fill="none" stroke="${c2}" stroke-width="10" opacity="0.38"/>
      <path d="M-10 155 Q85 105 170 155 T335 135" fill="none" stroke="${c3}" stroke-width="10" opacity="0.38"/>
      <!-- Bold Heroic Heart Crest -->
      <g transform="translate(190 192)" opacity="0.62">
        <path d="M44 26 c-14-18 -42-8 -34 15 c5 15 34 32 34 32 s29-17 34-32 c8-23 -20-33 -34-15z" fill="${c1}" stroke="#ffffff" stroke-width="3"/>
        <path d="M44 36 c-7-9 -21-4 -17 8 c3 7 17 16 17 16 s14-9 17-16 c4-12 -10-17 -17-8z" fill="${c2}" opacity="0.85"/>
      </g>
      <!-- Comic Stars & Sparkles -->
      <polygon points="74,218 81,234 98,236 85,248 88,264 74,256 60,264 63,248 50,236 67,234" fill="${c3}" opacity="0.62" stroke="#ffffff" stroke-width="2"/>
      <polygon points="246,48 251,60 264,62 254,70 257,83 246,77 235,83 238,70 228,62 241,60" fill="${c2}" opacity="0.65" stroke="#ffffff" stroke-width="1.8"/>
      <circle cx="132" cy="264" r="6" fill="#ffffff" opacity="0.6"/>
    </g>`
  );

const ART_ROSES_PATTERN = (petal: string, leaf: string) =>
  svgUri(
    `<g stroke-linecap="round" stroke-linejoin="round" opacity="0.58">
      <g transform="translate(55 60)">
        <circle cx="24" cy="24" r="20" fill="${petal}" opacity="0.72"/>
        <path d="M12 24 Q24 8 36 24 Q24 38 12 24 Z" fill="none" stroke="#ffffff" stroke-width="1.6"/>
        <circle cx="24" cy="24" r="7" fill="#ffffff" opacity="0.38"/>
        <path d="M24 44 Q14 58 4 54 M24 44 Q38 56 44 50" stroke="${leaf}" stroke-width="3" fill="none"/>
      </g>
      <g transform="translate(215 170) scale(1.1)">
        <circle cx="24" cy="24" r="19" fill="${petal}" opacity="0.68"/>
        <path d="M13 24 Q24 10 35 24 Q24 36 13 24 Z" fill="none" stroke="#ffffff" stroke-width="1.6"/>
        <path d="M24 43 Q12 56 5 50" stroke="${leaf}" stroke-width="2.8" fill="none"/>
      </g>
      <ellipse cx="148" cy="252" rx="16" ry="7" transform="rotate(-24 148 252)" fill="${petal}" opacity="0.5"/>
      <ellipse cx="255" cy="58" rx="12" ry="6" transform="rotate(32 255 58)" fill="${petal}" opacity="0.45"/>
    </g>`
  );

const ART_FOOTBALL_PATTERN = (lineColor: string, glow: string) =>
  svgUri(
    `<g fill="none" stroke="${lineColor}" opacity="0.42" stroke-linecap="round">
      <rect x="24" y="24" width="272" height="272" rx="18" stroke-width="2"/>
      <line x1="24" y1="160" x2="296" y2="160" stroke-width="2"/>
      <circle cx="160" cy="160" r="44" stroke-width="2"/>
      <circle cx="160" cy="160" r="5" fill="${glow}"/>
      <rect x="92" y="24" width="136" height="44" stroke-width="1.6"/>
      <rect x="92" y="252" width="136" height="44" stroke-width="1.6"/>
      <g transform="translate(230 74)" opacity="0.7">
        <circle cx="0" cy="0" r="18" fill="#ffffff" fill-opacity="0.16" stroke="${glow}" stroke-width="2"/>
        <polygon points="0,-9 8,-3 5,7 -5,7 -8,-3" fill="${glow}" opacity="0.7"/>
      </g>
    </g>`
  );

const ART_ANIMALS_PATTERN = (c1: string, c2: string) =>
  svgUri(
    `<g fill="${c1}" opacity="0.45">
      <g transform="translate(52 62) rotate(-18)">
        <ellipse cx="18" cy="24" rx="11" ry="9"/>
        <circle cx="8" cy="10" r="4.5" fill="${c2}"/>
        <circle cx="18" cy="7" r="4.5" fill="${c2}"/>
        <circle cx="28" cy="10" r="4.5" fill="${c2}"/>
        <circle cx="33" cy="19" r="4" fill="${c2}"/>
      </g>
      <g transform="translate(215 190) rotate(14)">
        <ellipse cx="18" cy="24" rx="11" ry="9"/>
        <circle cx="8" cy="10" r="4.5" fill="${c2}"/>
        <circle cx="18" cy="7" r="4.5" fill="${c2}"/>
        <circle cx="28" cy="10" r="4.5" fill="${c2}"/>
        <circle cx="33" cy="19" r="4" fill="${c2}"/>
      </g>
      <path d="M180 54 L196 34 L204 54 L224 44 L214 68 L174 68 Z" fill="none" stroke="${c2}" stroke-width="2" opacity="0.6"/>
    </g>`
  );

const ART_BOYS_TECH = (c1: string, c2: string) =>
  svgUri(
    `<g fill="none" stroke="${c1}" opacity="0.4">
      <polygon points="64,34 94,52 94,86 64,104 34,86 34,52" stroke-width="2"/>
      <polygon points="246,204 280,224 280,262 246,282 212,262 212,224" stroke="${c2}" stroke-width="2"/>
      <path d="M24 210 L96 156 L160 198 L228 134 L298 176" stroke-width="1.8" stroke-dasharray="6 4"/>
      <circle cx="160" cy="198" r="4" fill="${c2}"/>
    </g>`
  );

const ART_GIRLS_FLORAL = (c1: string, c2: string) =>
  svgUri(
    `<g opacity="0.52">
      <path d="M56 76 c-7-10 -22-4 -18 9 c3 8 18 16 18 16 s15-8 18-16 c4-13 -11-19 -18-9z" fill="${c1}"/>
      <path d="M236 184 c-7-10 -22-4 -18 9 c3 8 18 16 18 16 s15-8 18-16 c4-13 -11-19 -18-9z" fill="${c2}"/>
      <polygon points="150,64 155,76 168,78 158,86 160,99 150,92 140,99 142,86 132,78 145,76" fill="#ffffff" opacity="0.6"/>
      <circle cx="96" cy="238" r="14" fill="none" stroke="${c1}" stroke-width="2"/>
      <circle cx="242" cy="72" r="5" fill="${c2}"/>
    </g>`
  );

interface ThemeSeedSpec {
  id: string;
  name: string;
  g1: string;
  g2: string;
  g3?: string;
  sent: string;
  recv: string;
  accent: string;
  isDark?: boolean;
  styleMode?: ChatThemeStyle;
  art?: string;
  patternOpacity?: number;
  tags?: ChatThemeCategory[];
}

function buildThemes(
  category: ChatThemeCategory,
  defaultStyle: ChatThemeStyle,
  specs: ThemeSeedSpec[]
): ChatThemeDefinition[] {
  return specs.map((s) => {
    const isDark = s.isDark ?? true;
    const backgroundCss = s.g3
      ? `linear-gradient(145deg, ${s.g1} 0%, ${s.g2} 52%, ${s.g3} 100%)`
      : `linear-gradient(145deg, ${s.g1} 0%, ${s.g2} 100%)`;
    return {
      id: s.id,
      name: s.name,
      category,
      tags: s.tags ?? [category],
      styleMode: s.styleMode ?? defaultStyle,
      isDark,
      backgroundCss,
      patternUrl: s.art,
      patternOpacity: s.patternOpacity ?? 0.34,
      sentBubbleClass: s.sent,
      receivedBubbleClass: s.recv,
      previewAccent: s.accent,
    };
  });
}

// 1. ROMANTIC THEMES (18)
const ROMANTIC_THEMES = buildThemes("romantic", "realistic", [
  {
    id: "rom-rose-dusk",
    name: "غسق الورود",
    g1: "#2A0B18",
    g2: "#581632",
    g3: "#14070E",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#2C1220]/90 text-rose-50 border border-rose-400/20",
    accent: "#FB7185",
    art: ART_ROMANTIC_PETALS("#FB7185", "#FDA4AF"),
  },
  {
    id: "rom-paris-lights",
    name: "أضواء باريس",
    g1: "#1A1128",
    g2: "#3B1D4A",
    g3: "#0F0B1A",
    sent: "bg-pink-600 text-white",
    recv: "bg-[#241634]/90 text-pink-50 border border-pink-400/20",
    accent: "#F472B6",
    art: ART_REALISTIC_RAIN_BOKEH("#F472B6", "#FBBF24"),
  },
  {
    id: "rom-window-rain",
    name: "مطر على النافذة",
    g1: "#1B1626",
    g2: "#30213D",
    g3: "#110E19",
    sent: "bg-rose-500 text-white",
    recv: "bg-slate-900/85 text-rose-50 border border-rose-300/20",
    accent: "#FDA4AF",
    art: ART_REALISTIC_RAIN_BOKEH("#FDA4AF", "#A78BFA"),
  },
  {
    id: "rom-candlelight",
    name: "ضوء الشموع",
    g1: "#24110B",
    g2: "#4A2112",
    g3: "#120906",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#2A160E]/90 text-amber-50 border border-amber-400/25",
    accent: "#F59E0B",
    art: ART_REALISTIC_RAIN_BOKEH("#FBBF24", "#FB7185"),
  },
  {
    id: "rom-sakura-bloom",
    name: "أزهار الساكورا",
    g1: "#FFF1F4",
    g2: "#FFE0E8",
    g3: "#FDE8EE",
    isDark: false,
    sent: "bg-rose-500 text-white",
    recv: "bg-white/95 text-rose-950 border border-rose-200",
    accent: "#F43F5E",
    art: ART_ROMANTIC_PETALS("#FB7185", "#F472B6"),
    patternOpacity: 0.48,
  },
  {
    id: "rom-sunset-embrace",
    name: "عناق الغروب",
    g1: "#3C1322",
    g2: "#7C2D36",
    g3: "#250D17",
    sent: "bg-orange-500 text-white",
    recv: "bg-[#351621]/90 text-orange-50 border border-orange-300/20",
    accent: "#FB923C",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#FB923C", "#F43F5E", "#250D17"),
  },
  {
    id: "rom-pink-moon",
    name: "ليلة القمر الوردي",
    g1: "#1D0E26",
    g2: "#4C1D4B",
    g3: "#100817",
    sent: "bg-fuchsia-600 text-white",
    recv: "bg-[#271333]/90 text-fuchsia-50 border border-fuchsia-400/25",
    accent: "#E879F9",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#E879F9", "#FDA4AF", "#100817"),
  },
  {
    id: "rom-silk-petals",
    name: "بتلات الحرير",
    g1: "#2E0F1B",
    g2: "#501B2D",
    g3: "#1B0910",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#331320]/90 text-rose-50 border border-rose-300/20",
    accent: "#FB7185",
    art: ART_REALISTIC_MARBLE_VEINS("#FDA4AF"),
  },
  {
    id: "rom-lavender-sky",
    name: "سماء اللافندر",
    g1: "#F5F0FF",
    g2: "#E7DCFF",
    g3: "#F9F5FF",
    isDark: false,
    sent: "bg-violet-600 text-white",
    recv: "bg-white/95 text-violet-950 border border-violet-200",
    accent: "#8B5CF6",
    art: ART_ROMANTIC_PETALS("#C084FC", "#F472B6"),
    patternOpacity: 0.45,
  },
  {
    id: "rom-beach-whispers",
    name: "همسات الشاطئ",
    g1: "#141D2E",
    g2: "#3B2845",
    g3: "#10131F",
    sent: "bg-pink-600 text-white",
    recv: "bg-[#1C1D30]/90 text-pink-50 border border-pink-400/20",
    accent: "#F472B6",
    art: ART_CARTOON_WAVES_POP("#F472B6", "#38BDF8"),
  },
  {
    id: "rom-coffee-letters",
    name: "قهوة ورسائل حب",
    g1: "#221512",
    g2: "#3E2620",
    g3: "#160D0B",
    sent: "bg-rose-700 text-white",
    recv: "bg-[#2C1C18]/92 text-amber-50 border border-amber-300/20",
    accent: "#FDA4AF",
    art: ART_ROMANTIC_PETALS("#D6D3D1", "#FDA4AF"),
  },
  {
    id: "rom-lovers-stars",
    name: "نجوم العشاق",
    g1: "#100B22",
    g2: "#2C1645",
    g3: "#090614",
    sent: "bg-pink-600 text-white",
    recv: "bg-[#1B1130]/90 text-pink-50 border border-pink-300/20",
    accent: "#F472B6",
    art: ART_CARTOON_SPACE_Doodle("#F472B6", "#FBBF24"),
  },
  {
    id: "rom-autumn-warmth",
    name: "دفء الخريف",
    g1: "#29140E",
    g2: "#562319",
    g3: "#190B08",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#311812]/90 text-orange-50 border border-orange-300/20",
    accent: "#FB923C",
    art: ART_ROMANTIC_PETALS("#FB923C", "#FB7185"),
  },
  {
    id: "rom-soft-dawn",
    name: "فجر ناعم",
    g1: "#FFF5F2",
    g2: "#FFE4DF",
    g3: "#FFF8F5",
    isDark: false,
    sent: "bg-rose-500 text-white",
    recv: "bg-white/95 text-slate-900 border border-rose-200",
    accent: "#FB7185",
    art: ART_MINIMAL_DOTS("#FB7185"),
  },
  {
    id: "rom-cartoon-hearts",
    name: "قلوب مرسومة (كرتوني)",
    g1: "#FFE8F0",
    g2: "#FFD3E2",
    g3: "#FFF0F5",
    isDark: false,
    styleMode: "cartoon",
    sent: "bg-pink-600 text-white",
    recv: "bg-white/95 text-pink-950 border border-pink-200",
    accent: "#EC4899",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#EC4899"),
    patternOpacity: 0.65,
  },
  {
    id: "rom-cartoon-cloud",
    name: "سحابة حب (كرتوني)",
    g1: "#2B1033",
    g2: "#4A1C54",
    g3: "#1A0920",
    styleMode: "cartoon",
    sent: "bg-rose-500 text-white",
    recv: "bg-[#361542]/92 text-rose-50 border border-rose-300/25",
    accent: "#F472B6",
    art: ART_CARTOON_HEARTS_CLOUDS("#F472B6", "#FDA4AF"),
    patternOpacity: 0.45,
  },
  {
    id: "rom-violin-evening",
    name: "أمسية الكمان",
    g1: "#1C0D12",
    g2: "#3B1722",
    g3: "#10070A",
    sent: "bg-rose-700 text-white",
    recv: "bg-[#281118]/90 text-rose-50 border border-amber-400/20",
    accent: "#FBBF24",
    art: ART_REALISTIC_MARBLE_VEINS("#FBBF24"),
  },
  {
    id: "rom-jasmine-scent",
    name: "عطر الياسمين",
    g1: "#FAF7F2",
    g2: "#F2E9DF",
    g3: "#FBF9F5",
    isDark: false,
    sent: "bg-rose-600 text-white",
    recv: "bg-white/95 text-stone-900 border border-rose-200/80",
    accent: "#E11D48",
    art: ART_ROMANTIC_PETALS("#FDA4AF", "#FBBF24"),
    patternOpacity: 0.45,
  },
]);

// 2. MAJESTIC & AWE-INSPIRING THEMES (18)
const MAJESTIC_THEMES = buildThemes("majestic", "realistic", [
  {
    id: "maj-golden-throne",
    name: "العرش الذهبي",
    g1: "#141008",
    g2: "#2C220D",
    g3: "#090704",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#1C160A]/92 text-amber-50 border border-amber-400/30",
    accent: "#F59E0B",
    art: ART_MAJESTIC_GEOMETRY("#FBBF24", "#F59E0B"),
    patternOpacity: 0.4,
  },
  {
    id: "maj-andromeda",
    name: "مجرة أندروميدا",
    g1: "#070B1E",
    g2: "#161B47",
    g3: "#040611",
    sent: "bg-indigo-600 text-white",
    recv: "bg-[#111738]/90 text-indigo-50 border border-indigo-400/25",
    accent: "#818CF8",
    art: ART_REALISTIC_RAIN_BOKEH("#818CF8", "#38BDF8"),
  },
  {
    id: "maj-everest-peak",
    name: "قمة إيفرست",
    g1: "#0B1624",
    g2: "#1B314A",
    g3: "#060D17",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#122235]/90 text-sky-50 border border-sky-400/25",
    accent: "#38BDF8",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#E0F2FE", "#38BDF8", "#060D17"),
    patternOpacity: 0.5,
  },
  {
    id: "maj-obsidian-volcano",
    name: "بركان الأوبسيديان",
    g1: "#120707",
    g2: "#3B100B",
    g3: "#080404",
    sent: "bg-orange-600 text-white",
    recv: "bg-[#220B09]/92 text-orange-50 border border-orange-500/30",
    accent: "#F97316",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#F97316", "#EF4444", "#080404"),
  },
  {
    id: "maj-black-marble",
    name: "معبد الرخام الأسود",
    g1: "#0C0D10",
    g2: "#191B21",
    g3: "#060709",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#15171D]/92 text-slate-100 border border-amber-400/25",
    accent: "#D97706",
    art: ART_REALISTIC_MARBLE_VEINS("#FBBF24"),
    patternOpacity: 0.42,
  },
  {
    id: "maj-arctic-aurora",
    name: "شفق القطب الشمالي",
    g1: "#04161A",
    g2: "#0B3A3D",
    g3: "#071024",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#082428]/90 text-emerald-50 border border-emerald-400/25",
    accent: "#34D399",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#34D399", "#38BDF8", "#04161A"),
    patternOpacity: 0.48,
  },
  {
    id: "maj-thunderstorm",
    name: "سماء العاصفة الرعدية",
    g1: "#0B0E18",
    g2: "#1D243B",
    g3: "#070910",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#141A2C]/92 text-slate-100 border border-sky-400/25",
    accent: "#60A5FA",
    art: ART_TECH_CIRCUIT("#60A5FA"),
  },
  {
    id: "maj-royal-desert",
    name: "الصحراء الملكية",
    g1: "#21130A",
    g2: "#4A2B14",
    g3: "#120A05",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#2C1A0E]/92 text-amber-50 border border-amber-400/25",
    accent: "#F59E0B",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#FBBF24", "#F59E0B", "#120A05"),
  },
  {
    id: "maj-deep-abyss",
    name: "أعماق المحيط المظلم",
    g1: "#030E1C",
    g2: "#092544",
    g3: "#020812",
    sent: "bg-cyan-600 text-white",
    recv: "bg-[#061A31]/90 text-cyan-50 border border-cyan-400/25",
    accent: "#22D3EE",
    art: ART_CARTOON_WAVES_POP("#0EA5E9", "#0369A1"),
  },
  {
    id: "maj-islamic-dome",
    name: "المسجد والقبة الذهبية",
    g1: "#091817",
    g2: "#12302E",
    g3: "#050E0E",
    sent: "bg-teal-600 text-white",
    recv: "bg-[#0D2322]/92 text-teal-50 border border-amber-400/25",
    accent: "#FBBF24",
    art: ART_MAJESTIC_GEOMETRY("#FBBF24", "#2DD4BF"),
    patternOpacity: 0.45,
  },
  {
    id: "maj-emerald-meteor",
    name: "نيزك الزمرد",
    g1: "#06150E",
    g2: "#0F3824",
    g3: "#040C08",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#0A2418]/90 text-emerald-50 border border-emerald-400/25",
    accent: "#10B981",
    art: ART_MAJESTIC_GEOMETRY("#34D399", "#10B981"),
  },
  {
    id: "maj-dark-fortress",
    name: "حصن الصخر الداكن",
    g1: "#111318",
    g2: "#242934",
    g3: "#090B0E",
    sent: "bg-slate-700 text-white",
    recv: "bg-[#191D26]/92 text-slate-100 border border-slate-500/30",
    accent: "#94A3B8",
    art: ART_REALISTIC_MARBLE_VEINS("#94A3B8"),
  },
  {
    id: "maj-solar-eclipse",
    name: "نور الكسوف",
    g1: "#08080C",
    g2: "#26180B",
    g3: "#040406",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#141115]/92 text-amber-50 border border-amber-400/30",
    accent: "#F59E0B",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#F59E0B", "#FDE68A", "#040406"),
  },
  {
    id: "maj-royal-tsunami",
    name: "أمواج تسونامي ملكي",
    g1: "#081426",
    g2: "#13355E",
    g3: "#040B16",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#0D213D]/92 text-sky-50 border border-sky-400/25",
    accent: "#38BDF8",
    art: ART_CARTOON_WAVES_POP("#38BDF8", "#0284C7"),
  },
  {
    id: "maj-sapphire-crown",
    name: "تاج الياقوت",
    g1: "#0B112B",
    g2: "#192A67",
    g3: "#06091A",
    sent: "bg-blue-600 text-white",
    recv: "bg-[#111D47]/92 text-blue-50 border border-blue-400/25",
    accent: "#60A5FA",
    art: ART_MAJESTIC_GEOMETRY("#60A5FA", "#FBBF24"),
  },
  {
    id: "maj-petra-sandstone",
    name: "أطلال البتراء",
    g1: "#2B1410",
    g2: "#54271F",
    g3: "#180A08",
    sent: "bg-rose-700 text-white",
    recv: "bg-[#341813]/92 text-amber-50 border border-amber-400/20",
    accent: "#FB7185",
    art: ART_MAJESTIC_GEOMETRY("#FDA4AF", "#FBBF24"),
  },
  {
    id: "maj-deep-cosmos",
    name: "الفضاء السحيق",
    g1: "#04050B",
    g2: "#121530",
    g3: "#020206",
    sent: "bg-indigo-600 text-white",
    recv: "bg-[#0D1022]/92 text-indigo-50 border border-indigo-400/20",
    accent: "#818CF8",
    art: ART_MAJESTIC_GEOMETRY("#818CF8", "#38BDF8"),
  },
  {
    id: "maj-knights-banners",
    name: "الفرسان والرايات",
    g1: "#1A0A0D",
    g2: "#3D121B",
    g3: "#0C0507",
    sent: "bg-rose-700 text-white",
    recv: "bg-[#260D12]/92 text-rose-50 border border-amber-400/25",
    accent: "#E11D48",
    art: ART_MAJESTIC_GEOMETRY("#FB7185", "#FBBF24"),
  },
]);

// 3. SIMPLE & MINIMAL THEMES (18)
const SIMPLE_THEMES = buildThemes("simple", "minimal", [
  {
    id: "sim-pure-paper",
    name: "ورق أبيض نقي",
    g1: "#FFFFFF",
    g2: "#F8FAFC",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-slate-100 text-slate-900 border border-slate-200",
    accent: "#0284C7",
  },
  {
    id: "sim-cloud-gray",
    name: "رمادي سحابي",
    g1: "#F1F5F9",
    g2: "#E2E8F0",
    isDark: false,
    sent: "bg-slate-800 text-white",
    recv: "bg-white text-slate-900 border border-slate-200",
    accent: "#475569",
  },
  {
    id: "sim-quiet-charcoal",
    name: "فحمي صامت",
    g1: "#14161B",
    g2: "#1D2028",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#222630] text-slate-100 border border-slate-700/60",
    accent: "#38BDF8",
  },
  {
    id: "sim-warm-cream",
    name: "كريمي دافئ",
    g1: "#FBF8F1",
    g2: "#F3ECE0",
    isDark: false,
    sent: "bg-amber-700 text-white",
    recv: "bg-white text-stone-900 border border-stone-200",
    accent: "#B45309",
  },
  {
    id: "sim-soft-mint",
    name: "نعناعي خفيف",
    g1: "#F0FDF6",
    g2: "#DCFCE9",
    isDark: false,
    sent: "bg-emerald-600 text-white",
    recv: "bg-white text-emerald-950 border border-emerald-200",
    accent: "#059669",
  },
  {
    id: "sim-clear-sky",
    name: "أزرق سماوي صافي",
    g1: "#F0F9FF",
    g2: "#E0F2FE",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-white text-sky-950 border border-sky-200",
    accent: "#0284C7",
  },
  {
    id: "sim-linen-beige",
    name: "بيج كتان",
    g1: "#F5EFE6",
    g2: "#EAE0D0",
    isDark: false,
    sent: "bg-stone-800 text-white",
    recv: "bg-white/95 text-stone-900 border border-stone-300/70",
    accent: "#78716C",
  },
  {
    id: "sim-ink-mono",
    name: "أحادي حبر",
    g1: "#0F1115",
    g2: "#161920",
    sent: "bg-white text-slate-950 font-medium",
    recv: "bg-[#1D212A] text-slate-100 border border-slate-700/70",
    accent: "#E2E8F0",
  },
  {
    id: "sim-morning-mist",
    name: "ضباب الصباح",
    g1: "#F8FAFC",
    g2: "#EDF2F7",
    isDark: false,
    sent: "bg-indigo-600 text-white",
    recv: "bg-white text-slate-900 border border-slate-200",
    accent: "#4F46E5",
    art: ART_MINIMAL_DOTS("#94A3B8"),
  },
  {
    id: "sim-oled-black",
    name: "أسود OLED خالص",
    g1: "#000000",
    g2: "#050608",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#12141A] text-slate-100 border border-slate-800",
    accent: "#0EA5E9",
  },
  {
    id: "sim-sage-calm",
    name: "أخضر مريمية",
    g1: "#EFF5F1",
    g2: "#DFECE4",
    isDark: false,
    sent: "bg-teal-700 text-white",
    recv: "bg-white text-teal-950 border border-teal-200/80",
    accent: "#0F766E",
  },
  {
    id: "sim-muted-clay",
    name: "وردي ترابي باهت",
    g1: "#FAF2F2",
    g2: "#F2E2E2",
    isDark: false,
    sent: "bg-rose-700 text-white",
    recv: "bg-white text-rose-950 border border-rose-200",
    accent: "#BE123C",
  },
  {
    id: "sim-mustard-calm",
    name: "خردلي هادئ",
    g1: "#1C1A10",
    g2: "#282415",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#2C281A] text-amber-50 border border-amber-500/20",
    accent: "#D97706",
  },
  {
    id: "sim-geo-gray",
    name: "رمادي هندسي",
    g1: "#181B22",
    g2: "#222630",
    sent: "bg-cyan-600 text-white",
    recv: "bg-[#272C38] text-slate-100 border border-slate-700",
    accent: "#06B6D4",
    art: ART_MINIMAL_DOTS("#64748B"),
  },
  {
    id: "sim-soft-dots",
    name: "شبكة نقاط ناعمة",
    g1: "#FAFAFC",
    g2: "#F0F2F6",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-white text-slate-900 border border-slate-200",
    accent: "#0EA5E9",
    art: ART_MINIMAL_DOTS("#94A3B8"),
  },
  {
    id: "sim-notebook-clean",
    name: "خطوط دفتر بسيطة",
    g1: "#FFFDF7",
    g2: "#F7F3E6",
    isDark: false,
    sent: "bg-indigo-600 text-white",
    recv: "bg-white text-slate-900 border border-amber-200/70",
    accent: "#6366F1",
    art: ART_MINIMAL_DOTS("#CBD5E1"),
  },
  {
    id: "sim-frosted-glass",
    name: "زجاج مصنفر",
    g1: "#101722",
    g2: "#1A2434",
    sent: "bg-sky-600/90 text-white",
    recv: "bg-white/10 backdrop-blur-md text-slate-100 border border-white/15",
    accent: "#38BDF8",
  },
  {
    id: "sim-natural-stone",
    name: "حجر طبيعي",
    g1: "#19191B",
    g2: "#262629",
    sent: "bg-emerald-700 text-white",
    recv: "bg-[#2B2B30] text-stone-100 border border-stone-600/30",
    accent: "#10B981",
  },
  {
    id: "sim-milk-latte",
    name: "لاتيه حليبي بسيط",
    g1: "#F9F4EC",
    g2: "#EFE4D4",
    isDark: false,
    sent: "bg-stone-700 text-white",
    recv: "bg-white text-stone-900 border border-stone-200",
    accent: "#A88B6E",
  },
  {
    id: "sim-slate-matte",
    name: "رمادي مطفي هادئ",
    g1: "#1E2430",
    g2: "#283040",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#2F384A] text-slate-100 border border-slate-600/40",
    accent: "#38BDF8",
  },
  {
    id: "sim-peach-clean",
    name: "خوخي ناعم بسيط",
    g1: "#FFF5EE",
    g2: "#FFE7D6",
    isDark: false,
    sent: "bg-orange-600 text-white",
    recv: "bg-white text-stone-900 border border-orange-200",
    accent: "#EA580C",
  },
  {
    id: "sim-olive-minimal",
    name: "زيتوني مينيمل",
    g1: "#121712",
    g2: "#1C241B",
    sent: "bg-lime-700 text-white",
    recv: "bg-[#222B21] text-lime-50 border border-lime-500/20",
    accent: "#84CC16",
  },
  {
    id: "sim-powder-blue",
    name: "أزرق باودر نظيف",
    g1: "#EFF6FF",
    g2: "#DBEAFE",
    isDark: false,
    sent: "bg-blue-600 text-white",
    recv: "bg-white text-blue-950 border border-blue-200",
    accent: "#2563EB",
  },
  {
    id: "sim-midnight-graphite",
    name: "جرافيت ليلي ناعم",
    g1: "#0B0D11",
    g2: "#13161D",
    sent: "bg-indigo-600 text-white",
    recv: "bg-[#191D26] text-slate-100 border border-slate-700/50",
    accent: "#818CF8",
  },
  {
    id: "sim-pistachio-paper",
    name: "فستقي ورقي",
    g1: "#F4F8EF",
    g2: "#E6EEDD",
    isDark: false,
    sent: "bg-emerald-700 text-white",
    recv: "bg-white text-emerald-950 border border-emerald-200",
    accent: "#15803D",
  },
  {
    id: "sim-lilac-mist",
    name: "ليلكي بسيط",
    g1: "#F7F3FF",
    g2: "#EDE5FF",
    isDark: false,
    sent: "bg-purple-600 text-white",
    recv: "bg-white text-purple-950 border border-purple-200",
    accent: "#9333EA",
  },
  {
    id: "sim-espresso-matte",
    name: "إسبريسو مطفي",
    g1: "#16110E",
    g2: "#221A15",
    sent: "bg-amber-700 text-white",
    recv: "bg-[#291F19] text-amber-50 border border-amber-500/20",
    accent: "#D97706",
  },
  {
    id: "sim-nordic-snow",
    name: "ثلجي ناصع بسيط",
    g1: "#F8FAFC",
    g2: "#F1F5F9",
    isDark: false,
    sent: "bg-cyan-700 text-white",
    recv: "bg-white text-slate-900 border border-slate-200",
    accent: "#0891B2",
    art: ART_MINIMAL_DOTS("#CBD5E1"),
  },
]);

// 4. REALISTIC THEMES (18)
const REALISTIC_THEMES = buildThemes("realistic", "realistic", [
  {
    id: "real-rain-glass",
    name: "زجاج ممطر واقعي",
    g1: "#0C1824",
    g2: "#1B3042",
    g3: "#070E16",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#132333]/92 text-sky-50 border border-sky-400/25",
    accent: "#38BDF8",
    art: ART_REALISTIC_RAIN_BOKEH("#7DD3FC", "#E0F2FE"),
    patternOpacity: 0.45,
  },
  {
    id: "real-white-marble",
    name: "رخام كرارا الإيطالي",
    g1: "#F6F7F9",
    g2: "#E7EAEF",
    g3: "#F2F4F7",
    isDark: false,
    sent: "bg-slate-800 text-white",
    recv: "bg-white/95 text-slate-900 border border-slate-200",
    accent: "#334155",
    art: ART_REALISTIC_MARBLE_VEINS("#94A3B8"),
    patternOpacity: 0.55,
  },
  {
    id: "real-brushed-titanium",
    name: "تيتانيوم مصقول",
    g1: "#1E222A",
    g2: "#2E3440",
    g3: "#14171D",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#272C36]/92 text-slate-100 border border-slate-500/30",
    accent: "#60A5FA",
    art: ART_REALISTIC_MARBLE_VEINS("#CBD5E1"),
  },
  {
    id: "real-cabin-fireplace",
    name: "دفء المدفأة الخشبية",
    g1: "#23120B",
    g2: "#472213",
    g3: "#140905",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#2B160D]/92 text-amber-50 border border-amber-400/25",
    accent: "#F59E0B",
    art: ART_REALISTIC_RAIN_BOKEH("#FBBF24", "#FB923C"),
  },
  {
    id: "real-sunlit-ocean",
    name: "محيط مشمس واقعي",
    g1: "#07253B",
    g2: "#0E4A6E",
    g3: "#051929",
    sent: "bg-cyan-600 text-white",
    recv: "bg-[#0A3450]/90 text-cyan-50 border border-cyan-300/25",
    accent: "#22D3EE",
    art: ART_CARTOON_WAVES_POP("#38BDF8", "#0284C7"),
  },
  {
    id: "real-misty-pine",
    name: "غابة الصنوبر الضبابية",
    g1: "#0B1B17",
    g2: "#18362D",
    g3: "#06100D",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#102720]/90 text-emerald-50 border border-emerald-400/20",
    accent: "#34D399",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#6EE7B7", "#A7F3D0", "#06100D"),
    patternOpacity: 0.45,
  },
  {
    id: "real-starry-dunes",
    name: "كثبان الصحراء تحت النجوم",
    g1: "#14101C",
    g2: "#2C1E2B",
    g3: "#0A0810",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#211722]/90 text-amber-50 border border-amber-400/20",
    accent: "#FBBF24",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#FBBF24", "#FDE68A", "#0A0810"),
  },
  {
    id: "real-city-bokeh",
    name: "أضواء المدينة الليلية",
    g1: "#0B0E17",
    g2: "#1B2238",
    g3: "#06080F",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#13192B]/90 text-slate-100 border border-sky-400/20",
    accent: "#38BDF8",
    art: ART_REALISTIC_RAIN_BOKEH("#FBBF24", "#38BDF8"),
    patternOpacity: 0.5,
  },
  {
    id: "real-leather-desk",
    name: "جلد فاخر ومكتب كلاسيكي",
    g1: "#1D130E",
    g2: "#332118",
    g3: "#120B08",
    sent: "bg-amber-700 text-white",
    recv: "bg-[#261912]/92 text-amber-50 border border-amber-400/20",
    accent: "#D97706",
    art: ART_REALISTIC_MARBLE_VEINS("#D97706"),
  },
  {
    id: "real-silk-waves",
    name: "موجات الحرير الداكن",
    g1: "#121324",
    g2: "#232544",
    g3: "#0B0C17",
    sent: "bg-indigo-600 text-white",
    recv: "bg-[#1A1C34]/92 text-indigo-50 border border-indigo-400/20",
    accent: "#818CF8",
    art: ART_REALISTIC_MARBLE_VEINS("#A5B4FC"),
  },
  {
    id: "real-alpine-fog",
    name: "ضباب جبال الألب",
    g1: "#DDE6EE",
    g2: "#C4D3E0",
    g3: "#E7EEF5",
    isDark: false,
    sent: "bg-sky-700 text-white",
    recv: "bg-white/95 text-slate-900 border border-slate-300",
    accent: "#0369A1",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#64748B", "#FFFFFF", "#94A3B8"),
    patternOpacity: 0.48,
  },
  {
    id: "real-highway-lights",
    name: "طريق ليلي سريع",
    g1: "#0B0C12",
    g2: "#1C1A29",
    g3: "#06070B",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#161622]/92 text-slate-100 border border-rose-400/25",
    accent: "#FB7185",
    art: ART_REALISTIC_RAIN_BOKEH("#FB7185", "#FBBF24"),
  },
  {
    id: "real-volcanic-basalt",
    name: "صخر البازلت الداكن",
    g1: "#121214",
    g2: "#222226",
    g3: "#0A0A0C",
    sent: "bg-orange-600 text-white",
    recv: "bg-[#1C1C20]/92 text-stone-100 border border-stone-600/30",
    accent: "#F97316",
    art: ART_REALISTIC_MARBLE_VEINS("#78716C"),
  },
  {
    id: "real-golden-clouds",
    name: "غيوم الساعة الذهبية",
    g1: "#2A1812",
    g2: "#5C311D",
    g3: "#180D0A",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#331D15]/90 text-amber-50 border border-amber-300/25",
    accent: "#FBBF24",
    art: ART_REALISTIC_RAIN_BOKEH("#FBBF24", "#FDA4AF"),
  },
  {
    id: "real-underwater-rays",
    name: "أشعة تحت الماء",
    g1: "#05202E",
    g2: "#0B3D54",
    g3: "#03141E",
    sent: "bg-teal-600 text-white",
    recv: "bg-[#082C3D]/90 text-cyan-50 border border-cyan-400/20",
    accent: "#2DD4BF",
    art: ART_REALISTIC_RAIN_BOKEH("#67E8F9", "#38BDF8"),
  },
  {
    id: "real-autumn-sunlight",
    name: "أشعة شمس الخريف",
    g1: "#FAF0E4",
    g2: "#EFE0CC",
    g3: "#FCF6ED",
    isDark: false,
    sent: "bg-orange-600 text-white",
    recv: "bg-white/95 text-stone-900 border border-orange-200",
    accent: "#EA580C",
    art: ART_ROMANTIC_PETALS("#FB923C", "#F59E0B"),
  },
  {
    id: "real-winter-frost",
    name: "صقيع الشتاء البلوري",
    g1: "#E8F4FA",
    g2: "#D1E7F5",
    g3: "#F0F8FC",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-white/95 text-slate-900 border border-sky-200",
    accent: "#0284C7",
    art: ART_MAJESTIC_GEOMETRY("#38BDF8", "#7DD3FC"),
    patternOpacity: 0.3,
  },
  {
    id: "real-desert-horizon",
    name: "أفق الرمال الذهبية",
    g1: "#F7EDE0",
    g2: "#E9D6BE",
    g3: "#FAF3E8",
    isDark: false,
    sent: "bg-amber-700 text-white",
    recv: "bg-white/95 text-stone-900 border border-amber-200",
    accent: "#B45309",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#D97706", "#F59E0B", "#B45309"),
    patternOpacity: 0.25,
  },
  {
    id: "real-dark-walnut",
    name: "خشب الجوز الملكي",
    g1: "#1A110B",
    g2: "#332015",
    g3: "#100A06",
    sent: "bg-amber-700 text-white",
    recv: "bg-[#261810]/92 text-amber-50 border border-amber-500/25",
    accent: "#D97706",
    art: ART_REALISTIC_MARBLE_VEINS("#B45309"),
    patternOpacity: 0.4,
  },
  {
    id: "real-emerald-velvet",
    name: "مخمل زمردي فاخر",
    g1: "#061C15",
    g2: "#0D3B2C",
    g3: "#04110D",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#0A2B20]/92 text-emerald-50 border border-emerald-400/25",
    accent: "#10B981",
    art: ART_REALISTIC_MARBLE_VEINS("#34D399"),
  },
  {
    id: "real-pearl-silk",
    name: "حرير اللؤلؤ الطبيعي",
    g1: "#F8F6F2",
    g2: "#ECE7DF",
    g3: "#FBF9F6",
    isDark: false,
    sent: "bg-stone-800 text-white",
    recv: "bg-white/95 text-stone-900 border border-stone-200",
    accent: "#78716C",
    art: ART_REALISTIC_MARBLE_VEINS("#D6D3D1"),
    patternOpacity: 0.5,
  },
  {
    id: "real-midnight-harbor",
    name: "ميناء منتصف الليل",
    g1: "#07101C",
    g2: "#10233B",
    g3: "#040A12",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#0C1A2D]/92 text-sky-50 border border-sky-400/25",
    accent: "#38BDF8",
    art: ART_REALISTIC_RAIN_BOKEH("#FBBF24", "#38BDF8"),
    patternOpacity: 0.45,
  },
  {
    id: "real-obsidian-glass",
    name: "زجاج الأوبسيديان المصقول",
    g1: "#0D0F14",
    g2: "#1B202B",
    g3: "#07080B",
    sent: "bg-cyan-600 text-white",
    recv: "bg-[#151A24]/92 text-slate-100 border border-cyan-400/20",
    accent: "#22D3EE",
    art: ART_REALISTIC_RAIN_BOKEH("#38BDF8", "#94A3B8"),
  },
  {
    id: "real-coral-reef",
    name: "الشعاب المرجانية العميقة",
    g1: "#061D29",
    g2: "#0E3C4F",
    g3: "#04131B",
    sent: "bg-rose-500 text-white",
    recv: "bg-[#0A2C3B]/92 text-cyan-50 border border-rose-300/20",
    accent: "#FB7185",
    art: ART_REALISTIC_RAIN_BOKEH("#FDA4AF", "#22D3EE"),
  },
  {
    id: "real-canyon-dusk",
    name: "أخدود الغروب الصخري",
    g1: "#24110D",
    g2: "#54261B",
    g3: "#140907",
    sent: "bg-orange-600 text-white",
    recv: "bg-[#311711]/92 text-orange-50 border border-orange-400/25",
    accent: "#F97316",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#FB923C", "#FBBF24", "#140907"),
    patternOpacity: 0.5,
  },
  {
    id: "real-morning-coffee",
    name: "بخار القهوة الصباحية",
    g1: "#1E1410",
    g2: "#3B271F",
    g3: "#120B09",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#2B1C16]/92 text-amber-50 border border-amber-300/20",
    accent: "#F59E0B",
    art: ART_REALISTIC_RAIN_BOKEH("#FDE68A", "#D97706"),
  },
  {
    id: "real-moonlit-snow",
    name: "ثلوج تحت ضوء القمر",
    g1: "#0B1320",
    g2: "#182A45",
    g3: "#060B14",
    sent: "bg-sky-500 text-white",
    recv: "bg-[#111E33]/92 text-sky-50 border border-sky-300/25",
    accent: "#7DD3FC",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#E0F2FE", "#BAE6FD", "#060B14"),
    patternOpacity: 0.45,
  },
  {
    id: "real-rose-gold-foil",
    name: "رقائق الذهب الوردي",
    g1: "#241319",
    g2: "#47232E",
    g3: "#140A0E",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#2F1820]/92 text-rose-50 border border-rose-300/25",
    accent: "#FDA4AF",
    art: ART_REALISTIC_MARBLE_VEINS("#FDA4AF"),
    patternOpacity: 0.48,
  },
]);

// 5. CARTOON THEMES (18)
const CARTOON_THEMES = buildThemes("cartoon", "cartoon", [
  {
    id: "cart-sky-clouds",
    name: "سماء الغيوم الكرتونية",
    g1: "#BAE6FD",
    g2: "#7DD3FC",
    g3: "#E0F2FE",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-white/95 text-sky-950 border-2 border-sky-300",
    accent: "#0284C7",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#38BDF8"),
    patternOpacity: 0.72,
  },
  {
    id: "cart-space-rocket",
    name: "الفضاء والصاروخ الكرتوني",
    g1: "#1E1B4B",
    g2: "#312E81",
    g3: "#0F172A",
    sent: "bg-amber-500 text-slate-950 font-semibold",
    recv: "bg-[#25235C]/92 text-white border border-indigo-300/35",
    accent: "#FBBF24",
    art: ART_CARTOON_SPACE_Doodle("#38BDF8", "#FBBF24"),
    patternOpacity: 0.65,
  },
  {
    id: "cart-neon-city",
    name: "مدينة النيون الكرتونية",
    g1: "#180A29",
    g2: "#2D124D",
    g3: "#0C0518",
    sent: "bg-cyan-500 text-slate-950 font-semibold",
    recv: "bg-[#220E3B]/92 text-cyan-50 border border-fuchsia-400/35",
    accent: "#22D3EE",
    art: ART_CARTOON_WAVES_POP("#E879F9", "#22D3EE"),
    patternOpacity: 0.45,
  },
  {
    id: "cart-cute-forest",
    name: "غابة الأشجار اللطيفة",
    g1: "#DCFCE7",
    g2: "#BBF7D0",
    g3: "#ECFDF5",
    isDark: false,
    sent: "bg-emerald-600 text-white",
    recv: "bg-white/95 text-emerald-950 border-2 border-emerald-300",
    accent: "#059669",
    art: ART_CARTOON_WAVES_POP("#34D399", "#10B981"),
    patternOpacity: 0.35,
  },
  {
    id: "cart-ocean-bubbles",
    name: "أعماق البحر والفقاعات",
    g1: "#082F49",
    g2: "#0369A1",
    g3: "#0C4A6E",
    sent: "bg-amber-500 text-slate-950 font-semibold",
    recv: "bg-[#073B59]/92 text-sky-50 border border-sky-300/30",
    accent: "#38BDF8",
    art: ART_CARTOON_WAVES_POP("#7DD3FC", "#38BDF8"),
    patternOpacity: 0.55,
  },
  {
    id: "cart-pastel-candy",
    name: "جبال الحلوى الباستيل",
    g1: "#FCE7F3",
    g2: "#E0E7FF",
    g3: "#FDF2F8",
    isDark: false,
    sent: "bg-violet-600 text-white",
    recv: "bg-white/95 text-violet-950 border-2 border-pink-200",
    accent: "#8B5CF6",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#A78BFA"),
    patternOpacity: 0.65,
  },
  {
    id: "cart-doodle-rain",
    name: "قطرات المطر المرسومة",
    g1: "#E0F2FE",
    g2: "#CBD5E1",
    g3: "#F1F5F9",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-white/95 text-slate-900 border-2 border-sky-200",
    accent: "#0284C7",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#0284C7"),
    patternOpacity: 0.6,
  },
  {
    id: "cart-friendly-volcano",
    name: "جزيرة الصيف الكرتونية",
    g1: "#FEF3C7",
    g2: "#FDE68A",
    g3: "#FFFBEB",
    isDark: false,
    sent: "bg-orange-600 text-white",
    recv: "bg-white/95 text-amber-950 border-2 border-amber-300",
    accent: "#EA580C",
    art: ART_CARTOON_WAVES_POP("#FB923C", "#F59E0B"),
    patternOpacity: 0.45,
  },
  {
    id: "cart-desert-oasis",
    name: "الصحراء والواحة الكرتونية",
    g1: "#FFEDD5",
    g2: "#FED7AA",
    g3: "#FFF7ED",
    isDark: false,
    sent: "bg-teal-600 text-white",
    recv: "bg-white/95 text-stone-900 border-2 border-orange-200",
    accent: "#0D9488",
    art: ART_CARTOON_WAVES_POP("#FDBA74", "#FB923C"),
    patternOpacity: 0.5,
  },
  {
    id: "cart-happy-moon",
    name: "ليل القمر والنجوم السعيدة",
    g1: "#0F172A",
    g2: "#1E293B",
    g3: "#090D16",
    sent: "bg-amber-500 text-slate-950 font-semibold",
    recv: "bg-[#1A243B]/92 text-sky-50 border border-amber-300/30",
    accent: "#FBBF24",
    art: ART_CARTOON_SPACE_Doodle("#FBBF24", "#38BDF8"),
    patternOpacity: 0.6,
  },
  {
    id: "cart-magic-castles",
    name: "قلاع السحر الكرتونية",
    g1: "#2E1065",
    g2: "#4C1D95",
    g3: "#1E1B4B",
    sent: "bg-pink-500 text-white",
    recv: "bg-[#3B1775]/92 text-purple-50 border border-purple-300/30",
    accent: "#F472B6",
    art: ART_CARTOON_SPACE_Doodle("#F472B6", "#C084FC"),
    patternOpacity: 0.55,
  },
  {
    id: "cart-snow-cabin",
    name: "كوخ الثلج الكرتوني",
    g1: "#E0F2FE",
    g2: "#BAE6FD",
    g3: "#F0F9FF",
    isDark: false,
    sent: "bg-rose-600 text-white",
    recv: "bg-white/95 text-slate-900 border-2 border-sky-200",
    accent: "#E11D48",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#38BDF8"),
    patternOpacity: 0.65,
  },
  {
    id: "cart-palm-beach",
    name: "شاطئ النخيل المرسوم",
    g1: "#CCFBF1",
    g2: "#99F6E4",
    g3: "#F0FDFA",
    isDark: false,
    sent: "bg-cyan-700 text-white",
    recv: "bg-white/95 text-teal-950 border-2 border-teal-300",
    accent: "#0E7490",
    art: ART_CARTOON_WAVES_POP("#2DD4BF", "#06B6D4"),
    patternOpacity: 0.45,
  },
  {
    id: "cart-butterfly-garden",
    name: "حديقة الفراشات الكرتونية",
    g1: "#F5D0FE",
    g2: "#E9D5FF",
    g3: "#FAF5FF",
    isDark: false,
    sent: "bg-purple-600 text-white",
    recv: "bg-white/95 text-purple-950 border-2 border-purple-200",
    accent: "#9333EA",
    art: ART_ROMANTIC_PETALS("#EC4899", "#A855F7"),
    patternOpacity: 0.5,
  },
  {
    id: "cart-funny-planets",
    name: "مجرة الكواكب الكرتونية",
    g1: "#090D24",
    g2: "#1D1B4D",
    g3: "#120B2B",
    sent: "bg-emerald-500 text-slate-950 font-semibold",
    recv: "bg-[#1A1C42]/92 text-white border border-emerald-400/30",
    accent: "#34D399",
    art: ART_CARTOON_SPACE_Doodle("#34D399", "#F472B6"),
    patternOpacity: 0.62,
  },
  {
    id: "cart-anime-night",
    name: "شارع الأنمي الليلي",
    g1: "#17112B",
    g2: "#2C1B4E",
    g3: "#0D091A",
    sent: "bg-pink-600 text-white",
    recv: "bg-[#22163D]/92 text-pink-50 border border-sky-400/30",
    accent: "#F472B6",
    art: ART_REALISTIC_RAIN_BOKEH("#F472B6", "#38BDF8"),
    patternOpacity: 0.52,
  },
  {
    id: "cart-magic-library",
    name: "مكتبة السحر الكرتونية",
    g1: "#1D162B",
    g2: "#35264F",
    g3: "#110D1A",
    sent: "bg-amber-500 text-slate-950 font-semibold",
    recv: "bg-[#261C3B]/92 text-amber-50 border border-amber-300/25",
    accent: "#FBBF24",
    art: ART_CARTOON_SPACE_Doodle("#FBBF24", "#A78BFA"),
    patternOpacity: 0.5,
  },
  {
    id: "cart-pop-art-waves",
    name: "موجات البوب آرت",
    g1: "#FEF08A",
    g2: "#FDE047",
    g3: "#FEF9C3",
    isDark: false,
    sent: "bg-blue-600 text-white",
    recv: "bg-white/95 text-slate-950 border-2 border-slate-900/20",
    accent: "#2563EB",
    art: ART_CARTOON_WAVES_POP("#38BDF8", "#FB7185"),
    patternOpacity: 0.55,
  },
]);

// 6. TECH & SEASONAL ATMOSPHERIC THEMES (18)
const ATMOSPHERIC_THEMES = buildThemes("atmospheric", "realistic", [
  {
    id: "atm-cyber-matrix",
    name: "مصفوفة السايبر",
    g1: "#031208",
    g2: "#082913",
    g3: "#020A04",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#061E0E]/92 text-emerald-50 border border-emerald-500/30",
    accent: "#10B981",
    art: ART_TECH_CIRCUIT("#34D399"),
    patternOpacity: 0.5,
  },
  {
    id: "atm-dev-dark",
    name: "دارك مود المطورين",
    g1: "#0B101B",
    g2: "#131C2E",
    g3: "#070B12",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#151F33]/92 text-sky-50 border border-sky-500/25",
    accent: "#38BDF8",
    art: ART_TECH_CIRCUIT("#38BDF8"),
  },
  {
    id: "atm-blue-laser",
    name: "أشعة الليزر الزرقاء",
    g1: "#040B1A",
    g2: "#0A204A",
    g3: "#02060F",
    sent: "bg-cyan-600 text-white",
    recv: "bg-[#081736]/92 text-cyan-50 border border-cyan-400/25",
    accent: "#22D3EE",
    art: ART_TECH_CIRCUIT("#22D3EE"),
  },
  {
    id: "atm-spring-tulip",
    name: "ربيع التوليب",
    g1: "#ECFDF5",
    g2: "#FCE7F3",
    g3: "#F0FDF4",
    isDark: false,
    sent: "bg-emerald-600 text-white",
    recv: "bg-white/95 text-slate-900 border border-emerald-200",
    accent: "#10B981",
    art: ART_ROMANTIC_PETALS("#F472B6", "#34D399"),
  },
  {
    id: "atm-mediterranean-summer",
    name: "صيف المتوسط",
    g1: "#E0F2FE",
    g2: "#BAE6FD",
    g3: "#FEF9C3",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-white/95 text-sky-950 border border-sky-200",
    accent: "#0284C7",
    art: ART_CARTOON_WAVES_POP("#0EA5E9", "#38BDF8"),
    patternOpacity: 0.3,
  },
  {
    id: "atm-nordic-winter",
    name: "شتاء الشمال",
    g1: "#0B1622",
    g2: "#192D42",
    g3: "#070E16",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#122233]/92 text-sky-50 border border-sky-300/20",
    accent: "#7DD3FC",
    art: ART_MAJESTIC_GEOMETRY("#BAE6FD", "#7DD3FC"),
    patternOpacity: 0.25,
  },
  {
    id: "atm-cinnamon-autumn",
    name: "خريف القرفة",
    g1: "#24120B",
    g2: "#4A2315",
    g3: "#140A06",
    sent: "bg-orange-600 text-white",
    recv: "bg-[#2E170E]/92 text-orange-50 border border-orange-400/25",
    accent: "#FB923C",
    art: ART_ROMANTIC_PETALS("#FB923C", "#FBBF24"),
  },
  {
    id: "atm-color-prism",
    name: "طيف الألوان",
    g1: "#151226",
    g2: "#261B3D",
    g3: "#0D1A2B",
    sent: "bg-indigo-600 text-white",
    recv: "bg-[#1B1833]/92 text-white border border-indigo-400/25",
    accent: "#818CF8",
    art: ART_REALISTIC_RAIN_BOKEH("#F472B6", "#38BDF8"),
  },
  {
    id: "atm-circuit-board",
    name: "دوائر إلكترونية",
    g1: "#091318",
    g2: "#0F2630",
    g3: "#050B0E",
    sent: "bg-teal-600 text-white",
    recv: "bg-[#0D1E26]/92 text-teal-50 border border-teal-400/25",
    accent: "#2DD4BF",
    art: ART_TECH_CIRCUIT("#2DD4BF"),
    patternOpacity: 0.48,
  },
  {
    id: "atm-sound-waves",
    name: "موجات الصوت",
    g1: "#110F22",
    g2: "#201B40",
    g3: "#0A0914",
    sent: "bg-violet-600 text-white",
    recv: "bg-[#181530]/92 text-violet-50 border border-violet-400/25",
    accent: "#A78BFA",
    art: ART_CARTOON_WAVES_POP("#8B5CF6", "#6366F1"),
  },
  {
    id: "atm-tokyo-night",
    name: "ليل طوكيو",
    g1: "#0D0B1A",
    g2: "#21143B",
    g3: "#07060F",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#19122E]/92 text-rose-50 border border-rose-400/25",
    accent: "#FB7185",
    art: ART_REALISTIC_RAIN_BOKEH("#38BDF8", "#FB7185"),
  },
  {
    id: "atm-alula-desert",
    name: "صحراء العلا",
    g1: "#29180E",
    g2: "#54321D",
    g3: "#170D07",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#341F12]/92 text-amber-50 border border-amber-400/25",
    accent: "#F59E0B",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#F59E0B", "#FDE68A", "#170D07"),
  },
  {
    id: "atm-ice-lake",
    name: "بحيرة الجليد",
    g1: "#0A1B24",
    g2: "#143747",
    g3: "#061016",
    sent: "bg-cyan-600 text-white",
    recv: "bg-[#0E2733]/92 text-cyan-50 border border-cyan-300/25",
    accent: "#67E8F9",
    art: ART_REALISTIC_MARBLE_VEINS("#A5F3FC"),
  },
  {
    id: "atm-pine-grove",
    name: "حديقة الصنوبر",
    g1: "#0D1A12",
    g2: "#1A3324",
    g3: "#070F0A",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#122419]/92 text-emerald-50 border border-emerald-400/20",
    accent: "#34D399",
    art: ART_REALISTIC_MOUNTAIN_DEPTH("#34D399", "#6EE7B7", "#070F0A"),
  },
  {
    id: "atm-future-horizon",
    name: "أفق المستقبل",
    g1: "#090E1C",
    g2: "#142242",
    g3: "#050810",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#0F1930]/92 text-sky-50 border border-sky-400/25",
    accent: "#38BDF8",
    art: ART_TECH_CIRCUIT("#60A5FA"),
  },
  {
    id: "atm-shimmer-opal",
    name: "أوبال متلألئ",
    g1: "#F4F1FA",
    g2: "#E4F2F8",
    g3: "#F9EEF6",
    isDark: false,
    sent: "bg-indigo-600 text-white",
    recv: "bg-white/95 text-slate-900 border border-indigo-200",
    accent: "#6366F1",
    art: ART_REALISTIC_MARBLE_VEINS("#C084FC"),
  },
  {
    id: "atm-antique-bronze",
    name: "برونز عتيق",
    g1: "#1C140C",
    g2: "#362617",
    g3: "#100B06",
    sent: "bg-amber-700 text-white",
    recv: "bg-[#261B10]/92 text-amber-50 border border-amber-500/25",
    accent: "#D97706",
    art: ART_MAJESTIC_GEOMETRY("#D97706", "#FBBF24"),
  },
  {
    id: "atm-crystal-ice",
    name: "كريستال جليدي",
    g1: "#EEF7FC",
    g2: "#DCEEF8",
    g3: "#F5FAFD",
    isDark: false,
    sent: "bg-cyan-700 text-white",
    recv: "bg-white/95 text-slate-900 border border-cyan-200",
    accent: "#0891B2",
    art: ART_MAJESTIC_GEOMETRY("#22D3EE", "#0284C7"),
    patternOpacity: 0.26,
  },
]);

// 7. ANIME THEMES (12)
const ANIME_THEMES = buildThemes("anime", "cartoon", [
  {
    id: "ani-shibuya-neon",
    name: "شيبويا نيون أنمي",
    g1: "#140B29",
    g2: "#311259",
    g3: "#0A0717",
    sent: "bg-fuchsia-600 text-white",
    recv: "bg-[#211040]/92 text-fuchsia-50 border border-fuchsia-400/30",
    accent: "#E879F9",
    art: ART_ANIME_SCENES("#E879F9", "#38BDF8"),
    patternOpacity: 0.55,
  },
  {
    id: "ani-kyoto-shrine",
    name: "معبد كيوتو والساكورا",
    g1: "#FFF0F5",
    g2: "#FFE0EB",
    g3: "#FDF2F8",
    isDark: false,
    sent: "bg-rose-600 text-white",
    recv: "bg-white/95 text-rose-950 border border-rose-200",
    accent: "#E11D48",
    art: ART_ANIME_SCENES("#E11D48", "#FB7185"),
    patternOpacity: 0.5,
  },
  {
    id: "ani-your-name-sky",
    name: "شهاب السماء (أنمي رومنسي)",
    g1: "#0D1230",
    g2: "#2C1B4D",
    g3: "#4A2040",
    sent: "bg-sky-500 text-white",
    recv: "bg-[#1A163D]/90 text-sky-50 border border-pink-300/30",
    accent: "#38BDF8",
    art: ART_ANIME_SCENES("#38BDF8", "#F472B6"),
    patternOpacity: 0.6,
  },
  {
    id: "ani-shonen-aura",
    name: "هالة الشونين البركانية",
    g1: "#1C0808",
    g2: "#471111",
    g3: "#0E0505",
    sent: "bg-orange-600 text-white",
    recv: "bg-[#2B0C0C]/92 text-orange-50 border border-amber-400/30",
    accent: "#F97316",
    art: ART_ANIME_SCENES("#F97316", "#FBBF24"),
    patternOpacity: 0.55,
  },
  {
    id: "ani-spirit-lanterns",
    name: "فوانيس الأرواح الليلية",
    g1: "#09181D",
    g2: "#13353E",
    g3: "#061014",
    sent: "bg-amber-500 text-slate-950 font-semibold",
    recv: "bg-[#0F262E]/92 text-amber-50 border border-amber-300/30",
    accent: "#FBBF24",
    art: ART_ANIME_SCENES("#FBBF24", "#2DD4BF"),
    patternOpacity: 0.58,
  },
  {
    id: "ani-mecha-hangar",
    name: "ميكانيك الميكا الأزرق",
    g1: "#081224",
    g2: "#11284F",
    g3: "#050B17",
    sent: "bg-cyan-500 text-slate-950 font-semibold",
    recv: "bg-[#0E1E3B]/92 text-cyan-50 border border-cyan-400/30",
    accent: "#22D3EE",
    art: ART_TECH_CIRCUIT("#22D3EE"),
    patternOpacity: 0.5,
  },
  {
    id: "ani-ghibli-meadow",
    name: "مرج الأنمي الدافئ",
    g1: "#E0F7EC",
    g2: "#BAE6FD",
    g3: "#DCFCE7",
    isDark: false,
    sent: "bg-emerald-600 text-white",
    recv: "bg-white/95 text-emerald-950 border-2 border-emerald-200",
    accent: "#059669",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#34D399"),
    patternOpacity: 0.65,
  },
  {
    id: "ani-samurai-moon",
    name: "قمر الساموراي القرمزي",
    g1: "#14080E",
    g2: "#380E1E",
    g3: "#090407",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#240B14]/92 text-rose-50 border border-rose-400/30",
    accent: "#FB7185",
    art: ART_ANIME_SCENES("#FB7185", "#FDE047"),
    patternOpacity: 0.5,
  },
  {
    id: "ani-academy-blossom",
    name: "أكاديمية الربيع والساكورا",
    g1: "#FCE7F3",
    g2: "#E0F2FE",
    g3: "#FDF2F8",
    isDark: false,
    sent: "bg-pink-600 text-white",
    recv: "bg-white/95 text-pink-950 border border-pink-200",
    accent: "#DB2777",
    art: ART_ROMANTIC_PETALS("#F472B6", "#38BDF8"),
    patternOpacity: 0.52,
  },
  {
    id: "ani-cyber-edgerunner",
    name: "سايبربانك الأنمي",
    g1: "#1A1705",
    g2: "#2E123B",
    g3: "#0B0A14",
    sent: "bg-yellow-400 text-slate-950 font-bold",
    recv: "bg-[#1A1329]/92 text-yellow-100 border border-yellow-400/35",
    accent: "#FACC15",
    art: ART_ANIME_SCENES("#FACC15", "#22D3EE"),
    patternOpacity: 0.55,
  },
  {
    id: "ani-shinobi-scroll",
    name: "لفافة الشينوبي الداكنة",
    g1: "#10141D",
    g2: "#202A3D",
    g3: "#090C12",
    sent: "bg-indigo-600 text-white",
    recv: "bg-[#171E2E]/92 text-slate-100 border border-indigo-400/25",
    accent: "#818CF8",
    art: ART_ANIME_SCENES("#818CF8", "#F97316"),
    patternOpacity: 0.48,
  },
  {
    id: "ani-sunset-rooftop",
    name: "سطح المدرسة وقت الغروب",
    g1: "#3D1810",
    g2: "#85341F",
    g3: "#210D16",
    sent: "bg-amber-500 text-slate-950 font-semibold",
    recv: "bg-[#381713]/90 text-amber-50 border border-amber-300/30",
    accent: "#FBBF24",
    art: ART_ANIME_SCENES("#FBBF24", "#FB7185"),
    patternOpacity: 0.52,
  },
]);

// 8. HELLO KITTY THEMES (10)
const HELLO_KITTY_THEMES = buildThemes("hello-kitty", "cartoon", [
  {
    id: "hk-classic-bow",
    name: "هيلو كيتي الكلاسيكي",
    g1: "#FFF0F6",
    g2: "#FFD6E7",
    g3: "#FFF5F9",
    isDark: false,
    sent: "bg-pink-500 text-white",
    recv: "bg-white/95 text-pink-950 border-2 border-pink-200",
    accent: "#EC4899",
    art: ART_HELLO_KITTY("#FF4D8D", "#F472B6"),
    patternOpacity: 0.72,
  },
  {
    id: "hk-strawberry-milk",
    name: "هيلو كيتي حليب الفراولة",
    g1: "#FFE4EE",
    g2: "#FFC2D9",
    g3: "#FFF0F5",
    isDark: false,
    sent: "bg-rose-500 text-white",
    recv: "bg-white/95 text-rose-950 border-2 border-rose-200",
    accent: "#F43F5E",
    art: ART_HELLO_KITTY("#FB7185", "#E11D48"),
    patternOpacity: 0.7,
  },
  {
    id: "hk-pastel-dream",
    name: "هيلو كيتي حلم الباستيل",
    g1: "#FCE7F3",
    g2: "#E0E7FF",
    g3: "#F5F3FF",
    isDark: false,
    sent: "bg-fuchsia-500 text-white",
    recv: "bg-white/95 text-fuchsia-950 border-2 border-pink-200",
    accent: "#D946EF",
    art: ART_HELLO_KITTY("#F472B6", "#A78BFA"),
    patternOpacity: 0.7,
  },
  {
    id: "hk-red-ribbon",
    name: "هيلو كيتي الفيونكة الحمراء",
    g1: "#FFF5F5",
    g2: "#FFE3E3",
    g3: "#FFF0F0",
    isDark: false,
    sent: "bg-red-500 text-white",
    recv: "bg-white/95 text-rose-950 border-2 border-red-200",
    accent: "#EF4444",
    art: ART_HELLO_KITTY("#EF4444", "#F43F5E"),
    patternOpacity: 0.72,
  },
  {
    id: "hk-lavender-kitty",
    name: "هيلو كيتي اللافندر",
    g1: "#F5EDFF",
    g2: "#E6D4FF",
    g3: "#FAF5FF",
    isDark: false,
    sent: "bg-purple-500 text-white",
    recv: "bg-white/95 text-purple-950 border-2 border-purple-200",
    accent: "#A855F7",
    art: ART_HELLO_KITTY("#F472B6", "#A855F7"),
    patternOpacity: 0.7,
  },
  {
    id: "hk-midnight-pink",
    name: "هيلو كيتي الليل الوردي",
    g1: "#230B18",
    g2: "#42122D",
    g3: "#160710",
    sent: "bg-pink-500 text-white",
    recv: "bg-[#310E22]/92 text-pink-50 border border-pink-400/35",
    accent: "#F472B6",
    art: ART_HELLO_KITTY("#FF4D8D", "#F9A8D4"),
    patternOpacity: 0.58,
  },
  {
    id: "hk-kuromi-kitty",
    name: "هيلو كيتي أسود ووردي",
    g1: "#140D19",
    g2: "#2C1635",
    g3: "#0C0810",
    sent: "bg-fuchsia-600 text-white",
    recv: "bg-[#22122A]/92 text-pink-50 border border-fuchsia-400/35",
    accent: "#E879F9",
    art: ART_HELLO_KITTY("#EC4899", "#C084FC"),
    patternOpacity: 0.55,
  },
  {
    id: "hk-mint-macaron",
    name: "هيلو كيتي ماكارون نعناعي",
    g1: "#ECFEFF",
    g2: "#FFE4F0",
    g3: "#F0FDF4",
    isDark: false,
    sent: "bg-teal-500 text-white",
    recv: "bg-white/95 text-teal-950 border-2 border-pink-200",
    accent: "#14B8A6",
    art: ART_HELLO_KITTY("#FB7185", "#2DD4BF"),
    patternOpacity: 0.68,
  },
  {
    id: "hk-sakura-ribbon",
    name: "هيلو كيتي أزهار الساكورا",
    g1: "#FFF1F7",
    g2: "#FDE2EF",
    g3: "#FFF8FB",
    isDark: false,
    sent: "bg-pink-600 text-white",
    recv: "bg-white/95 text-rose-950 border-2 border-pink-200",
    accent: "#EC4899",
    art: ART_HELLO_KITTY("#F472B6", "#FB7185"),
    patternOpacity: 0.72,
  },
  {
    id: "hk-cotton-candy",
    name: "هيلو كيتي غزل البنات",
    g1: "#FFE8F5",
    g2: "#DBF4FF",
    g3: "#FFF2FA",
    isDark: false,
    sent: "bg-pink-500 text-white",
    recv: "bg-white/95 text-slate-900 border-2 border-sky-200",
    accent: "#EC4899",
    art: ART_HELLO_KITTY("#FF5C9D", "#38BDF8"),
    patternOpacity: 0.68,
  },
]);

// 9. POWERPUFF GIRLS THEMES (10)
const POWERPUFF_THEMES = buildThemes("powerpuff", "cartoon", [
  {
    id: "ppg-trio-trail",
    name: "فتيات القوة (الثلاثي البطولي)",
    g1: "#FFF5FA",
    g2: "#EBF8FF",
    g3: "#ECFDF5",
    isDark: false,
    sent: "bg-pink-600 text-white",
    recv: "bg-white/95 text-slate-900 border-2 border-pink-300",
    accent: "#EC4899",
    art: ART_POWERPUFF("#F472B6", "#38BDF8", "#4ADE80"),
    patternOpacity: 0.75,
  },
  {
    id: "ppg-blossom-pink",
    name: "بلوسوم (القوة الوردية)",
    g1: "#FFE8F3",
    g2: "#FFC9E2",
    g3: "#FFF2F8",
    isDark: false,
    sent: "bg-pink-600 text-white",
    recv: "bg-white/95 text-pink-950 border-2 border-pink-300",
    accent: "#DB2777",
    art: ART_POWERPUFF("#EC4899", "#FB7185", "#FBBF24"),
    patternOpacity: 0.72,
  },
  {
    id: "ppg-bubbles-blue",
    name: "بابلز (القوة السماوية)",
    g1: "#E0F4FF",
    g2: "#BAE6FD",
    g3: "#F0F9FF",
    isDark: false,
    sent: "bg-sky-500 text-white",
    recv: "bg-white/95 text-sky-950 border-2 border-sky-300",
    accent: "#0EA5E9",
    art: ART_POWERPUFF("#38BDF8", "#60A5FA", "#FACC15"),
    patternOpacity: 0.72,
  },
  {
    id: "ppg-buttercup-green",
    name: "باتركاب (القوة الخضراء)",
    g1: "#DCFCE7",
    g2: "#BBF7D0",
    g3: "#F0FDF4",
    isDark: false,
    sent: "bg-emerald-600 text-white",
    recv: "bg-white/95 text-emerald-950 border-2 border-emerald-300",
    accent: "#16A34A",
    art: ART_POWERPUFF("#22C55E", "#4ADE80", "#0F172A"),
    patternOpacity: 0.68,
  },
  {
    id: "ppg-townsville-night",
    name: "سماء تاونسفيل الليلية",
    g1: "#140B29",
    g2: "#1D1B4B",
    g3: "#0A152E",
    sent: "bg-pink-500 text-white",
    recv: "bg-[#1C163B]/92 text-white border border-sky-400/35",
    accent: "#F472B6",
    art: ART_POWERPUFF("#F472B6", "#38BDF8", "#4ADE80"),
    patternOpacity: 0.65,
  },
  {
    id: "ppg-chemical-x",
    name: "عنصر X المتوهج",
    g1: "#0B0D17",
    g2: "#1E1438",
    g3: "#091A16",
    sent: "bg-emerald-500 text-slate-950 font-bold",
    recv: "bg-[#16132B]/92 text-emerald-50 border border-emerald-400/35",
    accent: "#34D399",
    art: ART_POWERPUFF("#E879F9", "#22D3EE", "#4ADE80"),
    patternOpacity: 0.6,
  },
  {
    id: "ppg-heart-pop",
    name: "قلوب فتيات القوة الكرتونية",
    g1: "#FFF0F7",
    g2: "#FCE7F3",
    g3: "#E0F2FE",
    isDark: false,
    sent: "bg-rose-500 text-white",
    recv: "bg-white/95 text-rose-950 border-2 border-rose-300",
    accent: "#F43F5E",
    art: ART_POWERPUFF("#FB7185", "#F472B6", "#38BDF8"),
    patternOpacity: 0.72,
  },
  {
    id: "ppg-retro-comic",
    name: "كوميك تاونسفيل الكلاسيكي",
    g1: "#FEF3C7",
    g2: "#FCE7F3",
    g3: "#E0F2FE",
    isDark: false,
    sent: "bg-blue-600 text-white",
    recv: "bg-white/95 text-slate-900 border-2 border-slate-900/20",
    accent: "#2563EB",
    art: ART_POWERPUFF("#F43F5E", "#38BDF8", "#22C55E"),
    patternOpacity: 0.7,
  },
  {
    id: "ppg-neon-arcade",
    name: "فتيات القوة نيون آركيد",
    g1: "#130720",
    g2: "#291042",
    g3: "#0B1930",
    sent: "bg-cyan-500 text-slate-950 font-bold",
    recv: "bg-[#1F0F33]/92 text-cyan-50 border border-pink-400/35",
    accent: "#22D3EE",
    art: ART_POWERPUFF("#FF4D8D", "#00E5FF", "#39FF14"),
    patternOpacity: 0.65,
  },
  {
    id: "ppg-pastel-clouds",
    name: "غيوم فتيات القوة اللطيفة",
    g1: "#FDE8F2",
    g2: "#DCF3FF",
    g3: "#DCFCE7",
    isDark: false,
    sent: "bg-pink-500 text-white",
    recv: "bg-white/95 text-slate-900 border-2 border-pink-200",
    accent: "#EC4899",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#F472B6"),
    patternOpacity: 0.7,
  },
  {
    id: "ppg-bubbles-ocean",
    name: "بابلز (فقاعات المحيط الزرقاء)",
    g1: "#DBEAFE",
    g2: "#7DD3FC",
    g3: "#F0F9FF",
    isDark: false,
    sent: "bg-sky-600 text-white",
    recv: "bg-white/95 text-sky-950 border-2 border-sky-300",
    accent: "#0284C7",
    art: ART_CARTOON_HEARTS_CLOUDS("#FFFFFF", "#38BDF8"),
    patternOpacity: 0.75,
  },
  {
    id: "ppg-bubbles-night-spark",
    name: "بابلز (بريق الليل السماوي)",
    g1: "#071E3D",
    g2: "#0E3B6E",
    g3: "#041226",
    sent: "bg-sky-500 text-white",
    recv: "bg-[#0B2A4F]/92 text-sky-50 border border-sky-300/40",
    accent: "#38BDF8",
    art: ART_POWERPUFF("#38BDF8", "#7DD3FC", "#FDE047"),
    patternOpacity: 0.65,
  },
  {
    id: "ppg-blossom-berry",
    name: "بلوسوم (توت وفيونكة حمراء)",
    g1: "#FFE4EE",
    g2: "#FDA4AF",
    g3: "#FFF1F2",
    isDark: false,
    sent: "bg-rose-600 text-white",
    recv: "bg-white/95 text-rose-950 border-2 border-rose-300",
    accent: "#E11D48",
    art: ART_HELLO_KITTY("#FB7185", "#E11D48"),
    patternOpacity: 0.65,
  },
  {
    id: "ppg-blossom-velvet",
    name: "بلوسوم (المخمل الوردي)",
    g1: "#2A0818",
    g2: "#50112E",
    g3: "#18040E",
    sent: "bg-pink-500 text-white",
    recv: "bg-[#3B0C22]/92 text-pink-50 border border-pink-400/35",
    accent: "#F472B6",
    art: ART_POWERPUFF("#F472B6", "#FB7185", "#FBBF24"),
    patternOpacity: 0.6,
  },
  {
    id: "ppg-buttercup-neon",
    name: "باتركاب (الطاقة الخضراء الداكنة)",
    g1: "#052012",
    g2: "#0C4226",
    g3: "#03120A",
    sent: "bg-emerald-500 text-slate-950 font-bold",
    recv: "bg-[#082B19]/92 text-emerald-50 border border-emerald-400/35",
    accent: "#4ADE80",
    art: ART_POWERPUFF("#22C55E", "#4ADE80", "#A3E635"),
    patternOpacity: 0.64,
  },
  {
    id: "ppg-buttercup-mint",
    name: "باتركاب (نعناع الربيع)",
    g1: "#ECFDF5",
    g2: "#A7F3D0",
    g3: "#F0FDF4",
    isDark: false,
    sent: "bg-emerald-600 text-white",
    recv: "bg-white/95 text-emerald-950 border-2 border-emerald-300",
    accent: "#059669",
    art: ART_POWERPUFF("#10B981", "#34D399", "#1E293B"),
    patternOpacity: 0.66,
  },
]);

const ROSES_THEMES = buildThemes("roses", "realistic", [
  {
    id: "roses-damask-velvet",
    name: "الورد الدمشقي المخملي",
    g1: "#2A0815",
    g2: "#6B1134",
    g3: "#14040A",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#300B1B]/90 text-rose-50 border border-rose-400/25",
    accent: "#FB7185",
    art: ART_ROSES_PATTERN("#FB7185", "#34D399"),
    patternOpacity: 0.48,
    tags: ["roses", "romantic"],
  },
  {
    id: "roses-blush-garden",
    name: "بستان الجوري الوردي",
    g1: "#FFF1F5",
    g2: "#FFD6E4",
    g3: "#FFEBF2",
    isDark: false,
    sent: "bg-rose-500 text-white",
    recv: "bg-white/95 text-rose-950 border border-rose-200",
    accent: "#F43F5E",
    art: ART_ROSES_PATTERN("#F43F5E", "#10B981"),
    patternOpacity: 0.52,
    tags: ["roses", "romantic", "girls"],
  },
  {
    id: "roses-midnight-peony",
    name: "فاوانيا منتصف الليل",
    g1: "#190B22",
    g2: "#4A154B",
    g3: "#0E0614",
    sent: "bg-pink-600 text-white",
    recv: "bg-[#251033]/90 text-pink-50 border border-pink-400/25",
    accent: "#F472B6",
    art: ART_ROSES_PATTERN("#F472B6", "#A78BFA"),
    patternOpacity: 0.45,
    tags: ["roses", "romantic"],
  },
  {
    id: "roses-white-jasmine",
    name: "ياسمين الفجر الأبيض",
    g1: "#F8FAFC",
    g2: "#ECFDF5",
    g3: "#FFF1F2",
    isDark: false,
    sent: "bg-emerald-600 text-white",
    recv: "bg-white/95 text-slate-900 border border-emerald-200",
    accent: "#10B981",
    art: ART_ROSES_PATTERN("#FDA4AF", "#34D399"),
    patternOpacity: 0.5,
    tags: ["roses", "simple"],
  },
  {
    id: "roses-golden-camellia",
    name: "كاميليا المساء الذهبية",
    g1: "#291216",
    g2: "#5E1F28",
    g3: "#180A0D",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#311319]/90 text-amber-50 border border-amber-400/25",
    accent: "#F59E0B",
    art: ART_ROSES_PATTERN("#FBBF24", "#FB7185"),
    patternOpacity: 0.46,
    tags: ["roses", "romantic", "majestic"],
  },
]);

const FOOTBALL_THEMES = buildThemes("football", "realistic", [
  {
    id: "fb-champions-night",
    name: "ليلة ملعب الأبطال",
    g1: "#041C11",
    g2: "#0B4628",
    g3: "#030E09",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#092919]/92 text-emerald-50 border border-emerald-400/25",
    accent: "#22C55E",
    art: ART_FOOTBALL_PATTERN("#4ADE80", "#FACC15"),
    patternOpacity: 0.46,
    tags: ["football", "realistic", "boys"],
  },
  {
    id: "fb-gold-trophy",
    name: "الكأس الذهبي الأسطوري",
    g1: "#0F172A",
    g2: "#1E293B",
    g3: "#020617",
    sent: "bg-amber-500 text-slate-950 font-semibold",
    recv: "bg-slate-900/90 text-amber-50 border border-amber-400/30",
    accent: "#FBBF24",
    art: ART_FOOTBALL_PATTERN("#FBBF24", "#FDE047"),
    patternOpacity: 0.44,
    tags: ["football", "majestic", "boys"],
  },
  {
    id: "fb-cyber-stadium",
    name: "أضواء الستاد الزرقاء",
    g1: "#061529",
    g2: "#0F3460",
    g3: "#040B16",
    sent: "bg-sky-600 text-white",
    recv: "bg-[#0A1E3A]/90 text-sky-50 border border-sky-400/25",
    accent: "#38BDF8",
    art: ART_FOOTBALL_PATTERN("#38BDF8", "#E0F2FE"),
    patternOpacity: 0.45,
    tags: ["football", "boys", "realistic"],
  },
  {
    id: "fb-crimson-derby",
    name: "ديربي القمة القرمزي",
    g1: "#2A090C",
    g2: "#631219",
    g3: "#140406",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#310B10]/90 text-rose-50 border border-rose-400/25",
    accent: "#FB7185",
    art: ART_FOOTBALL_PATTERN("#FDA4AF", "#FBBF24"),
    patternOpacity: 0.42,
    tags: ["football", "boys"],
  },
  {
    id: "fb-tactical-slate",
    name: "تكتيك المستطيل الأخضر",
    g1: "#0B2419",
    g2: "#13422D",
    g3: "#06140E",
    sent: "bg-teal-600 text-white",
    recv: "bg-[#0E2E20]/90 text-teal-50 border border-teal-300/25",
    accent: "#2DD4BF",
    art: ART_FOOTBALL_PATTERN("#5EEAD4", "#FFFFFF"),
    patternOpacity: 0.42,
    tags: ["football", "simple"],
  },
]);

const ANIMALS_THEMES = buildThemes("animals", "realistic", [
  {
    id: "ani-snow-wolf",
    name: "ذئب القمم الثلجية",
    g1: "#0F172A",
    g2: "#1E293B",
    g3: "#0B1120",
    sent: "bg-sky-600 text-white",
    recv: "bg-slate-900/90 text-slate-100 border border-sky-400/25",
    accent: "#7DD3FC",
    art: ART_ANIMALS_PATTERN("#94A3B8", "#38BDF8"),
    patternOpacity: 0.46,
    tags: ["animals", "realistic", "boys"],
  },
  {
    id: "ani-arabian-horse",
    name: "صهل الخيل العربي الأصيل",
    g1: "#24130B",
    g2: "#542B16",
    g3: "#120905",
    sent: "bg-amber-600 text-white",
    recv: "bg-[#2C180E]/90 text-amber-50 border border-amber-400/25",
    accent: "#F59E0B",
    art: ART_ANIMALS_PATTERN("#D97706", "#FDE68A"),
    patternOpacity: 0.46,
    tags: ["animals", "majestic", "realistic"],
  },
  {
    id: "ani-pastel-kittens",
    name: "قطط الباستيل اللطيفة",
    g1: "#FFF1F2",
    g2: "#FCE7F3",
    g3: "#FFFBEB",
    isDark: false,
    sent: "bg-pink-500 text-white",
    recv: "bg-white/95 text-slate-900 border border-pink-200",
    accent: "#EC4899",
    art: ART_ANIMALS_PATTERN("#F472B6", "#FB7185"),
    patternOpacity: 0.55,
    styleMode: "cartoon",
    tags: ["animals", "girls", "cartoon"],
  },
  {
    id: "ani-golden-falcon",
    name: "صقر الصحراء الحر",
    g1: "#1C140A",
    g2: "#452F14",
    g3: "#0D0A05",
    sent: "bg-yellow-600 text-white",
    recv: "bg-[#23190C]/90 text-amber-50 border border-yellow-400/25",
    accent: "#EAB308",
    art: ART_ANIMALS_PATTERN("#FBBF24", "#FDE047"),
    patternOpacity: 0.44,
    tags: ["animals", "majestic", "boys"],
  },
  {
    id: "ani-forest-deer",
    name: "غزال الغابة الهادئة",
    g1: "#052016",
    g2: "#0D3B29",
    g3: "#03120C",
    sent: "bg-emerald-600 text-white",
    recv: "bg-[#09291D]/90 text-emerald-50 border border-emerald-400/25",
    accent: "#34D399",
    art: ART_ANIMALS_PATTERN("#34D399", "#A7F3D0"),
    patternOpacity: 0.45,
    tags: ["animals", "realistic"],
  },
]);

const GIRLS_THEMES = buildThemes("girls", "cartoon", [
  {
    id: "girls-lavender-dream",
    name: "حلم البنات اللافندر",
    g1: "#F5F3FF",
    g2: "#EDE9FE",
    g3: "#FCE7F3",
    isDark: false,
    sent: "bg-violet-600 text-white",
    recv: "bg-white/95 text-violet-950 border border-violet-200",
    accent: "#8B5CF6",
    art: ART_GIRLS_FLORAL("#A78BFA", "#F472B6"),
    patternOpacity: 0.54,
    tags: ["girls", "romantic"],
  },
  {
    id: "girls-velvet-pearl",
    name: "لؤلؤة المخمل الوردية",
    g1: "#2A0B1B",
    g2: "#591337",
    g3: "#14040C",
    sent: "bg-pink-500 text-white",
    recv: "bg-[#360E23]/92 text-pink-50 border border-pink-400/30",
    accent: "#F472B6",
    art: ART_GIRLS_FLORAL("#F472B6", "#FBBF24"),
    patternOpacity: 0.5,
    tags: ["girls", "romantic"],
  },
  {
    id: "girls-mint-macaron",
    name: "ماكارون النعناع للبنات",
    g1: "#ECFDF5",
    g2: "#D1FAE5",
    g3: "#FCE7F3",
    isDark: false,
    sent: "bg-teal-600 text-white",
    recv: "bg-white/95 text-teal-950 border border-teal-200",
    accent: "#14B8A6",
    art: ART_GIRLS_FLORAL("#34D399", "#F472B6"),
    patternOpacity: 0.52,
    tags: ["girls", "simple"],
  },
]);

const BOYS_THEMES = buildThemes("boys", "realistic", [
  {
    id: "boys-obsidian-carbon",
    name: "كربون الأولاد السيبراني",
    g1: "#090D16",
    g2: "#111827",
    g3: "#030712",
    sent: "bg-sky-600 text-white",
    recv: "bg-slate-900/90 text-slate-100 border border-sky-500/25",
    accent: "#38BDF8",
    art: ART_BOYS_TECH("#38BDF8", "#818CF8"),
    patternOpacity: 0.45,
    tags: ["boys", "realistic"],
  },
  {
    id: "boys-crimson-gamer",
    name: "جيمر التوهج الأحمر",
    g1: "#18080B",
    g2: "#3B0D14",
    g3: "#0A0305",
    sent: "bg-rose-600 text-white",
    recv: "bg-[#230B0F]/92 text-rose-50 border border-rose-500/30",
    accent: "#F43F5E",
    art: ART_BOYS_TECH("#F43F5E", "#FB923C"),
    patternOpacity: 0.48,
    tags: ["boys", "cartoon"],
  },
  {
    id: "boys-royal-cobalt",
    name: "كوبالت الشباب الرياضي",
    g1: "#08142E",
    g2: "#132E63",
    g3: "#040A1A",
    sent: "bg-blue-600 text-white",
    recv: "bg-[#0C1D42]/92 text-blue-50 border border-blue-400/25",
    accent: "#60A5FA",
    art: ART_BOYS_TECH("#60A5FA", "#22D3EE"),
    patternOpacity: 0.44,
    tags: ["boys", "realistic"],
  },
]);

export const CHAT_THEMES: ChatThemeDefinition[] = [
  ...AISTUDIO_PHOTO_THEMES,
  ...ROMANTIC_THEMES,
  ...ROSES_THEMES,
  ...MAJESTIC_THEMES,
  ...SIMPLE_THEMES,
  ...REALISTIC_THEMES,
  ...CARTOON_THEMES,
  ...ANIME_THEMES,
  ...GIRLS_THEMES,
  ...BOYS_THEMES,
  ...FOOTBALL_THEMES,
  ...ANIMALS_THEMES,
  ...HELLO_KITTY_THEMES,
  ...POWERPUFF_THEMES,
  ...ATMOSPHERIC_THEMES,
];

export function countThemesByCategory(cat: "all" | ChatThemeCategory): number {
  if (cat === "all") return CHAT_THEMES.length;
  return CHAT_THEMES.filter(
    (t) => t.category === cat || t.tags?.includes(cat)
  ).length;
}

export const CHAT_THEME_CATEGORIES: Array<{
  id: "all" | ChatThemeCategory;
  label: string;
}> = [
  { id: "all", label: `الكل (${countThemesByCategory("all")})` },
  { id: "romantic", label: `رومنسي (${countThemesByCategory("romantic")})` },
  { id: "shrines", label: `المراقد المقدسة (${countThemesByCategory("shrines")})` },
  { id: "makkah", label: `مكة المكرمة (${countThemesByCategory("makkah")})` },
  { id: "roses", label: `ورود (${countThemesByCategory("roses")})` },
  { id: "majestic", label: `مهيب (${countThemesByCategory("majestic")})` },
  { id: "anime", label: `أنمي (${countThemesByCategory("anime")})` },
  { id: "girls", label: `بنات (${countThemesByCategory("girls")})` },
  { id: "boys", label: `اولاد (${countThemesByCategory("boys")})` },
  { id: "realistic", label: `واقعي (${countThemesByCategory("realistic")})` },
  { id: "football", label: `كرة قدم (${countThemesByCategory("football")})` },
  { id: "animals", label: `حيوانات (${countThemesByCategory("animals")})` },
  { id: "powerpuff", label: `فتيات القوة (${countThemesByCategory("powerpuff")})` },
  { id: "hello-kitty", label: `هيلو كيتي (${countThemesByCategory("hello-kitty")})` },
  { id: "cartoon", label: `كرتوني (${countThemesByCategory("cartoon")})` },
  { id: "simple", label: `بسيط (${countThemesByCategory("simple")})` },
  { id: "atmospheric", label: `تقني وموسمي (${countThemesByCategory("atmospheric")})` },
];

export function getChatThemeById(id?: string): ChatThemeDefinition | null {
  if (!id) return null;
  return CHAT_THEMES.find((t) => t.id === id) ?? null;
}
