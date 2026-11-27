import {
  AppearanceConfig,
  CallRecord,
  ChatMessage,
  Contact,
  ContactRequest,
  GifCardData,
  GroupInvite,
  StealthConfig,
  StoryItem,
  TempNote,
  UserProfile,
} from "../types/app";
import { APP_GALLERY_IMAGES } from "./appGallery";

export const INITIAL_USER_PROFILE: UserProfile = {
  id: "me",
  name: "عمر المنصور",
  nickname: "أبو زيد",
  username: "@omar.zill",
  avatar: "/src/assets/images/avatar_user_self_1795383945089.jpg",
  bio: "تواصل خاص وآمن",
  whoCanSeeMe: "contacts",
  whoCanAddToGroups: "contacts",
  inviteLink: "https://zill.vault/inv/88F3-K92M-X19P",
  qrPayload: "ZILL:KEY:omar.zill:NODE:9A4C72E1B8",
  barcodeValue: "ZILL-7392-8810-4429",
  fingerprint: "9A4C 72E1 B804 5D19 3F22 C810",
};

export const DEFAULT_STEALTH_CONFIG: StealthConfig = {
  isSecretConfigured: false,
  disguise: "calculator",
  secretCode: "",
  maxAttempts: 3,
  lockoutDuration: "4h",
  failedAttempts: 0,
  lockedUntil: null,
  intrusionLogs: [],
};

export const DEFAULT_APPEARANCE: AppearanceConfig = {
  theme: "dark",
  bubbleStyle: "smooth",
  chatBackground: "default",
  customBackgroundMedia: null,
  favoriteThemeIds: [],
  accent: "sapphire",
  font: "ibm-plex",
  fontSize: "md",
  memoryIsolation: true,
  readReceiptsEnabled: false,
  stealthReadGlobal: true,
  autoArchiveStories: true,
  showDeletedMessages: false,
};

const now = Date.now();
const sec = 1000;
const min = 60 * sec;
const hour = 60 * min;

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: "c-self",
    name: "النفس / الرسائل المحفوظة",
    nickname: "النفس · الرسائل المحفوظة",
    myNicknameInChat: "مفكرتي الخاصة",
    username: "@saved.vault",
    avatar: "/src/assets/images/avatar_user_self_1795383945089.jpg",
    bio: "مساحة مشفرة لحفظ الملاحظات والروابط والملفات والرسائل الذاتية",
    status: "online",
    lastSeen: now,
    verifiedFingerprint: "9A4C 72E1 B804 5D19 3F22 C810",
    inviteCode: "SELF-VAULT",
    presenceVisibility: "hide",
    isPinned: true,
    isSelfChat: true,
    unreadCount: 0,
    stealthReadMode: true,
  },
];

export const INITIAL_GROUP_INVITES: GroupInvite[] = [];

export const INITIAL_CONTACT_REQUESTS: ContactRequest[] = [];

export const INITIAL_MESSAGES: ChatMessage[] = [];

export const INITIAL_STORIES: StoryItem[] = [];

export const INITIAL_TEMP_NOTES: TempNote[] = [];

export const INITIAL_CALLS: CallRecord[] = [];

export const INTERACTIVE_GIFTS = [
  { id: "g-prism", title: "منشور كريستالي", symbol: "◈" },
  { id: "g-shield", title: "درع الثقة", symbol: "❖" },
  { id: "g-star", title: "نجمة القطب", symbol: "✦" },
  { id: "g-cipher", title: "مفتاح ذهبي", symbol: "⚷" },
];

export const STICKER_PACK = [
  { id: "stk-1", label: "موافق تماماً", symbol: "✅", tone: "emerald" },
  { id: "stk-2", label: "مشفّر ومؤمّن", symbol: "🛡️", tone: "sky" },
  { id: "stk-3", label: "قيد المراجعة", symbol: "⏳", tone: "amber" },
  { id: "stk-4", label: "عمل متقن", symbol: "🌟", tone: "indigo" },
  { id: "stk-5", label: "تحية طيبة", symbol: "👋", tone: "teal" },
  { id: "stk-6", label: "سرّي للغاية", symbol: "🔐", tone: "rose" },
  { id: "stk-7", label: "فكرة ذكية", symbol: "💡", tone: "amber" },
  { id: "stk-8", label: "إطلاق سريع", symbol: "🚀", tone: "sky" },
];

export const ANIMATED_GIFS: GifCardData[] = [
  { id: "gif-1", title: "تصفيق وتشجيع", symbol: "👏", animType: "bounce", palette: "from-sky-600 to-indigo-700" },
  { id: "gif-2", title: "حماس واشتعال", symbol: "🔥", animType: "pulse", palette: "from-amber-600 to-rose-600" },
  { id: "gif-3", title: "ضحك وتفاعل", symbol: "😂", animType: "bounce", palette: "from-emerald-600 to-teal-700" },
  { id: "gif-4", title: "تشفير مفعّل", symbol: "🔐", animType: "float", palette: "from-slate-800 to-sky-900" },
  { id: "gif-5", title: "طاقة وتألق", symbol: "✨", animType: "spin", palette: "from-indigo-600 to-sky-600" },
  { id: "gif-6", title: "مفاجأة سريعة", symbol: "⚡", animType: "pulse", palette: "from-amber-500 to-orange-600" },
  { id: "gif-7", title: "تقدير وامتنان", symbol: "❤️", animType: "pulse", palette: "from-rose-600 to-pink-700" },
  { id: "gif-8", title: "قيد التفكير", symbol: "🤔", animType: "float", palette: "from-slate-700 to-slate-900" },
];

export const EMOJI_CATEGORIES: Array<{ label: string; emojis: string[] }> = [
  {
    label: "الوجوه والمشاعر",
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "🙃", "😉", "😊",
      "😇", "🥰", "😍", "🤩", "😘", "😗", "😋", "😛", "😜", "🤪", "🤨", "🧐",
      "🤓", "😎", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "😣", "😖",
      "😫", "😩", "🥺", "😢", "😭", "😤", "😠", "😡", "🤯", "😳", "🥵", "🥶",
      "😱", "😨", "😰", "🤔", "🤫", "🤭", "🫡", "🤐", "😴", "🤧", "😷",
    ],
  },
  {
    label: "الإيماءات والأيدي",
    emojis: [
      "👍", "👎", "👌", "🤌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉",
      "👆", "👇", "☝️", "✋", "🤚", "🖐️", "🖖", "👋", "🤝", "👏", "🙌", "🫶",
      "🙏", "✍️", "💪",
    ],
  },
  {
    label: "القلوب والرموز",
    emojis: [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❤️‍🔥", "💖",
      "✨", "🌟", "⭐", "🔥", "⚡", "💥", "💫", "✅", "❌", "⚠️", "🔒", "🔓",
      "🔑", "🛡️", "💎", "🎯", "🏆", "🎉", "🎊",
    ],
  },
  {
    label: "الأشياء والعمل",
    emojis: [
      "📱", "💻", "⌨️", "🖥️", "📷", "🎥", "🎙️", "🎧", "📡", "🔋", "💡", "📄",
      "📁", "📌", "📎", "✂️", "🔍", "⏰", "📅", "🚀", "🛸", "☕", "🌙", "☀️",
    ],
  },
];
