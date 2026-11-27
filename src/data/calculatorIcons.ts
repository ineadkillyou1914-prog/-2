import type { DisguiseMode } from "../types/app.ts";

export interface AppIconOption {
  id: string;
  label: string;
  osBadge: string;
  category: DisguiseMode;
  themeColor: string;
  defaultName: string;
}

export const APP_ICON_OPTIONS: AppIconOption[] = [
  // Multi-OS Calculator Icons across Phone & Desktop Versions
  {
    id: "calc-ios-dark",
    label: "آيفون iOS 18 الداكن",
    osBadge: "iOS 18",
    category: "calculator",
    themeColor: "#1C1C1E",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-ios-light",
    label: "آيفون iOS الفاتح",
    osBadge: "iOS 15–17",
    category: "calculator",
    themeColor: "#F2F2F7",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-ios-retro",
    label: "آيفون الكلاسيكي",
    osBadge: "iOS Classic",
    category: "calculator",
    themeColor: "#2C2C2E",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-android-pixel",
    label: "أندرويد Pixel (Material You)",
    osBadge: "Android 14+",
    category: "calculator",
    themeColor: "#1B6EF3",
    defaultName: "الآلة الحاسبة",
  },
  {
    id: "calc-android-classic",
    label: "أندرويد AOSP القياسي",
    osBadge: "Android 9–13",
    category: "calculator",
    themeColor: "#009688",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-samsung-oneui",
    label: "سامسونج One UI",
    osBadge: "Galaxy One UI",
    category: "calculator",
    themeColor: "#121212",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-xiaomi-hyper",
    label: "شاومي HyperOS / MIUI",
    osBadge: "HyperOS",
    category: "calculator",
    themeColor: "#FF6900",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-huawei-emui",
    label: "هواوي EMUI / Harmony",
    osBadge: "HarmonyOS",
    category: "calculator",
    themeColor: "#0A59F7",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-windows11",
    label: "ويندوز 11 Fluent",
    osBadge: "Windows 11",
    category: "calculator",
    themeColor: "#0067C0",
    defaultName: "Calculator",
  },
  {
    id: "calc-macos",
    label: "ماك macOS Sequoia",
    osBadge: "macOS",
    category: "calculator",
    themeColor: "#2D2D30",
    defaultName: "الحاسبة",
  },
  {
    id: "calc-retro-sci",
    label: "آلة علمية كلاسيكية",
    osBadge: "Scientific",
    category: "calculator",
    themeColor: "#1E293B",
    defaultName: "الحاسبة العلمية",
  },
  {
    id: "calc-minimal-dark",
    label: "حاسبة داكنة مبسطة",
    osBadge: "Minimal",
    category: "calculator",
    themeColor: "#0F172A",
    defaultName: "الحاسبة",
  },
  // Notes, Weather & PDF Disguise Icons
  {
    id: "notes-ios",
    label: "ملاحظات (صفراء)",
    osBadge: "iOS / Android",
    category: "notes",
    themeColor: "#F59E0B",
    defaultName: "الملاحظات",
  },
  {
    id: "notes-keep",
    label: "مفكرة سريعة",
    osBadge: "Notes",
    category: "notes",
    themeColor: "#D97706",
    defaultName: "المفكرة",
  },
  {
    id: "weather-ios",
    label: "الطقس الحي",
    osBadge: "Weather",
    category: "converter",
    themeColor: "#0EA5E9",
    defaultName: "الطقس",
  },
  {
    id: "pdf-acrobat",
    label: "قارئ ومستندات PDF",
    osBadge: "PDF Reader",
    category: "pdf",
    themeColor: "#E11D48",
    defaultName: "عارض PDF",
  },
];

export function getDefaultIconIdForDisguise(disguise: DisguiseMode): string {
  switch (disguise) {
    case "notes":
      return "notes-ios";
    case "converter":
      return "weather-ios";
    case "pdf":
      return "pdf-acrobat";
    case "calculator":
    default:
      return "calc-ios-dark";
  }
}

export function getIconOptionById(
  iconId?: string,
  disguiseFallback: DisguiseMode = "calculator"
): AppIconOption {
  if (iconId) {
    const found = APP_ICON_OPTIONS.find((item) => item.id === iconId);
    if (found) return found;
  }
  const fallbackId = getDefaultIconIdForDisguise(disguiseFallback);
  return (
    APP_ICON_OPTIONS.find((item) => item.id === fallbackId) ?? APP_ICON_OPTIONS[0]
  );
}

export function getAppIconSvgString(
  iconId?: string,
  disguiseFallback: DisguiseMode = "calculator"
): string {
  const id = iconId || getDefaultIconIdForDisguise(disguiseFallback);

  switch (id) {
    case "calc-ios-dark":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#1C1C1E"/>
  <rect x="64" y="64" width="384" height="104" rx="28" fill="#2C2C2E"/>
  <text x="418" y="136" font-family="system-ui,sans-serif" font-size="60" font-weight="300" fill="#F2F2F7" text-anchor="end">0</text>
  <circle cx="116" cy="240" r="38" fill="#636366"/>
  <circle cx="208" cy="240" r="38" fill="#636366"/>
  <circle cx="300" cy="240" r="38" fill="#636366"/>
  <circle cx="396" cy="240" r="38" fill="#FF9F0A"/>
  <circle cx="116" cy="330" r="38" fill="#3A3A3C"/>
  <circle cx="208" cy="330" r="38" fill="#3A3A3C"/>
  <circle cx="300" cy="330" r="38" fill="#3A3A3C"/>
  <circle cx="396" cy="330" r="38" fill="#FF9F0A"/>
  <rect x="78" y="382" width="168" height="76" rx="38" fill="#3A3A3C"/>
  <circle cx="300" cy="420" r="38" fill="#3A3A3C"/>
  <circle cx="396" cy="420" r="38" fill="#FF9F0A"/>
  <text x="396" y="438" font-family="system-ui,sans-serif" font-size="48" font-weight="600" fill="#FFF" text-anchor="middle">=</text>
</svg>`;

    case "calc-ios-light":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#F2F2F7"/>
  <rect x="60" y="60" width="392" height="106" rx="28" fill="#FFFFFF" stroke="#E5E5EA" stroke-width="4"/>
  <text x="424" y="132" font-family="system-ui,sans-serif" font-size="58" font-weight="400" fill="#1C1C1E" text-anchor="end">128</text>
  <circle cx="116" cy="240" r="38" fill="#D1D1D6"/>
  <circle cx="208" cy="240" r="38" fill="#D1D1D6"/>
  <circle cx="300" cy="240" r="38" fill="#D1D1D6"/>
  <circle cx="396" cy="240" r="38" fill="#FF9500"/>
  <circle cx="116" cy="330" r="38" fill="#FFFFFF"/>
  <circle cx="208" cy="330" r="38" fill="#FFFFFF"/>
  <circle cx="300" cy="330" r="38" fill="#FFFFFF"/>
  <circle cx="396" cy="330" r="38" fill="#FF9500"/>
  <rect x="78" y="382" width="168" height="76" rx="38" fill="#FFFFFF"/>
  <circle cx="300" cy="420" r="38" fill="#FFFFFF"/>
  <circle cx="396" cy="420" r="38" fill="#FF9500"/>
  <text x="396" y="438" font-family="system-ui,sans-serif" font-size="48" font-weight="600" fill="#FFF" text-anchor="middle">=</text>
</svg>`;

    case "calc-ios-retro":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#2C2C2E"/>
  <rect x="52" y="52" width="194" height="194" rx="36" fill="#48484A"/>
  <rect x="266" y="52" width="194" height="194" rx="36" fill="#48484A"/>
  <rect x="52" y="266" width="194" height="194" rx="36" fill="#48484A"/>
  <rect x="266" y="266" width="194" height="194" rx="36" fill="#FF9F0A"/>
  <path d="M108 149h82M149 108v82" stroke="#FFF" stroke-width="22" stroke-linecap="round"/>
  <path d="M322 149h82" stroke="#FFF" stroke-width="22" stroke-linecap="round"/>
  <path d="M115 329l68 68M183 329l-68 68" stroke="#FFF" stroke-width="22" stroke-linecap="round"/>
  <path d="M322 342h82M322 384h82" stroke="#FFF" stroke-width="22" stroke-linecap="round"/>
</svg>`;

    case "calc-android-pixel":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="128" fill="#D3E3FD"/>
  <circle cx="152" cy="152" r="78" fill="#0B57D0"/>
  <circle cx="360" cy="152" r="78" fill="#A8C7FA"/>
  <circle cx="152" cy="360" r="78" fill="#A8C7FA"/>
  <rect x="282" y="282" width="156" height="156" rx="48" fill="#041E49"/>
  <path d="M114 152h76M152 114v76" stroke="#FFF" stroke-width="20" stroke-linecap="round"/>
  <path d="M322 152h76" stroke="#041E49" stroke-width="20" stroke-linecap="round"/>
  <path d="M122 330l60 60M182 330l-60 60" stroke="#041E49" stroke-width="20" stroke-linecap="round"/>
  <path d="M324 342h72M324 378h72" stroke="#D3E3FD" stroke-width="20" stroke-linecap="round"/>
</svg>`;

    case "calc-android-classic":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#009688"/>
  <rect x="52" y="52" width="408" height="408" rx="76" fill="#00796B"/>
  <rect x="256" y="256" width="204" height="204" rx="48" fill="#26A69A"/>
  <path d="M122 156h68M156 122v68" stroke="#FFF" stroke-width="20" stroke-linecap="round"/>
  <path d="M322 156h68" stroke="#FFF" stroke-width="20" stroke-linecap="round"/>
  <path d="M128 328l56 56M184 328l-56 56" stroke="#FFF" stroke-width="20" stroke-linecap="round"/>
  <path d="M324 340h68M324 374h68" stroke="#FFF" stroke-width="20" stroke-linecap="round"/>
</svg>`;

    case "calc-samsung-oneui":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="164" fill="#17171B"/>
  <path d="M116 154h80M156 114v80" stroke="#E5E7EB" stroke-width="22" stroke-linecap="round"/>
  <path d="M316 154h80" stroke="#E5E7EB" stroke-width="22" stroke-linecap="round"/>
  <path d="M122 324l68 68M190 324l-68 68" stroke="#E5E7EB" stroke-width="22" stroke-linecap="round"/>
  <circle cx="356" cy="356" r="88" fill="#22C55E"/>
  <path d="M314 338h84M314 374h84" stroke="#FFF" stroke-width="20" stroke-linecap="round"/>
</svg>`;

    case "calc-xiaomi-hyper":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="124" fill="#FFF7ED"/>
  <rect x="64" y="64" width="176" height="176" rx="44" fill="#E2E8F0"/>
  <rect x="272" y="64" width="176" height="176" rx="44" fill="#E2E8F0"/>
  <rect x="64" y="272" width="176" height="176" rx="44" fill="#E2E8F0"/>
  <rect x="272" y="272" width="176" height="176" rx="44" fill="#FF6900"/>
  <path d="M118 152h68M152 118v68" stroke="#334155" stroke-width="20" stroke-linecap="round"/>
  <path d="M326 152h68" stroke="#334155" stroke-width="20" stroke-linecap="round"/>
  <path d="M124 332l56 56M180 332l-56 56" stroke="#334155" stroke-width="20" stroke-linecap="round"/>
  <path d="M326 344h68M326 378h68" stroke="#FFF" stroke-width="20" stroke-linecap="round"/>
</svg>`;

    case "calc-huawei-emui":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="120" fill="#F1F5F9"/>
  <rect x="68" y="68" width="376" height="96" rx="28" fill="#0A59F7"/>
  <rect x="68" y="196" width="112" height="112" rx="30" fill="#FFFFFF"/>
  <rect x="200" y="196" width="112" height="112" rx="30" fill="#FFFFFF"/>
  <rect x="332" y="196" width="112" height="112" rx="30" fill="#DBEAFE"/>
  <rect x="68" y="328" width="112" height="112" rx="30" fill="#FFFFFF"/>
  <rect x="200" y="328" width="112" height="112" rx="30" fill="#FFFFFF"/>
  <rect x="332" y="328" width="112" height="112" rx="30" fill="#0A59F7"/>
  <path d="M360 368h56M360 398h56" stroke="#FFF" stroke-width="16" stroke-linecap="round"/>
</svg>`;

    case "calc-windows11":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="88" fill="#1F2937"/>
  <rect x="84" y="64" width="344" height="384" rx="36" fill="#F8FAFC"/>
  <rect x="116" y="96" width="280" height="84" rx="18" fill="#0067C0"/>
  <rect x="116" y="208" width="78" height="62" rx="12" fill="#E2E8F0"/>
  <rect x="217" y="208" width="78" height="62" rx="12" fill="#E2E8F0"/>
  <rect x="318" y="208" width="78" height="62" rx="12" fill="#CBD5E1"/>
  <rect x="116" y="286" width="78" height="62" rx="12" fill="#E2E8F0"/>
  <rect x="217" y="286" width="78" height="62" rx="12" fill="#E2E8F0"/>
  <rect x="318" y="286" width="78" height="136" rx="12" fill="#0067C0"/>
  <rect x="116" y="362" width="179" height="60" rx="12" fill="#E2E8F0"/>
</svg>`;

    case "calc-macos":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="116" fill="#3A3A3D"/>
  <rect x="76" y="60" width="360" height="392" rx="48" fill="#202124"/>
  <rect x="104" y="88" width="304" height="92" rx="22" fill="#111214"/>
  <text x="382" y="150" font-family="ui-monospace,monospace" font-size="52" fill="#E5E7EB" text-anchor="end">420</text>
  <rect x="104" y="204" width="66" height="62" rx="16" fill="#4B4D52"/>
  <rect x="184" y="204" width="66" height="62" rx="16" fill="#4B4D52"/>
  <rect x="264" y="204" width="66" height="62" rx="16" fill="#4B4D52"/>
  <rect x="344" y="204" width="64" height="62" rx="16" fill="#FF9F0A"/>
  <rect x="104" y="282" width="66" height="62" rx="16" fill="#63666B"/>
  <rect x="184" y="282" width="66" height="62" rx="16" fill="#63666B"/>
  <rect x="264" y="282" width="66" height="62" rx="16" fill="#63666B"/>
  <rect x="344" y="282" width="64" height="140" rx="16" fill="#FF9F0A"/>
  <rect x="104" y="360" width="146" height="62" rx="16" fill="#63666B"/>
  <rect x="264" y="360" width="66" height="62" rx="16" fill="#63666B"/>
</svg>`;

    case "calc-retro-sci":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#0F172A"/>
  <rect x="76" y="48" width="360" height="416" rx="34" fill="#334155"/>
  <rect x="104" y="76" width="304" height="96" rx="14" fill="#A7F3D0"/>
  <text x="384" y="138" font-family="ui-monospace,monospace" font-size="46" font-weight="700" fill="#064E3B" text-anchor="end">sin(45)</text>
  <rect x="104" y="198" width="64" height="44" rx="10" fill="#1E293B"/>
  <rect x="184" y="198" width="64" height="44" rx="10" fill="#1E293B"/>
  <rect x="264" y="198" width="64" height="44" rx="10" fill="#1E293B"/>
  <rect x="344" y="198" width="64" height="44" rx="10" fill="#0EA5E9"/>
  <rect x="104" y="264" width="64" height="52" rx="10" fill="#E2E8F0"/>
  <rect x="184" y="264" width="64" height="52" rx="10" fill="#E2E8F0"/>
  <rect x="264" y="264" width="64" height="52" rx="10" fill="#E2E8F0"/>
  <rect x="344" y="264" width="64" height="52" rx="10" fill="#F59E0B"/>
  <rect x="104" y="336" width="144" height="52" rx="10" fill="#E2E8F0"/>
  <rect x="264" y="336" width="64" height="52" rx="10" fill="#E2E8F0"/>
  <rect x="344" y="336" width="64" height="52" rx="10" fill="#10B981"/>
</svg>`;

    case "calc-minimal-dark":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="120" fill="#090D16"/>
  <rect x="64" y="64" width="384" height="384" rx="84" fill="#131B2E" stroke="#1E293B" stroke-width="6"/>
  <path d="M128 164h72M164 128v72" stroke="#94A3B8" stroke-width="20" stroke-linecap="round"/>
  <path d="M312 164h72" stroke="#94A3B8" stroke-width="20" stroke-linecap="round"/>
  <path d="M134 318l60 60M194 318l-60 60" stroke="#94A3B8" stroke-width="20" stroke-linecap="round"/>
  <circle cx="348" cy="348" r="56" fill="#0284C7"/>
  <path d="M320 334h56M320 362h56" stroke="#FFF" stroke-width="18" stroke-linecap="round"/>
</svg>`;

    case "notes-ios":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#FFFFFF"/>
  <path d="M0 112C0 50.144 50.144 0 112 0h288c61.856 0 112 50.144 112 112v44H0v-44z" fill="#F59E0B"/>
  <line x1="56" y1="224" x2="456" y2="224" stroke="#E2E8F0" stroke-width="12" stroke-linecap="round"/>
  <line x1="56" y1="296" x2="456" y2="296" stroke="#E2E8F0" stroke-width="12" stroke-linecap="round"/>
  <line x1="56" y1="368" x2="360" y2="368" stroke="#E2E8F0" stroke-width="12" stroke-linecap="round"/>
  <line x1="56" y1="440" x2="290" y2="440" stroke="#E2E8F0" stroke-width="12" stroke-linecap="round"/>
</svg>`;

    case "notes-keep":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#FBBF24"/>
  <rect x="88" y="72" width="336" height="368" rx="44" fill="#FFFBEB"/>
  <rect x="132" y="138" width="248" height="26" rx="13" fill="#D97706"/>
  <rect x="132" y="206" width="210" height="22" rx="11" fill="#F59E0B"/>
  <rect x="132" y="268" width="180" height="22" rx="11" fill="#FCD34D"/>
  <rect x="132" y="330" width="140" height="22" rx="11" fill="#FDE68A"/>
</svg>`;

    case "weather-ios":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0284C7"/><stop offset="100%" stop-color="#38BDF8"/></linearGradient></defs>
  <rect width="512" height="512" rx="112" fill="url(#wg)"/>
  <circle cx="196" cy="186" r="74" fill="#FACC15"/>
  <path d="M168 358h196c40 0 72-31 72-70 0-37-28-67-64-70-12-46-54-80-104-80-59 0-107 48-107 107 0 4 0 8 1 12-34 7-60 36-60 72 0 18 7 35 19 47 13 13 28-18 47-18z" fill="#FFFFFF" opacity="0.96"/>
</svg>`;

    case "pdf-acrobat":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#E11D48"/>
  <rect x="108" y="72" width="296" height="368" rx="34" fill="#FFFFFF"/>
  <rect x="148" y="132" width="216" height="44" rx="12" fill="#FFE4E6"/>
  <text x="256" y="165" font-family="system-ui,sans-serif" font-size="30" font-weight="800" fill="#E11D48" text-anchor="middle">PDF</text>
  <line x1="148" y1="228" x2="364" y2="228" stroke="#CBD5E1" stroke-width="18" stroke-linecap="round"/>
  <line x1="148" y1="286" x2="364" y2="286" stroke="#CBD5E1" stroke-width="18" stroke-linecap="round"/>
  <line x1="148" y1="344" x2="296" y2="344" stroke="#CBD5E1" stroke-width="18" stroke-linecap="round"/>
</svg>`;

    default:
      return getAppIconSvgString("calc-ios-dark", disguiseFallback);
  }
}

export function getAppIconSvgDataUrl(
  iconId?: string,
  disguiseFallback: DisguiseMode = "calculator"
): string {
  const svg = getAppIconSvgString(iconId, disguiseFallback);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
