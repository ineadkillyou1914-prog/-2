import {
  ManonVoiceName,
  ManonVoicePersonaId,
  ManonVoiceStyle,
  ManonVoiceTone,
} from "../types/app";

export interface ManonVoicePersonaSpec {
  id: ManonVoicePersonaId;
  title: string;
  subtitle: string;
  badge: string;
  accentClass: string;
  sampleLine: string;
  voiceName: ManonVoiceName;
  tone: ManonVoiceTone;
  style: ManonVoiceStyle;
  voicePitch: number;
  speechRate: number;
  model: "gemini-3.8-flash-lite-tts" | "gemini-3.8-flash-tts";
}

export const MANON_VOICE_PERSONAS: ManonVoicePersonaSpec[] = [
  {
    id: "sage",
    title: "الحكيم",
    subtitle: "نبرة عميقة متزنة وبصيرة استراتيجية هادئة",
    badge: "Charon · متزن",
    accentClass: "from-emerald-500/20 to-teal-500/10 border-emerald-500/40 text-emerald-500",
    sampleLine:
      "مرحباً بك، أنا منون الحكيم. جميع طبقات العزل والتشفير مستقرة وتحت المراقبة الهادئة.",
    voiceName: "Charon",
    tone: "calm",
    style: "mentor",
    voicePitch: 0.9,
    speechRate: 0.95,
    model: "gemini-3.8-flash-tts",
  },
  {
    id: "warrior",
    title: "المحارب",
    subtitle: "صوت حازم، سريع الاستجابة ومباشر في التصدي للهجمات",
    badge: "Fenrir · حازم",
    accentClass: "from-rose-500/20 to-amber-500/10 border-rose-500/40 text-rose-500",
    sampleLine:
      "تنبيه مناعي فوري: أنا منون المحارب، تم تفعيل دروع الصد وإحباط محاولات التسلل بنجاح.",
    voiceName: "Fenrir",
    tone: "firm",
    style: "tactical",
    voicePitch: 0.85,
    speechRate: 1.05,
    model: "gemini-3.8-flash-tts",
  },
  {
    id: "technician",
    title: "التقني",
    subtitle: "إيقاع هندسي سريع لتحليل الأكواد والإصلاح الذاتي",
    badge: "Puck · هندسي",
    accentClass: "from-sky-500/20 to-cyan-500/10 border-sky-500/40 text-sky-500",
    sampleLine:
      "أهلاً بالمطور، أنا منون التقني. جارٍ فحص الشيفرات ومقارنتها بقاعدة جيت هب لإجراء الإصلاح الذاتي.",
    voiceName: "Puck",
    tone: "energetic",
    style: "architect",
    voicePitch: 1.05,
    speechRate: 1.1,
    model: "gemini-3.8-flash-lite-tts",
  },
  {
    id: "mentor",
    title: "المرشد الأخلاقي",
    subtitle: "نبرة واضحة ولطيفة تراعي الحوكمة والأخلاقيات العامة",
    badge: "Zephyr · إرشادي",
    accentClass: "from-violet-500/20 to-fuchsia-500/10 border-violet-500/40 text-violet-500",
    sampleLine:
      "أهلاً بك، أنا منون المرشد. كافة أدوات الفحص ملتزمة بالضوابط الأخلاقية والأمان الدفاعي.",
    voiceName: "Zephyr",
    tone: "calm",
    style: "mentor",
    voicePitch: 1.0,
    speechRate: 1.0,
    model: "gemini-3.8-flash-lite-tts",
  },
  {
    id: "forensic",
    title: "المحلل الجنائي",
    subtitle: "أسلوب تحليلي رصين لتتبع الأدلة الرقمية وسجل الهجمات",
    badge: "Kore · تحليلي",
    accentClass: "from-indigo-500/20 to-blue-500/10 border-indigo-500/40 text-indigo-500",
    sampleLine:
      "تقرير التحليل الجنائي جاهز. جميع الحزم والبصمات موثقة في سجل التدقيق والمناعة المكتسبة.",
    voiceName: "Kore",
    tone: "forensic",
    style: "analyst",
    voicePitch: 0.95,
    speechRate: 1.0,
    model: "gemini-3.8-flash-tts",
  },
];
