import { AISTUDIO_GALLERY_IMAGES } from "./aistudioAssets";

export type AppGalleryCategory =
  | "فتيات"
  | "اولاد"
  | "رجال"
  | "أشخاص"
  | "شخصيات أنمي"
  | "فتيات القوة"
  | "رومنسي"
  | "ورود"
  | "مهيب"
  | "مراقد الأئمة"
  | "مكة المكرمة"
  | "كرة قدم"
  | "حيوانات"
  | "طبيعة"
  | "فضاء"
  | "هندسة"
  | "تجريدي"
  | "ليلي";

export const APP_GALLERY_CATEGORIES: Array<"الكل" | AppGalleryCategory> = [
  "الكل",
  "مراقد الأئمة",
  "مكة المكرمة",
  "رومنسي",
  "ورود",
  "مهيب",
  "شخصيات أنمي",
  "فتيات القوة",
  "فتيات",
  "اولاد",
  "رجال",
  "كرة قدم",
  "حيوانات",
  "أشخاص",
  "طبيعة",
  "فضاء",
  "هندسة",
  "تجريدي",
  "ليلي",
];

export interface AppGalleryImage {
  id: string;
  title: string;
  category: AppGalleryCategory;
  url: string;
}

function makeSvgDataUrl(svgBody: string): string {
  const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">${svgBody}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(full)}`;
}

// Parametric SVG Scene Builders for Girls, Men, People, Anime, Romantic, Majestic & Sacred Shrines
function girlPortraitSvg(p: {
  bg1: string;
  bg2: string;
  skin: string;
  hair: string;
  hijab?: string;
  outfit: string;
  accent: string;
  crown?: boolean;
  flowers?: boolean;
}): string {
  return makeSvgDataUrl(`
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#bg)"/>
    <circle cx="400" cy="270" r="220" fill="${p.accent}" opacity="0.16"/>
    <circle cx="150" cy="140" r="90" fill="#ffffff" opacity="0.06"/>
    <circle cx="650" cy="460" r="120" fill="${p.accent}" opacity="0.12"/>
    <!-- Shoulders & Dress -->
    <path d="M210 600 C225 460 310 420 400 420 C490 420 575 460 590 600 Z" fill="${p.outfit}"/>
    <path d="M350 420 L400 480 L450 420" fill="none" stroke="${p.accent}" stroke-width="4" opacity="0.7"/>
    <!-- Neck -->
    <rect x="372" y="345" width="56" height="88" rx="24" fill="${p.skin}"/>
    ${
      p.hijab
        ? `
          <ellipse cx="400" cy="255" rx="135" ry="150" fill="${p.hijab}"/>
          <path d="M265 280 Q245 450 300 545 L500 545 Q555 450 535 280 Z" fill="${p.hijab}" opacity="0.96"/>
          <ellipse cx="400" cy="260" rx="88" ry="104" fill="${p.skin}"/>
          <path d="M312 225 Q400 175 488 225 Q450 185 400 185 Q350 185 312 225 Z" fill="${p.hijab}"/>
        `
        : `
          <ellipse cx="400" cy="245" rx="132" ry="142" fill="${p.hair}"/>
          <path d="M270 250 Q255 410 295 495 L505 495 Q545 410 530 250 Z" fill="${p.hair}"/>
          <ellipse cx="400" cy="262" rx="88" ry="104" fill="${p.skin}"/>
          <path d="M310 225 Q355 155 410 190 Q460 160 490 230 Q450 172 395 176 Q340 178 310 225 Z" fill="${p.hair}"/>
        `
    }
    <!-- Expressive Eyes, Lashes & Smile -->
    <ellipse cx="362" cy="260" rx="14" ry="10" fill="#1e293b"/>
    <ellipse cx="438" cy="260" rx="14" ry="10" fill="#1e293b"/>
    <circle cx="366" cy="257" r="4" fill="#ffffff"/>
    <circle cx="442" cy="257" r="4" fill="#ffffff"/>
    <path d="M346 244 Q362 236 378 244" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    <path d="M422 244 Q438 236 454 244" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="344" cy="285" rx="15" ry="7" fill="#fb7185" opacity="0.32"/>
    <ellipse cx="456" cy="285" rx="15" ry="7" fill="#fb7185" opacity="0.32"/>
    <path d="M380 315 Q400 330 420 315" fill="none" stroke="#be123c" stroke-width="4" stroke-linecap="round"/>
    ${
      p.crown
        ? `<path d="M342 152 L365 112 L400 142 L435 112 L458 152 Z" fill="#fbbf24" stroke="#fef3c7" stroke-width="2"/>`
        : ""
    }
    ${
      p.flowers
        ? `<g>
            <circle cx="322" cy="182" r="14" fill="${p.accent}"/>
            <circle cx="322" cy="182" r="5" fill="#fef08a"/>
            <circle cx="478" cy="182" r="12" fill="#fb7185"/>
            <circle cx="478" cy="182" r="4.5" fill="#fef08a"/>
          </g>`
        : ""
    }
  `);
}

function manPortraitSvg(p: {
  bg1: string;
  bg2: string;
  skin: string;
  hair: string;
  suit: string;
  accent: string;
  beard?: boolean;
  keffiyeh?: boolean;
  glasses?: boolean;
}): string {
  return makeSvgDataUrl(`
    <defs>
      <linearGradient id="bgm" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#bgm)"/>
    <circle cx="400" cy="260" r="230" fill="${p.accent}" opacity="0.14"/>
    <path d="M185 600 C205 445 300 415 400 415 C500 415 595 445 615 600 Z" fill="${p.suit}"/>
    <polygon points="365,415 400,520 435,415" fill="${p.accent}" opacity="0.75"/>
    <rect x="368" y="340" width="64" height="86" rx="22" fill="${p.skin}"/>
    ${
      p.keffiyeh
        ? `
          <path d="M268 235 Q250 450 285 550 L515 550 Q550 450 532 235 Q490 120 400 120 Q310 120 268 235 Z" fill="#f8fafc"/>
          <ellipse cx="400" cy="150" rx="108" ry="18" fill="#0f172a" stroke="#d4af37" stroke-width="3"/>
        `
        : `
          <path d="M302 225 C302 140 498 140 498 225 L498 265 L302 265 Z" fill="${p.hair}"/>
        `
    }
    <ellipse cx="400" cy="255" rx="92" ry="106" fill="${p.skin}"/>
    ${
      !p.keffiyeh
        ? `<path d="M308 215 Q365 150 492 200 Q460 150 400 150 Q335 150 308 215 Z" fill="${p.hair}"/>`
        : ""
    }
    <!-- Brows & Eyes -->
    <path d="M340 232 L380 236" stroke="${p.hair}" stroke-width="6" stroke-linecap="round"/>
    <path d="M420 236 L460 232" stroke="${p.hair}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="362" cy="254" r="9" fill="#0f172a"/>
    <circle cx="438" cy="254" r="9" fill="#0f172a"/>
    <circle cx="365" cy="251" r="3" fill="#ffffff"/>
    <circle cx="441" cy="251" r="3" fill="#ffffff"/>
    ${
      p.glasses
        ? `
          <rect x="334" y="238" width="54" height="32" rx="8" fill="none" stroke="${p.accent}" stroke-width="4"/>
          <rect x="412" y="238" width="54" height="32" rx="8" fill="none" stroke="${p.accent}" stroke-width="4"/>
          <line x1="388" y1="252" x2="412" y2="252" stroke="${p.accent}" stroke-width="4"/>
        `
        : ""
    }
    ${
      p.beard
        ? `<path d="M312 275 Q318 365 400 370 Q482 365 488 275 Q465 318 400 318 Q335 318 312 275 Z" fill="${p.hair}" opacity="0.92"/>`
        : ""
    }
    <path d="M376 312 Q400 325 424 312" fill="none" stroke="#9f1239" stroke-width="4" stroke-linecap="round"/>
  `);
}

function animeCharacterSvg(p: {
  bg1: string;
  bg2: string;
  hair: string;
  eye: string;
  skin: string;
  outfit: string;
  glow: string;
  aura?: "sakura" | "cyber" | "flame" | "moon";
}): string {
  return makeSvgDataUrl(`
    <defs>
      <linearGradient id="bga" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#bga)"/>
    <circle cx="400" cy="280" r="240" fill="${p.glow}" opacity="0.18"/>
    ${
      p.aura === "sakura"
        ? `<g fill="#fbcfe8" opacity="0.8">
            <ellipse cx="140" cy="140" rx="14" ry="7" transform="rotate(30 140 140)"/>
            <ellipse cx="640" cy="180" rx="12" ry="6" transform="rotate(-25 640 180)"/>
            <ellipse cx="210" cy="430" rx="15" ry="7" transform="rotate(45 210 430)"/>
            <ellipse cx="670" cy="420" rx="13" ry="6" transform="rotate(-35 670 420)"/>
          </g>`
        : p.aura === "cyber"
        ? `<g stroke="${p.glow}" stroke-width="2" opacity="0.45" fill="none">
            <polygon points="400,60 640,300 400,540 160,300"/>
            <circle cx="400" cy="300" r="190"/>
          </g>`
        : p.aura === "flame"
        ? `<path d="M220 560 Q280 280 400 110 Q520 280 580 560 Z" fill="${p.glow}" opacity="0.22"/>`
        : `<circle cx="580" cy="135" r="56" fill="#fef08a" opacity="0.7"/>`
    }
    <!-- Spiky Anime Back Hair -->
    <path d="M250 380 L215 245 L260 220 L238 145 L320 155 L400 95 L480 155 L562 145 L540 220 L585 245 L550 380 Z" fill="${p.hair}"/>
    <!-- Cloak/Outfit -->
    <path d="M205 600 L285 415 L400 445 L515 415 L595 600 Z" fill="${p.outfit}"/>
    <path d="M295 415 L400 480 L505 415" fill="none" stroke="${p.glow}" stroke-width="5"/>
    <rect x="376" y="348" width="48" height="78" rx="18" fill="${p.skin}"/>
    <!-- Chin-pointed Anime Face -->
    <path d="M312 225 C312 165 488 165 488 225 L480 302 Q400 380 320 302 Z" fill="${p.skin}"/>
    <!-- Large Luminous Anime Eyes -->
    <ellipse cx="358" cy="264" rx="22" ry="20" fill="#ffffff"/>
    <ellipse cx="442" cy="264" rx="22" ry="20" fill="#ffffff"/>
    <ellipse cx="360" cy="266" rx="15" ry="17" fill="${p.eye}"/>
    <ellipse cx="440" cy="266" rx="15" ry="17" fill="${p.eye}"/>
    <circle cx="360" cy="268" r="7" fill="#090d16"/>
    <circle cx="440" cy="268" r="7" fill="#090d16"/>
    <circle cx="353" cy="256" r="6" fill="#ffffff"/>
    <circle cx="433" cy="256" r="6" fill="#ffffff"/>
    <circle cx="367" cy="276" r="3" fill="#ffffff"/>
    <circle cx="447" cy="276" r="3" fill="#ffffff"/>
    <!-- Anime Bangs -->
    <path d="M300 232 L345 162 L372 238 L405 152 L434 242 L470 164 L502 232 Q445 148 400 148 Q355 148 300 232 Z" fill="${p.hair}"/>
    <path d="M388 324 Q400 332 414 322" fill="none" stroke="#9f1239" stroke-width="3.5" stroke-linecap="round"/>
  `);
}

function romanticSceneSvg(p: {
  sky1: string;
  sky2: string;
  sky3: string;
  heart: string;
  glow: string;
  mode: "moonlake" | "sunsetduo" | "roses" | "lanterns";
}): string {
  return makeSvgDataUrl(`
    <defs>
      <linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.sky1}"/>
        <stop offset="55%" stop-color="${p.sky2}"/>
        <stop offset="100%" stop-color="${p.sky3}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#rsky)"/>
    <circle cx="400" cy="230" r="140" fill="${p.glow}" opacity="0.28"/>
    <circle cx="400" cy="230" r="72" fill="#fff1f2" opacity="0.72"/>
    ${
      p.mode === "moonlake"
        ? `
          <rect x="0" y="380" width="800" height="220" fill="${p.sky1}" opacity="0.65"/>
          <ellipse cx="400" cy="450" rx="180" ry="18" fill="${p.glow}" opacity="0.35"/>
          <path d="M0 390 Q240 340 420 385 T800 375 L800 410 L0 410 Z" fill="#0f172a" opacity="0.7"/>
        `
        : p.mode === "lanterns"
        ? `
          <g fill="#fbbf24" opacity="0.85">
            <rect x="140" y="130" width="28" height="38" rx="8"/>
            <rect x="270" y="90" width="22" height="30" rx="6"/>
            <rect x="520" y="110" width="26" height="34" rx="7"/>
            <rect x="650" y="160" width="24" height="32" rx="6"/>
            <rect x="440" y="210" width="18" height="24" rx="5"/>
          </g>
        `
        : ""
    }
    <!-- Floating Heart & Couple/Floral Motif -->
    <path d="M400 325 C355 260 270 295 292 365 C310 418 400 468 400 468 C400 468 490 418 508 365 C530 295 445 260 400 325 Z" fill="${p.heart}" opacity="0.82"/>
    <circle cx="190" cy="140" r="4" fill="#fff"/>
    <circle cx="610" cy="120" r="3" fill="#fff"/>
    <circle cx="520" cy="190" r="2.5" fill="#fff"/>
  `);
}

function majesticSceneSvg(p: {
  g1: string;
  g2: string;
  g3: string;
  gold: string;
  style: "citadel" | "throne_arch" | "peaks" | "aurora_crown";
}): string {
  return makeSvgDataUrl(`
    <defs>
      <linearGradient id="mbg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.g1}"/>
        <stop offset="55%" stop-color="${p.g2}"/>
        <stop offset="100%" stop-color="${p.g3}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#mbg)"/>
    <circle cx="400" cy="210" r="190" fill="${p.gold}" opacity="0.16"/>
    ${
      p.style === "throne_arch"
        ? `
          <g fill="none" stroke="${p.gold}" stroke-width="3" opacity="0.72">
            <path d="M160 600 L160 240 Q160 80 400 80 Q640 80 640 240 L640 600"/>
            <path d="M220 600 L220 260 Q220 130 400 130 Q580 130 580 260 L580 600"/>
            <polygon points="400,150 432,220 510,220 448,266 472,340 400,295 328,340 352,266 290,220 368,220"/>
          </g>
        `
        : p.style === "citadel"
        ? `
          <path d="M0 440 L120 340 L210 380 L300 220 L400 130 L500 220 L590 380 L680 340 L800 440 L800 600 L0 600 Z" fill="#090d16" opacity="0.88"/>
          <path d="M320 600 L320 350 Q400 260 480 350 L480 600 Z" fill="${p.gold}" opacity="0.28"/>
        `
        : p.style === "peaks"
        ? `
          <polygon points="0,520 210,190 430,520" fill="${p.gold}" opacity="0.22"/>
          <polygon points="310,540 530,140 770,540" fill="${p.gold}" opacity="0.3"/>
          <path d="M0 460 L200 320 L410 430 L620 280 L800 400 L800 600 L0 600 Z" fill="#050811" opacity="0.9"/>
        `
        : `
          <path d="M0 240 C220 90 560 350 800 160 L800 260 C560 430 220 190 0 320 Z" fill="${p.gold}" opacity="0.25"/>
          <circle cx="400" cy="220" r="64" fill="none" stroke="${p.gold}" stroke-width="4" opacity="0.7"/>
        `
    }
    <circle cx="140" cy="95" r="2.5" fill="#fff"/>
    <circle cx="670" cy="115" r="2.5" fill="#fff"/>
    <circle cx="400" cy="70" r="3" fill="${p.gold}"/>
  `);
}

function shrineSceneSvg(p: {
  sky1: string;
  sky2: string;
  sky3: string;
  domeColor: string;
  domeHighlight: string;
  iwanAccent: string;
  twinMinarets?: boolean;
  crescentGlow?: boolean;
}): string {
  return makeSvgDataUrl(`
    <defs>
      <linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.sky1}"/>
        <stop offset="60%" stop-color="${p.sky2}"/>
        <stop offset="100%" stop-color="${p.sky3}"/>
      </linearGradient>
      <linearGradient id="domeG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.domeHighlight}"/>
        <stop offset="50%" stop-color="${p.domeColor}"/>
        <stop offset="100%" stop-color="#92400e"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#ssky)"/>
    <!-- Spiritual Radiance Behind Dome -->
    <circle cx="400" cy="255" r="195" fill="${p.domeHighlight}" opacity="0.16"/>
    <circle cx="400" cy="255" r="130" fill="${p.domeHighlight}" opacity="0.12"/>
    <!-- Stars / Night Lights -->
    <circle cx="130" cy="90" r="2" fill="#fef3c7"/>
    <circle cx="240" cy="60" r="1.8" fill="#ffffff"/>
    <circle cx="560" cy="75" r="2" fill="#fef3c7"/>
    <circle cx="680" cy="110" r="1.8" fill="#ffffff"/>
    <!-- Twin Golden/Turquoise Minarets -->
    ${
      p.twinMinarets !== false
        ? `
          <rect x="200" y="165" width="38" height="260" fill="${p.iwanAccent}"/>
          <rect x="194" y="195" width="50" height="16" rx="4" fill="url(#domeG)"/>
          <path d="M200 165 Q219 115 238 165 Z" fill="url(#domeG)"/>
          <line x1="219" y1="100" x2="219" y2="132" stroke="${p.domeHighlight}" stroke-width="3"/>

          <rect x="562" y="165" width="38" height="260" fill="${p.iwanAccent}"/>
          <rect x="556" y="195" width="50" height="16" rx="4" fill="url(#domeG)"/>
          <path d="M562 165 Q581 115 600 165 Z" fill="url(#domeG)"/>
          <line x1="581" y1="100" x2="581" y2="132" stroke="${p.domeHighlight}" stroke-width="3"/>
        `
        : ""
    }
    <!-- Sacred Golden Dome -->
    <path d="M295 315 C295 170 360 140 400 112 C440 140 505 170 505 315 Z" fill="url(#domeG)"/>
    <rect x="295" y="310" width="210" height="28" fill="${p.iwanAccent}" stroke="${p.domeHighlight}" stroke-width="2"/>
    <line x1="400" y1="74" x2="400" y2="115" stroke="${p.domeHighlight}" stroke-width="4"/>
    ${
      p.crescentGlow !== false
        ? `<circle cx="400" cy="72" r="9" fill="${p.domeHighlight}"/>`
        : ""
    }
    <!-- Shrine Courtyard Facade & Golden Iwan Arch -->
    <rect x="130" y="338" width="540" height="262" fill="#0f172a" opacity="0.92"/>
    <rect x="145" y="352" width="510" height="248" fill="${p.iwanAccent}" opacity="0.5"/>
    <path d="M335 600 L335 435 Q335 362 400 362 Q465 362 465 435 L465 600 Z" fill="url(#domeG)" opacity="0.88"/>
    <path d="M356 600 L356 452 Q356 392 400 392 Q444 392 444 452 L444 600 Z" fill="#fef3c7" opacity="0.32"/>
    <!-- Side Arches -->
    <path d="M180 600 L180 465 Q180 420 225 420 Q270 420 270 465 L270 600 Z" fill="#020617" opacity="0.72"/>
    <path d="M530 600 L530 465 Q530 420 575 420 Q620 420 620 465 L620 600 Z" fill="#020617" opacity="0.72"/>
    <!-- Courtyard Floor Reflection -->
    <rect x="0" y="545" width="800" height="55" fill="#020617" opacity="0.82"/>
    <ellipse cx="400" cy="570" rx="140" ry="12" fill="${p.domeHighlight}" opacity="0.35"/>
  `);
}

function peopleSceneSvg(bg1: string, bg2: string, accent: string, count: 1 | 2 | 3): string {
  return makeSvgDataUrl(`
    <defs>
      <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#pbg)"/>
    <circle cx="400" cy="240" r="190" fill="${accent}" opacity="0.18"/>
    ${
      count >= 2
        ? `<circle cx="265" cy="250" r="56" fill="#e2e8f0" opacity="0.85"/>
           <path d="M165 560 C180 390 350 390 365 560 Z" fill="#cbd5e1" opacity="0.78"/>`
        : ""
    }
    ${
      count === 3
        ? `<circle cx="535" cy="250" r="56" fill="#e2e8f0" opacity="0.85"/>
           <path d="M435 560 C450 390 620 390 635 560 Z" fill="#cbd5e1" opacity="0.78"/>`
        : ""
    }
    <circle cx="400" cy="215" r="68" fill="#ffffff" opacity="0.92"/>
    <path d="M275 585 C295 365 505 365 525 585 Z" fill="${accent}" opacity="0.9"/>
  `);
}

export const APP_GALLERY_IMAGES: AppGalleryImage[] = [
  ...AISTUDIO_GALLERY_IMAGES,
  {
    id: "rose-gal-01",
    title: "باقة الجوري القرمزية الفاخرة",
    category: "ورود",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="rg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2a0815"/>
          <stop offset="100%" stop-color="#7f1d1d"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#rg1)"/>
      <circle cx="400" cy="270" r="145" fill="#e11d48" opacity="0.28"/>
      <circle cx="400" cy="270" r="95" fill="#fb7185" opacity="0.78"/>
      <circle cx="345" cy="240" r="65" fill="#f43f5e" opacity="0.72"/>
      <circle cx="455" cy="245" r="65" fill="#be123c" opacity="0.72"/>
      <circle cx="400" cy="270" r="38" fill="#ffe4e6" opacity="0.45"/>
      <path d="M400 365 Q340 440 270 430 M400 365 Q460 440 530 430" stroke="#10b981" stroke-width="10" fill="none" stroke-linecap="round"/>
    `),
  },
  {
    id: "rose-gal-02",
    title: "أزهار الكرز والندى الصباحي",
    category: "ورود",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#fff1f5"/>
      <circle cx="240" cy="220" r="90" fill="#fda4af" opacity="0.5"/>
      <circle cx="520" cy="340" r="115" fill="#f472b6" opacity="0.4"/>
      <circle cx="400" cy="290" r="78" fill="#fb7185" opacity="0.68"/>
      <circle cx="400" cy="290" r="26" fill="#fef08a" opacity="0.85"/>
    `),
  },
  {
    id: "fb-gal-01",
    title: "أضواء ملعب كرة القدم الليلي",
    category: "كرة قدم",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#041c11"/>
      <rect x="70" y="70" width="660" height="460" rx="20" fill="none" stroke="#4ade80" stroke-width="5" opacity="0.6"/>
      <line x1="400" y1="70" x2="400" y2="530" stroke="#4ade80" stroke-width="4" opacity="0.55"/>
      <circle cx="400" cy="300" r="88" fill="none" stroke="#4ade80" stroke-width="4" opacity="0.6"/>
      <circle cx="400" cy="300" r="46" fill="#ffffff" opacity="0.92"/>
      <polygon points="400,268 424,286 415,314 385,314 376,286" fill="#0f172a"/>
    `),
  },
  {
    id: "fb-gal-02",
    title: "كأس البطولة الذهبي",
    category: "كرة قدم",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#0f172a"/>
      <circle cx="400" cy="280" r="190" fill="#fbbf24" opacity="0.14"/>
      <path d="M310 150 H490 L465 310 Q400 380 335 310 Z" fill="#f59e0b"/>
      <rect x="378" y="340" width="44" height="80" fill="#d97706"/>
      <rect x="315" y="420" width="170" height="42" rx="10" fill="#fbbf24"/>
    `),
  },
  {
    id: "ani-gal-01",
    title: "ذئب القمر الفضي",
    category: "حيوانات",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#0b1120"/>
      <circle cx="400" cy="240" r="145" fill="#e2e8f0" opacity="0.88"/>
      <path d="M220 600 L310 380 L355 290 L385 335 L425 275 L465 340 L540 430 L590 600 Z" fill="#0f172a"/>
      <polygon points="348,298 362,250 384,292" fill="#0f172a"/>
      <polygon points="410,292 430,248 446,296" fill="#0f172a"/>
    `),
  },
  {
    id: "ani-gal-02",
    title: "خيل الصحراء العربي عند الغروب",
    category: "حيوانات",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="ag2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#29120b"/>
          <stop offset="60%" stop-color="#b45309"/>
          <stop offset="100%" stop-color="#1c1008"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#ag2)"/>
      <circle cx="400" cy="290" r="120" fill="#fde047" opacity="0.7"/>
      <path d="M260 540 Q320 380 390 350 Q420 260 470 235 L495 275 L460 325 Q490 420 530 540 Z" fill="#1c0d07"/>
    `),
  },
  // ==================== 1. الأصلية (25 صورة) ====================
  {
    id: "app-img-01",
    title: "كثبان الغسق الذهبية",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="45%" stop-color="#9a3412"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g1)"/>
      <circle cx="580" cy="180" r="68" fill="#fde68a" opacity="0.85"/>
      <path d="M0 390 Q210 310 430 380 T800 350 L800 600 L0 600 Z" fill="#7c2d12" opacity="0.75"/>
      <path d="M0 460 Q280 390 520 450 T800 430 L800 600 L0 600 Z" fill="#431407" opacity="0.9"/>
    `),
  },
  {
    id: "app-img-02",
    title: "شفق القطب الشمالي",
    category: "ليلي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#020617"/>
          <stop offset="50%" stop-color="#064e3b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g2)"/>
      <path d="M0 240 C220 120 420 320 800 140 L800 320 C460 440 240 260 0 360 Z" fill="#10b981" opacity="0.32"/>
      <path d="M0 190 C260 280 540 90 800 220 L800 290 C520 170 280 340 0 260 Z" fill="#38bdf8" opacity="0.24"/>
      <path d="M0 470 L180 370 L320 440 L510 340 L680 430 L800 380 L800 600 L0 600 Z" fill="#020617"/>
    `),
  },
  {
    id: "app-img-03",
    title: "أعماق المحيط الهادئ",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0369a1"/>
          <stop offset="55%" stop-color="#0c4a6e"/>
          <stop offset="100%" stop-color="#041527"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g3)"/>
      <path d="M0 260 Q200 210 400 260 T800 250 L800 600 L0 600 Z" fill="#0ea5e9" opacity="0.22"/>
      <path d="M0 340 Q220 290 420 340 T800 330 L800 600 L0 600 Z" fill="#0284c7" opacity="0.28"/>
      <path d="M0 430 Q190 390 410 430 T800 420 L800 600 L0 600 Z" fill="#071e36" opacity="0.85"/>
    `),
  },
  {
    id: "app-img-04",
    title: "مدار الكواكب البعيدة",
    category: "فضاء",
    url: makeSvgDataUrl(`
      <defs>
        <radialGradient id="g4" cx="65%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#312e81"/>
          <stop offset="60%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#030712"/>
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g4)"/>
      <circle cx="140" cy="110" r="2" fill="#fff"/>
      <circle cx="290" cy="70" r="1.5" fill="#cbd5e1"/>
      <circle cx="670" cy="130" r="2.2" fill="#e0e7ff"/>
      <circle cx="180" cy="450" r="1.8" fill="#94a3b8"/>
      <circle cx="610" cy="470" r="2" fill="#fff"/>
      <circle cx="480" cy="270" r="95" fill="#6366f1" opacity="0.85"/>
      <ellipse cx="480" cy="270" rx="195" ry="44" transform="rotate(-18 480 270)" fill="none" stroke="#a5b4fc" stroke-width="6" opacity="0.55"/>
    `),
  },
  {
    id: "app-img-05",
    title: "أقواس العمارة الإسلامية",
    category: "هندسة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g5" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g5)"/>
      <g fill="none" stroke="#d4af37" stroke-width="2.5" opacity="0.45">
        <path d="M100 600 L100 280 Q100 120 250 120 Q400 120 400 280 L400 600"/>
        <path d="M400 600 L400 280 Q400 120 550 120 Q700 120 700 280 L700 600"/>
        <polygon points="400,140 450,230 550,230 470,290 500,385 400,325 300,385 330,290 250,230 350,230"/>
      </g>
    `),
  },
  {
    id: "app-img-06",
    title: "قمم الضباب الأزرق",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#94a3b8"/>
          <stop offset="50%" stop-color="#475569"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g6)"/>
      <path d="M0 320 L160 210 L320 300 L490 170 L670 290 L800 220 L800 600 L0 600 Z" fill="#334155" opacity="0.7"/>
      <path d="M0 400 L220 290 L410 380 L610 260 L800 370 L800 600 L0 600 Z" fill="#1e293b" opacity="0.85"/>
      <path d="M0 490 L260 410 L480 480 L700 400 L800 460 L800 600 L0 600 Z" fill="#0f172a"/>
    `),
  },
  {
    id: "app-img-07",
    title: "غابة الزمرد الهادئة",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g7" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="100%" stop-color="#022c22"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g7)"/>
      <circle cx="400" cy="220" r="170" fill="#34d399" opacity="0.14"/>
      <path d="M0 440 Q200 370 400 430 T800 400 L800 600 L0 600 Z" fill="#065f46" opacity="0.75"/>
      <path d="M0 510 Q250 450 530 500 T800 480 L800 600 L0 600 Z" fill="#022c22"/>
    `),
  },
  {
    id: "app-img-08",
    title: "منشور الأوبسيديان",
    category: "تجريدي",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#090d16"/>
      <polygon points="400,60 660,460 140,460" fill="#0ea5e9" opacity="0.16"/>
      <polygon points="400,110 610,430 190,430" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.6"/>
      <polygon points="400,170 550,390 250,390" fill="none" stroke="#818cf8" stroke-width="2" opacity="0.5"/>
    `),
  },
  {
    id: "app-img-09",
    title: "سماء الصحراء المرصعة",
    category: "ليلي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g9" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020617"/>
          <stop offset="70%" stop-color="#172554"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g9)"/>
      <circle cx="150" cy="95" r="2" fill="#fff"/>
      <circle cx="260" cy="150" r="1.5" fill="#bae6fd"/>
      <circle cx="420" cy="80" r="2.2" fill="#fff"/>
      <circle cx="590" cy="110" r="1.5" fill="#fff"/>
      <circle cx="710" cy="180" r="2" fill="#fde68a"/>
      <path d="M640 120 A46 46 0 1 0 685 185 A36 36 0 1 1 640 120 Z" fill="#fef08a" opacity="0.9"/>
      <path d="M0 470 Q240 420 500 470 T800 450 L800 600 L0 600 Z" fill="#0f172a"/>
    `),
  },
  {
    id: "app-img-10",
    title: "رخام العاج والذهب",
    category: "تجريدي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g10" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="50%" stop-color="#f1f5f9"/>
          <stop offset="100%" stop-color="#e2e8f0"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g10)"/>
      <path d="M0 160 C200 260 400 80 800 220" fill="none" stroke="#d4af37" stroke-width="2" opacity="0.45"/>
      <path d="M0 380 C260 280 540 460 800 320" fill="none" stroke="#94a3b8" stroke-width="2.5" opacity="0.35"/>
      <circle cx="620" cy="160" r="110" fill="#cbd5e1" opacity="0.25"/>
    `),
  },
  {
    id: "app-img-11",
    title: "تضاريس الوادي الأحمر",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g11" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fca5a5"/>
          <stop offset="50%" stop-color="#b91c1c"/>
          <stop offset="100%" stop-color="#450a0a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g11)"/>
      <path d="M0 340 L180 280 L360 350 L580 250 L800 320 L800 600 L0 600 Z" fill="#7f1d1d" opacity="0.8"/>
      <path d="M0 460 L240 390 L470 460 L690 380 L800 440 L800 600 L0 600 Z" fill="#450a0a"/>
    `),
  },
  {
    id: "app-img-12",
    title: "بلورات الجليد الفضي",
    category: "هندسة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g12" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#164e63"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g12)"/>
      <g stroke="#67e8f9" stroke-width="1.5" fill="none" opacity="0.35">
        <polygon points="400,80 560,175 560,365 400,460 240,365 240,175"/>
        <polygon points="400,130 515,200 515,340 400,410 285,340 285,200"/>
        <line x1="400" y1="80" x2="400" y2="460"/>
        <line x1="240" y1="175" x2="560" y2="365"/>
        <line x1="560" y1="175" x2="240" y2="365"/>
      </g>
    `),
  },
  {
    id: "app-img-13",
    title: "أفق الليل السيبراني",
    category: "ليلي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g13" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#090418"/>
          <stop offset="65%" stop-color="#2e1065"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g13)"/>
      <circle cx="400" cy="270" r="110" fill="#ec4899" opacity="0.35"/>
      <line x1="0" y1="360" x2="800" y2="360" stroke="#22d3ee" stroke-width="2" opacity="0.5"/>
      <line x1="0" y1="410" x2="800" y2="410" stroke="#22d3ee" stroke-width="1.5" opacity="0.35"/>
      <line x1="0" y1="470" x2="800" y2="470" stroke="#22d3ee" stroke-width="1" opacity="0.25"/>
      <line x1="400" y1="360" x2="100" y2="600" stroke="#22d3ee" stroke-width="1" opacity="0.25"/>
      <line x1="400" y1="360" x2="700" y2="600" stroke="#22d3ee" stroke-width="1" opacity="0.25"/>
    `),
  },
  {
    id: "app-img-14",
    title: "بتلات الورد المسائي",
    category: "تجريدي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g14" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4c0519"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g14)"/>
      <circle cx="240" cy="220" r="180" fill="#fb7185" opacity="0.18"/>
      <circle cx="560" cy="360" r="220" fill="#f43f5e" opacity="0.16"/>
      <path d="M0 320 Q400 180 800 340" fill="none" stroke="#fda4af" stroke-width="2" opacity="0.3"/>
    `),
  },
  {
    id: "app-img-15",
    title: "سديم المجرة البنفسجي",
    category: "فضاء",
    url: makeSvgDataUrl(`
      <defs>
        <radialGradient id="g15" cx="40%" cy="45%" r="70%">
          <stop offset="0%" stop-color="#7e22ce"/>
          <stop offset="50%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#020617"/>
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g15)"/>
      <circle cx="320" cy="260" r="140" fill="#c084fc" opacity="0.18"/>
      <circle cx="510" cy="310" r="110" fill="#38bdf8" opacity="0.14"/>
      <circle cx="120" cy="140" r="2" fill="#fff"/>
      <circle cx="660" cy="120" r="2" fill="#fff"/>
      <circle cx="430" cy="510" r="1.5" fill="#fff"/>
    `),
  },
  {
    id: "app-img-16",
    title: "الشعاب المرجانية العميقة",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g16" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f766e"/>
          <stop offset="100%" stop-color="#042f2e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g16)"/>
      <circle cx="620" cy="160" r="120" fill="#2dd4bf" opacity="0.22"/>
      <circle cx="190" cy="430" r="140" fill="#fb7185" opacity="0.18"/>
      <path d="M0 480 Q220 400 460 470 T800 440 L800 600 L0 600 Z" fill="#042f2e" opacity="0.8"/>
    `),
  },
  {
    id: "app-img-17",
    title: "أعمدة البازلت الداكنة",
    category: "هندسة",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#111827"/>
      <rect x="60" y="120" width="90" height="480" rx="8" fill="#1f2937"/>
      <rect x="180" y="70" width="90" height="530" rx="8" fill="#374151" opacity="0.8"/>
      <rect x="300" y="170" width="90" height="430" rx="8" fill="#1f2937"/>
      <rect x="420" y="95" width="90" height="505" rx="8" fill="#374151" opacity="0.7"/>
      <rect x="540" y="150" width="90" height="450" rx="8" fill="#1f2937"/>
      <rect x="660" y="210" width="90" height="390" rx="8" fill="#374151" opacity="0.6"/>
    `),
  },
  {
    id: "app-img-18",
    title: "واحة النخيل الليلية",
    category: "ليلي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g18" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0c0a09"/>
          <stop offset="60%" stop-color="#1c1917"/>
          <stop offset="100%" stop-color="#0c4a6e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g18)"/>
      <circle cx="400" cy="210" r="56" fill="#fef3c7" opacity="0.85"/>
      <ellipse cx="400" cy="490" rx="340" ry="60" fill="#0369a1" opacity="0.45"/>
      <path d="M0 440 Q210 380 400 430 T800 420 L800 600 L0 600 Z" fill="#09090b" opacity="0.85"/>
    `),
  },
  {
    id: "app-img-19",
    title: "وادي الأرز الأخضر",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g19" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#bbf7d0"/>
          <stop offset="45%" stop-color="#15803d"/>
          <stop offset="100%" stop-color="#052e16"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g19)"/>
      <path d="M0 360 Q250 280 500 360 T800 320 L800 600 L0 600 Z" fill="#166534" opacity="0.8"/>
      <path d="M0 460 Q280 410 540 470 T800 440 L800 600 L0 600 Z" fill="#052e16"/>
    `),
  },
  {
    id: "app-img-20",
    title: "شريط الحرير المضيء",
    category: "تجريدي",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#090d16"/>
      <path d="M-40 420 C200 140 520 480 840 180" fill="none" stroke="#38bdf8" stroke-width="32" stroke-linecap="round" opacity="0.22"/>
      <path d="M-40 460 C220 200 500 500 840 230" fill="none" stroke="#818cf8" stroke-width="16" stroke-linecap="round" opacity="0.35"/>
      <path d="M-40 490 C240 240 490 520 840 260" fill="none" stroke="#e0f2fe" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
    `),
  },
  {
    id: "app-img-21",
    title: "كسوف الشمس الذهبي",
    category: "فضاء",
    url: makeSvgDataUrl(`
      <rect width="800" height="600" fill="#030712"/>
      <circle cx="400" cy="290" r="118" fill="#f59e0b" opacity="0.55"/>
      <circle cx="400" cy="290" r="102" fill="#030712"/>
      <circle cx="400" cy="290" r="150" fill="none" stroke="#fde68a" stroke-width="2" opacity="0.25"/>
    `),
  },
  {
    id: "app-img-22",
    title: "موجة الكهرمان الدافئة",
    category: "تجريدي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g22" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#451a03"/>
          <stop offset="50%" stop-color="#92400e"/>
          <stop offset="100%" stop-color="#1c1917"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g22)"/>
      <circle cx="540" cy="240" r="200" fill="#f59e0b" opacity="0.18"/>
      <path d="M0 350 Q260 240 520 350 T800 310 L800 600 L0 600 Z" fill="#78350f" opacity="0.6"/>
    `),
  },
  {
    id: "app-img-23",
    title: "ضباب الخزامى الهادئ",
    category: "تجريدي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g23" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f3e8ff"/>
          <stop offset="50%" stop-color="#ddd6fe"/>
          <stop offset="100%" stop-color="#c4b5fd"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g23)"/>
      <circle cx="240" cy="220" r="150" fill="#a78bfa" opacity="0.28"/>
      <circle cx="580" cy="390" r="190" fill="#8b5cf6" opacity="0.2"/>
    `),
  },
  {
    id: "app-img-24",
    title: "مضيق الشمال العميق",
    category: "طبيعة",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g24" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="60%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#082f49"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g24)"/>
      <polygon points="0,180 280,380 0,520" fill="#0f172a"/>
      <polygon points="800,140 490,390 800,530" fill="#020617"/>
      <rect x="0" y="420" width="800" height="180" fill="#0369a1" opacity="0.3"/>
    `),
  },
  {
    id: "app-img-25",
    title: "تدرج الفجر القرمزي",
    category: "ليلي",
    url: makeSvgDataUrl(`
      <defs>
        <linearGradient id="g25" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="50%" stop-color="#881337"/>
          <stop offset="100%" stop-color="#f43f5e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g25)"/>
      <circle cx="400" cy="360" r="88" fill="#fda4af" opacity="0.65"/>
      <path d="M0 430 Q220 390 440 430 T800 410 L800 600 L0 600 Z" fill="#1e1b4b" opacity="0.88"/>
    `),
  },

  // ==================== 2. صور الفتيات (18 صورة) ====================
  { id: "girl-01", title: "أميرة الورد الناعم", category: "فتيات", url: girlPortraitSvg({ bg1: "#4c0519", bg2: "#831843", skin: "#fde2d2", hair: "#291815", outfit: "#be185d", accent: "#fda4af", flowers: true }) },
  { id: "girl-02", title: "حجاب الزمرد الأنيق", category: "فتيات", url: girlPortraitSvg({ bg1: "#042f2e", bg2: "#0f766e", skin: "#f7d3be", hair: "#1c1917", hijab: "#115e59", outfit: "#064e3b", accent: "#5eead4" }) },
  { id: "girl-03", title: "ملكة القمر الفضي", category: "فتيات", url: girlPortraitSvg({ bg1: "#0f172a", bg2: "#312e81", skin: "#fce7dc", hair: "#0f172a", outfit: "#4338ca", accent: "#c7d2fe", crown: true }) },
  { id: "girl-04", title: "أزهار الكرز الربيعية", category: "فتيات", url: girlPortraitSvg({ bg1: "#fdf2f8", bg2: "#fbcfe8", skin: "#fde5d8", hair: "#4a2c2a", outfit: "#f472b6", accent: "#ec4899", flowers: true }) },
  { id: "girl-05", title: "إطلالة الكشمير الذهبي", category: "فتيات", url: girlPortraitSvg({ bg1: "#2e1a12", bg2: "#78350f", skin: "#f1c2a5", hair: "#1e1b18", hijab: "#b45309", outfit: "#451a03", accent: "#fcd34d" }) },
  { id: "girl-06", title: "نسمة الخزامى الهادئة", category: "فتيات", url: girlPortraitSvg({ bg1: "#2e1065", bg2: "#581c87", skin: "#fbe0d1", hair: "#2e1065", outfit: "#7e22ce", accent: "#d8b4fe", flowers: true }) },
  { id: "girl-07", title: "فراشة الغسق السماوية", category: "فتيات", url: girlPortraitSvg({ bg1: "#082f49", bg2: "#0369a1", skin: "#fbd7c3", hair: "#18181b", outfit: "#0284c7", accent: "#7dd3fc" }) },
  { id: "girl-08", title: "حجاب الياقوت الملكي", category: "فتيات", url: girlPortraitSvg({ bg1: "#172554", bg2: "#1e40af", skin: "#f5ccb4", hair: "#0f172a", hijab: "#1d4ed8", outfit: "#1e3a8a", accent: "#93c5fd", crown: true }) },
  { id: "girl-09", title: "ضوء الفجر الكلاسيكي", category: "فتيات", url: girlPortraitSvg({ bg1: "#fff1f2", bg2: "#ffe4e6", skin: "#f9d6c1", hair: "#5c3a2e", outfit: "#e11d48", accent: "#fb7185" }) },
  { id: "girl-10", title: "حلم اللؤلؤ الأبيض", category: "فتيات", url: girlPortraitSvg({ bg1: "#0f172a", bg2: "#334155", skin: "#fde4d4", hair: "#3f2e26", hijab: "#e2e8f0", outfit: "#475569", accent: "#f8fafc" }) },
  { id: "girl-11", title: "غجرية الغروب الدافئ", category: "فتيات", url: girlPortraitSvg({ bg1: "#7c2d12", bg2: "#ea580c", skin: "#ecc1a3", hair: "#1c1917", outfit: "#9a3412", accent: "#fdba74", flowers: true }) },
  { id: "girl-12", title: "نجمة الألماس الوردي", category: "فتيات", url: girlPortraitSvg({ bg1: "#500724", bg2: "#9d174d", skin: "#fce4d6", hair: "#27171b", outfit: "#db2777", accent: "#f9a8d4", crown: true }) },
  { id: "girl-13", title: "حجاب الكحل والذهب", category: "فتيات", url: girlPortraitSvg({ bg1: "#090d16", bg2: "#1e293b", skin: "#f4cab0", hair: "#000000", hijab: "#18181b", outfit: "#27272a", accent: "#fbbf24" }) },
  { id: "girl-14", title: "ندى الصباح الفيروزي", category: "فتيات", url: girlPortraitSvg({ bg1: "#ecfeff", bg2: "#cffafe", skin: "#fde2d2", hair: "#3b231d", outfit: "#0891b2", accent: "#22d3ee", flowers: true }) },
  { id: "girl-15", title: "عاشقة القهوة المسائية", category: "فتيات", url: girlPortraitSvg({ bg1: "#271c19", bg2: "#573b32", skin: "#eec5aa", hair: "#1c120e", hijab: "#785143", outfit: "#3e2723", accent: "#d7ccc8" }) },
  { id: "girl-16", title: "أميرة الثلج الساحرة", category: "فتيات", url: girlPortraitSvg({ bg1: "#164e63", bg2: "#0e7490", skin: "#fff0e8", hair: "#bae6fd", outfit: "#0284c7", accent: "#e0f2fe", crown: true }) },
  { id: "girl-17", title: "إلهام البستان الأخضر", category: "فتيات", url: girlPortraitSvg({ bg1: "#052e16", bg2: "#166534", skin: "#f8d4be", hair: "#2c1d18", hijab: "#15803d", outfit: "#14532d", accent: "#86efac", flowers: true }) },
  { id: "girl-18", title: "توهج المرجان الناعم", category: "فتيات", url: girlPortraitSvg({ bg1: "#450a0a", bg2: "#991b1b", skin: "#f5ceb5", hair: "#241612", outfit: "#dc2626", accent: "#fca5a5" }) },

  // ==================== 3. صور الرجال (18 صورة) ====================
  { id: "man-01", title: "الشماغ العربي الأصيل", category: "رجال", url: manPortraitSvg({ bg1: "#0f172a", bg2: "#1e293b", skin: "#ebbf9f", hair: "#171717", suit: "#1e293b", accent: "#d4af37", beard: true, keffiyeh: true }) },
  { id: "man-02", title: "بزّة الظل الكلاسيكية", category: "رجال", url: manPortraitSvg({ bg1: "#090d16", bg2: "#111827", skin: "#f2cbb0", hair: "#1e1b18", suit: "#0f172a", accent: "#38bdf8", beard: true }) },
  { id: "man-03", title: "المفكر بنظارات القراءة", category: "رجال", url: manPortraitSvg({ bg1: "#1e1b4b", bg2: "#312e81", skin: "#f5d3bc", hair: "#27272a", suit: "#1e293b", accent: "#a5b4fc", glasses: true }) },
  { id: "man-04", title: "فارس البادية المهيب", category: "رجال", url: manPortraitSvg({ bg1: "#29180d", bg2: "#78350f", skin: "#e0af8d", hair: "#0f172a", suit: "#451a03", accent: "#fbbf24", beard: true, keffiyeh: true }) },
  { id: "man-05", title: "المصمم العصري الهادئ", category: "رجال", url: manPortraitSvg({ bg1: "#042f2e", bg2: "#115e59", skin: "#f1c7ab", hair: "#1c1917", suit: "#134e4a", accent: "#2dd4bf", glasses: true, beard: true }) },
  { id: "man-06", title: "نخبة السمارت الداكن", category: "رجال", url: manPortraitSvg({ bg1: "#18181b", bg2: "#27272a", skin: "#ecc3a5", hair: "#09090b", suit: "#18181b", accent: "#f43f5e", beard: true }) },
  { id: "man-07", title: "قبطان البحر الأزرق", category: "رجال", url: manPortraitSvg({ bg1: "#082f49", bg2: "#0369a1", skin: "#f4ceb4", hair: "#334155", suit: "#0c4a6e", accent: "#7dd3fc", beard: true }) },
  { id: "man-08", title: "مهندس المستقبل التقني", category: "رجال", url: manPortraitSvg({ bg1: "#020617", bg2: "#0f172a", skin: "#f6d4bd", hair: "#1e293b", suit: "#0f172a", accent: "#22d3ee", glasses: true }) },
  { id: "man-09", title: "إطلالة الغسق الزمردي", category: "رجال", url: manPortraitSvg({ bg1: "#022c22", bg2: "#065f46", skin: "#ecc0a1", hair: "#171717", suit: "#064e3b", accent: "#34d399", beard: true }) },
  { id: "man-10", title: "وقار الكبار الفضي", category: "رجال", url: manPortraitSvg({ bg1: "#1c1917", bg2: "#44403c", skin: "#f0c8ad", hair: "#cbd5e1", suit: "#292524", accent: "#e2e8f0", beard: true, glasses: true }) },
  { id: "man-11", title: "رحالة قمم الشمال", category: "رجال", url: manPortraitSvg({ bg1: "#1e293b", bg2: "#475569", skin: "#f3cdb2", hair: "#451a03", suit: "#334155", accent: "#fb923c", beard: true }) },
  { id: "man-12", title: "أناقة العنّابي الملكي", category: "رجال", url: manPortraitSvg({ bg1: "#450a0a", bg2: "#7f1d1d", skin: "#eec3a4", hair: "#1c1917", suit: "#4c0519", accent: "#fda4af", beard: true }) },
  { id: "man-13", title: "هيبة العقال الذهبي", category: "رجال", url: manPortraitSvg({ bg1: "#171717", bg2: "#404040", skin: "#e5b694", hair: "#0a0a0a", suit: "#171717", accent: "#f59e0b", beard: true, keffiyeh: true }) },
  { id: "man-14", title: "مبتكر الفضاء البنفسجي", category: "رجال", url: manPortraitSvg({ bg1: "#2e1065", bg2: "#4c1d95", skin: "#f5d3bc", hair: "#18181b", suit: "#3b0764", accent: "#c084fc", glasses: true }) },
  { id: "man-15", title: "سترة الشفق الأزرق", category: "رجال", url: manPortraitSvg({ bg1: "#0c4a6e", bg2: "#1d4ed8", skin: "#f2cbb0", hair: "#1e1b18", suit: "#1e3a8a", accent: "#60a5fa" }) },
  { id: "man-16", title: "ظل المبرمج الغامض", category: "رجال", url: manPortraitSvg({ bg1: "#030712", bg2: "#111827", skin: "#ecc3a5", hair: "#090d16", suit: "#030712", accent: "#10b981", glasses: true, beard: true }) },
  { id: "man-17", title: "كلاسيك الرمل الدافئ", category: "رجال", url: manPortraitSvg({ bg1: "#422006", bg2: "#713f12", skin: "#f0c5a6", hair: "#29180f", suit: "#451a03", accent: "#fde047", beard: true }) },
  { id: "man-18", title: "حارس البوابة الليلية", category: "رجال", url: manPortraitSvg({ bg1: "#090d16", bg2: "#1e1b4b", skin: "#e7b897", hair: "#0f172a", suit: "#0f172a", accent: "#818cf8", keffiyeh: true }) },

  // ==================== 4. شخصيات أنمي (16 صورة) ====================
  { id: "anime-01", title: "محارب الساكورا الوردي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#500724", bg2: "#9d174d", hair: "#f472b6", eye: "#ec4899", skin: "#fff0e8", outfit: "#1e1b4b", glow: "#fbcfe8", aura: "sakura" }) },
  { id: "anime-02", title: "نينجا الظلال السيبراني", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#020617", bg2: "#0f172a", hair: "#38bdf8", eye: "#22d3ee", skin: "#fceee8", outfit: "#090d16", glow: "#0ea5e9", aura: "cyber" }) },
  { id: "anime-03", title: "ساحرة القمر الفضي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#1e1b4b", bg2: "#3b0764", hair: "#e2e8f0", eye: "#818cf8", skin: "#fff3ee", outfit: "#312e81", glow: "#c4b5fd", aura: "moon" }) },
  { id: "anime-04", title: "فارس اللهب القرمزي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#450a0a", bg2: "#991b1b", hair: "#fb7185", eye: "#f59e0b", skin: "#fde8dc", outfit: "#1c1917", glow: "#fb923c", aura: "flame" }) },
  { id: "anime-05", title: "بطل البرق الأزرق", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#082f49", bg2: "#1d4ed8", hair: "#facc15", eye: "#38bdf8", skin: "#fce6d8", outfit: "#0f172a", glow: "#60a5fa", aura: "cyber" }) },
  { id: "anime-06", title: "أميرة أزهار الأوركيد", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#3b0764", bg2: "#7e22ce", hair: "#c084fc", eye: "#e879f9", skin: "#fff1ea", outfit: "#581c87", glow: "#f0abfc", aura: "sakura" }) },
  { id: "anime-07", title: "حارس المجرة الزمردي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#022c22", bg2: "#065f46", hair: "#34d399", eye: "#10b981", skin: "#fde9dd", outfit: "#064e3b", glow: "#6ee7b7", aura: "moon" }) },
  { id: "anime-08", title: "صياد الكسوف الداكن", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#090d16", bg2: "#18181b", hair: "#0f172a", eye: "#ef4444", skin: "#fae5da", outfit: "#27272a", glow: "#f43f5e", aura: "flame" }) },
  { id: "anime-09", title: "حالمة السحاب السماوي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#0c4a6e", bg2: "#0284c7", hair: "#bae6fd", eye: "#0ea5e9", skin: "#fff2ec", outfit: "#0369a1", glow: "#e0f2fe", aura: "moon" }) },
  { id: "anime-10", title: "مبارز الشمس الذهبي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#451a03", bg2: "#b45309", hair: "#fcd34d", eye: "#ea580c", skin: "#fce6d6", outfit: "#78350f", glow: "#fde047", aura: "flame" }) },
  { id: "anime-11", title: "فتاة النيون البنفسجي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#170b2b", bg2: "#4c1d95", hair: "#22d3ee", eye: "#f472b6", skin: "#fff0e9", outfit: "#2e1065", glow: "#22d3ee", aura: "cyber" }) },
  { id: "anime-12", title: "أميـر الكريستال الجليدي", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#0f172a", bg2: "#164e63", hair: "#e0f2fe", eye: "#06b6d4", skin: "#fff5f0", outfit: "#155e75", glow: "#67e8f9", aura: "moon" }) },
  { id: "anime-13", title: "روح الربيع الخجولة", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#831843", bg2: "#be185d", hair: "#fda4af", eye: "#fb7185", skin: "#fff0e8", outfit: "#4c0519", glow: "#fecdd3", aura: "sakura" }) },
  { id: "anime-14", title: "بطل السيوف المزدوجة", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#030712", bg2: "#1e293b", hair: "#1e293b", eye: "#38bdf8", skin: "#fbe7da", outfit: "#0f172a", glow: "#38bdf8", aura: "cyber" }) },
  { id: "anime-15", title: "شبح الورد القاتم", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#270a18", bg2: "#500724", hair: "#9f1239", eye: "#fbbf24", skin: "#f9e3d8", outfit: "#18181b", glow: "#fb7185", aura: "sakura" }) },
  { id: "anime-16", title: "نجمة الأمل الساطعة", category: "شخصيات أنمي", url: animeCharacterSvg({ bg1: "#1e3a8a", bg2: "#3b82f6", hair: "#fef08a", eye: "#6366f1", skin: "#fff1ea", outfit: "#1d4ed8", glow: "#fde68a", aura: "moon" }) },

  // ==================== 5. صور رومنسية (14 صورة) ====================
  { id: "rom-01", title: "بحيرة القمر الرومنسية", category: "رومنسي", url: romanticSceneSvg({ sky1: "#2e0722", sky2: "#831843", sky3: "#f472b6", heart: "#fb7185", glow: "#fecdd3", mode: "moonlake" }) },
  { id: "rom-02", title: "فوانيس الشوق المضيئة", category: "رومنسي", url: romanticSceneSvg({ sky1: "#1a0b2e", sky2: "#6b21a8", sky3: "#be185d", heart: "#f43f5e", glow: "#fde047", mode: "lanterns" }) },
  { id: "rom-03", title: "غسق القلوب الوردية", category: "رومنسي", url: romanticSceneSvg({ sky1: "#4c0519", sky2: "#be123c", sky3: "#fda4af", heart: "#fff1f2", glow: "#fda4af", mode: "sunsetduo" }) },
  { id: "rom-04", title: "ليلة العشاق البنفسجية", category: "رومنسي", url: romanticSceneSvg({ sky1: "#1e1b4b", sky2: "#581c87", sky3: "#9d174d", heart: "#f472b6", glow: "#e9d5ff", mode: "moonlake" }) },
  { id: "rom-05", title: "وردة المساء المخملية", category: "رومنسي", url: romanticSceneSvg({ sky1: "#2b0510", sky2: "#7f1d1d", sky3: "#e11d48", heart: "#fb7185", glow: "#fecdd3", mode: "roses" }) },
  { id: "rom-06", title: "أفق المودة الذهبي", category: "رومنسي", url: romanticSceneSvg({ sky1: "#451a03", sky2: "#b45309", sky3: "#e11d48", heart: "#fef3c7", glow: "#fde68a", mode: "lanterns" }) },
  { id: "rom-07", title: "حلم الغيوم الوردية", category: "رومنسي", url: romanticSceneSvg({ sky1: "#fbcfe8", sky2: "#f9a8d4", sky3: "#f472b6", heart: "#be185d", glow: "#ffffff", mode: "roses" }) },
  { id: "rom-08", title: "ضوء الشموع الدافئ", category: "رومنسي", url: romanticSceneSvg({ sky1: "#1c0d14", sky2: "#6d1b34", sky3: "#9a3412", heart: "#fda4af", glow: "#fdba74", mode: "lanterns" }) },
  { id: "rom-09", title: "همسة الفجر الساحلي", category: "رومنسي", url: romanticSceneSvg({ sky1: "#0f172a", sky2: "#4c1d95", sky3: "#db2777", heart: "#fbcfe8", glow: "#f9a8d4", mode: "moonlake" }) },
  { id: "rom-10", title: "نبض الكرز الدافئ", category: "رومنسي", url: romanticSceneSvg({ sky1: "#881337", sky2: "#e11d48", sky3: "#fb7185", heart: "#ffffff", glow: "#ffe4e6", mode: "sunsetduo" }) },
  { id: "rom-11", title: "انعكاس الشفق العاشق", category: "رومنسي", url: romanticSceneSvg({ sky1: "#090d16", sky2: "#831843", sky3: "#ea580c", heart: "#fda4af", glow: "#fed7aa", mode: "moonlake" }) },
  { id: "rom-12", title: "سماء الياقوت الهادئة", category: "رومنسي", url: romanticSceneSvg({ sky1: "#172554", sky2: "#3b82f6", sky3: "#f472b6", heart: "#fff1f2", glow: "#fbcfe8", mode: "roses" }) },
  { id: "rom-13", title: "شاطئ النجوم المتلألئة", category: "رومنسي", url: romanticSceneSvg({ sky1: "#020617", sky2: "#1e1b4b", sky3: "#831843", heart: "#f43f5e", glow: "#e0e7ff", mode: "lanterns" }) },
  { id: "rom-14", title: "عناق الزهور الحالم", category: "رومنسي", url: romanticSceneSvg({ sky1: "#3b0764", sky2: "#a21caf", sky3: "#f43f5e", heart: "#fce7f3", glow: "#f5d0fe", mode: "roses" }) },

  // ==================== 6. صور مهيبة (14 صورة) ====================
  { id: "maj-01", title: "قوس المجد الذهبي", category: "مهيب", url: majesticSceneSvg({ g1: "#020617", g2: "#0f172a", g3: "#1e293b", gold: "#fbbf24", style: "throne_arch" }) },
  { id: "maj-02", title: "قلعة القمم الملكية", category: "مهيب", url: majesticSceneSvg({ g1: "#090d16", g2: "#1e1b4b", g3: "#312e81", gold: "#f59e0b", style: "citadel" }) },
  { id: "maj-03", title: "شموخ الجبال المذهبة", category: "مهيب", url: majesticSceneSvg({ g1: "#1c1917", g2: "#451a03", g3: "#090d16", gold: "#fcd34d", style: "peaks" }) },
  { id: "maj-04", title: "تاج الشفق المهيب", category: "مهيب", url: majesticSceneSvg({ g1: "#042f2e", g2: "#064e3b", g3: "#020617", gold: "#fbbf24", style: "aurora_crown" }) },
  { id: "maj-05", title: "بوابة العز السماوية", category: "مهيب", url: majesticSceneSvg({ g1: "#082f49", g2: "#0c4a6e", g3: "#020617", gold: "#7dd3fc", style: "throne_arch" }) },
  { id: "maj-06", title: "حصن النصر الأسطوري", category: "مهيب", url: majesticSceneSvg({ g1: "#450a0a", g2: "#7f1d1d", g3: "#090d16", gold: "#fbbf24", style: "citadel" }) },
  { id: "maj-07", title: "ذروة العرش الزمردي", category: "مهيب", url: majesticSceneSvg({ g1: "#022c22", g2: "#115e59", g3: "#020617", gold: "#34d399", style: "peaks" }) },
  { id: "maj-08", title: "هالة السلطان الفضية", category: "مهيب", url: majesticSceneSvg({ g1: "#09090b", g2: "#27272a", g3: "#09090b", gold: "#e2e8f0", style: "aurora_crown" }) },
  { id: "maj-09", title: "محراب الهيبة والوقار", category: "مهيب", url: majesticSceneSvg({ g1: "#171717", g2: "#3f2e18", g3: "#09090b", gold: "#d4af37", style: "throne_arch" }) },
  { id: "maj-10", title: "قصر النجوم المعماري", category: "مهيب", url: majesticSceneSvg({ g1: "#0f172a", g2: "#1e3a8a", g3: "#020617", gold: "#fde047", style: "citadel" }) },
  { id: "maj-11", title: "صرح البرق الملكي", category: "مهيب", url: majesticSceneSvg({ g1: "#1e1b4b", g2: "#4c1d95", g3: "#030712", gold: "#c084fc", style: "peaks" }) },
  { id: "maj-12", title: "موكب الفجر الذهبي", category: "مهيب", url: majesticSceneSvg({ g1: "#2e1065", g2: "#7c2d12", g3: "#090d16", gold: "#fbbf24", style: "aurora_crown" }) },
  { id: "maj-13", title: "قبة السيادة الكحلية", category: "مهيب", url: majesticSceneSvg({ g1: "#020617", g2: "#172554", g3: "#090d16", gold: "#93c5fd", style: "throne_arch" }) },
  { id: "maj-14", title: "أسوار العقيق والذهب", category: "مهيب", url: majesticSceneSvg({ g1: "#270a18", g2: "#831843", g3: "#090d16", gold: "#fcd34d", style: "citadel" }) },

  // ==================== 7. صور مراقد الأئمة عليهم السلام (12 صورة) ====================
  { id: "shrine-01", title: "القبة الذهبية المقدسة ليلاً", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#020617", sky2: "#0f172a", sky3: "#1e293b", domeColor: "#eab308", domeHighlight: "#fef08a", iwanAccent: "#1e3a8a" }) },
  { id: "shrine-02", title: "إيوان الذهب والفيروز", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#042f2e", sky2: "#0c4a6e", sky3: "#0f172a", domeColor: "#f59e0b", domeHighlight: "#fde68a", iwanAccent: "#0e7490" }) },
  { id: "shrine-03", title: "منارتا النور والسكينة", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#172554", sky2: "#1e3a8a", sky3: "#090d16", domeColor: "#d97706", domeHighlight: "#fef3c7", iwanAccent: "#0f766e" }) },
  { id: "shrine-04", title: "سحر الفجر على المرقد الشريف", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#1e1b4b", sky2: "#7c2d12", sky3: "#1c1917", domeColor: "#fbbf24", domeHighlight: "#fffbeb", iwanAccent: "#334155" }) },
  { id: "shrine-05", title: "الصحن الشريف والقباب السامية", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#090d16", sky2: "#064e3b", sky3: "#022c22", domeColor: "#f59e0b", domeHighlight: "#fef08a", iwanAccent: "#065f46" }) },
  { id: "shrine-06", title: "أنوار الزيارة والمساء الروحاني", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#270a18", sky2: "#4c0519", sky3: "#0f172a", domeColor: "#eab308", domeHighlight: "#fde68a", iwanAccent: "#451a03" }) },
  { id: "shrine-07", title: "القبة الفيروزية والصحن الهادئ", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#020617", sky2: "#0e7490", sky3: "#082f49", domeColor: "#22d3ee", domeHighlight: "#cffafe", iwanAccent: "#1e293b" }) },
  { id: "shrine-08", title: "المئذنتان الذهبيتان والخشوع", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#0f172a", sky2: "#312e81", sky3: "#1e1b4b", domeColor: "#fbbf24", domeHighlight: "#fef9c3", iwanAccent: "#1d4ed8" }) },
  { id: "shrine-09", title: "رحاب الطهر والضياء", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#030712", sky2: "#1f2937", sky3: "#111827", domeColor: "#d97706", domeHighlight: "#fde68a", iwanAccent: "#115e59" }) },
  { id: "shrine-10", title: "قبة السكينة الذهبية", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#0c4a6e", sky2: "#0369a1", sky3: "#082f49", domeColor: "#fbbf24", domeHighlight: "#fef08a", iwanAccent: "#0f172a", twinMinarets: false }) },
  { id: "shrine-11", title: "أقواس الحرم القدسي الشامخ", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#1c1917", sky2: "#44403c", sky3: "#0c0a09", domeColor: "#eab308", domeHighlight: "#fef3c7", iwanAccent: "#78350f" }) },
  { id: "shrine-12", title: "تجلي الأنوار في الصحن المقدس", category: "مراقد الأئمة", url: shrineSceneSvg({ sky1: "#020617", sky2: "#1e1b4b", sky3: "#0f172a", domeColor: "#f59e0b", domeHighlight: "#ffffff", iwanAccent: "#0c4a6e" }) },

  // ==================== 8. صور أشخاص متنوعين (12 صورة) ====================
  { id: "ppl-01", title: "صداقة وثقة دائمة", category: "أشخاص", url: peopleSceneSvg("#0f172a", "#1e3a8a", "#38bdf8", 2) },
  { id: "ppl-02", title: "فريق العمل المتحد", category: "أشخاص", url: peopleSceneSvg("#064e3b", "#042f2e", "#34d399", 3) },
  { id: "ppl-03", title: "حضور قيادي هادئ", category: "أشخاص", url: peopleSceneSvg("#1e1b4b", "#312e81", "#818cf8", 1) },
  { id: "ppl-04", title: "لقاء الأصدقاء المسائي", category: "أشخاص", url: peopleSceneSvg("#4c0519", "#831843", "#fb7185", 2) },
  { id: "ppl-05", title: "مجموعة الإلهام والإبداع", category: "أشخاص", url: peopleSceneSvg("#172554", "#0284c7", "#7dd3fc", 3) },
  { id: "ppl-06", title: "ظل المسافر الوحيد", category: "أشخاص", url: peopleSceneSvg("#271c19", "#78350f", "#fbbf24", 1) },
  { id: "ppl-07", title: "شراكة ونجاح مشترك", category: "أشخاص", url: peopleSceneSvg("#090d16", "#334155", "#60a5fa", 2) },
  { id: "ppl-08", title: "اجتماع العائلة الدافئ", category: "أشخاص", url: peopleSceneSvg("#451a03", "#9a3412", "#fdba74", 3) },
  { id: "ppl-09", title: "تأمل وهدوء شخصي", category: "أشخاص", url: peopleSceneSvg("#2e1065", "#4c1d95", "#c084fc", 1) },
  { id: "ppl-10", title: "حوار تحت ضوء القمر", category: "أشخاص", url: peopleSceneSvg("#020617", "#1e293b", "#22d3ee", 2) },
  { id: "ppl-11", title: "نخبة الأصحاب المقربين", category: "أشخاص", url: peopleSceneSvg("#042f2e", "#0f766e", "#5eead4", 3) },
  { id: "ppl-12", title: "ملف شخصي بأسلوب مينيمال", category: "أشخاص", url: peopleSceneSvg("#18181b", "#3f3f46", "#e4e4e7", 1) },
];
