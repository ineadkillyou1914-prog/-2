import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Camera,
  Check,
  Clock,
  Copy,
  Cpu,
  Database,
  Eye,
  Film,
  Image as ImageIcon,
  Link2,
  Lock,
  MessageSquare,
  Phone,
  Plus,
  QrCode,
  RotateCcw,
  ScanLine,
  Settings,
  Shield,
  Sliders,
  Trash2,
  Type,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  AccentPreset,
  AppearanceConfig,
  BubbleStyle,
  CallRecord,
  ChatBackgroundPreset,
  ChatMessage,
  Contact,
  ContactRequest,
  DisguiseMode,
  FontChoice,
  GroupInvite,
  GroupPrivacyRule,
  LockoutDuration,
  ManonAutoPatchRecord,
  ManonDefensiveDecision,
  ManonImmuneState,
  ManonInputChannelsConfig,
  ManonVoiceConfig,
  PresenceRule,
  StealthConfig,
  StoryItem,
  ThemeMode,
  UserProfile,
} from "../../types/app";
import { PWAInstallButton } from "../pwa/PWAInstallButton";
import { DISGUISE_DEVICE_META } from "../../hooks/usePWAInstall";
import {
  APP_ICON_OPTIONS,
  getAppIconSvgDataUrl,
  getDefaultIconIdForDisguise,
  getIconOptionById,
} from "../../data/calculatorIcons";
import { APP_GALLERY_IMAGES } from "../../data/appGallery";
import { CHAT_THEMES } from "../../data/chatThemes";
import {
  ChatBackgroundPicker,
  GalleryAvatarPicker,
} from "./BackgroundAndGalleryPicker";
import { ManonSettingsSection } from "../manon/ManonSettingsSection";

interface ProfileSettingsModalProps {
  initialSection?:
    | "profile"
    | "privacy"
    | "chats"
    | "story"
    | "data"
    | "fonts"
    | "manon"
    | "app";
  userProfile: UserProfile;
  appearance: AppearanceConfig;
  stealthConfig: StealthConfig;
  contacts: Contact[];
  contactRequests: ContactRequest[];
  groupInvites?: GroupInvite[];
  messages: ChatMessage[];
  stories: StoryItem[];
  calls: CallRecord[];
  voiceConfig?: ManonVoiceConfig;
  onUpdateVoiceConfig?: React.Dispatch<React.SetStateAction<ManonVoiceConfig>>;
  inputChannels?: ManonInputChannelsConfig;
  onUpdateInputChannels?: React.Dispatch<React.SetStateAction<ManonInputChannelsConfig>>;
  immuneState?: ManonImmuneState;
  isDeveloperMode?: boolean;
  onSetDeveloperMode?: (enabled: boolean) => void;
  onRunAutoPatchWorker?: (params?: {
    targetFile?: string;
    codeSnippet?: string;
    comparisonMode?: "weekly_github" | "side_task" | "manual";
    memoryIsolation?: boolean;
  }) => Promise<{ patch: ManonAutoPatchRecord; githubComparisonSummary: string }>;
  onLogDefensiveDecision?: (
    decision: Omit<ManonDefensiveDecision, "id" | "timestamp">
  ) => void;
  onOpenFullManonConsole?: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  onUpdateAppearance: (next: AppearanceConfig) => void;
  onUpdateStealth: (next: StealthConfig) => void;
  onApproveRequest: (reqId: string) => void;
  onDeclineRequest: (reqId: string) => void;
  onApproveGroupInvite?: (inviteId: string) => void;
  onDeclineGroupInvite?: (inviteId: string) => void;
  onAddByTokenOrUsername: (
    method: "qr" | "barcode" | "invite_link" | "username",
    value: string
  ) => string;
  onCreateEphemeralRoom: (title: string, minutes: number) => void;
  onJumpToChat: (contactId: string) => void;
  onSimulate24hExpiry: () => void;
  onCreateTextStory: (caption: string) => void;
  onCreateImageStoryClick: () => void;
  onOpenStoryEditor?: (initialKind?: "text" | "image" | "video") => void;
  onDeleteStory?: (storyId: string) => void;
  onReplyToStory: (cid: string, caption: string, replyText: string) => void;
  onUpdateContact?: (updated: Contact) => void;
  onLockVaultNow: () => void;
  onClose: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  initialSection = "profile",
  userProfile,
  appearance,
  stealthConfig,
  contacts,
  contactRequests,
  groupInvites = [],
  messages,
  stories,
  calls,
  voiceConfig,
  onUpdateVoiceConfig,
  inputChannels,
  onUpdateInputChannels,
  immuneState,
  isDeveloperMode = false,
  onRunAutoPatchWorker,
  onLogDefensiveDecision,
  onOpenFullManonConsole,
  onUpdateProfile,
  onUpdateAppearance,
  onUpdateStealth,
  onApproveRequest,
  onDeclineRequest,
  onApproveGroupInvite,
  onDeclineGroupInvite,
  onAddByTokenOrUsername,
  onCreateEphemeralRoom,
  onJumpToChat,
  onSimulate24hExpiry,
  onCreateTextStory,
  onCreateImageStoryClick,
  onOpenStoryEditor,
  onDeleteStory,
  onReplyToStory,
  onUpdateContact,
  onLockVaultNow,
  onClose,
}) => {
  const [section, setSection] = useState(
    initialSection === "manon" && !isDeveloperMode ? "profile" : initialSection
  );
  const [themeTargetId, setThemeTargetId] = useState<"global" | string>("global");
  const [iconFilter, setIconFilter] = useState<"all" | "calculator" | "other">("all");

  // Editable Profile state
  const [nameInput, setNameInput] = useState(userProfile.name);
  const [nicknameInput, setNicknameInput] = useState(userProfile.nickname);
  const [usernameInput, setUsernameInput] = useState(userProfile.username);
  const [bioInput, setBioInput] = useState(userProfile.bio);
  const [whoCanSee, setWhoCanSee] = useState<PresenceRule>(userProfile.whoCanSeeMe);
  const [whoCanAddGroups, setWhoCanAddGroups] = useState<GroupPrivacyRule>(
    userProfile.whoCanAddToGroups ?? "contacts"
  );
  const [avatarPreview, setAvatarPreview] = useState(userProfile.avatar);
  const [showAvatarGallery, setShowAvatarGallery] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  // Add contact form inside Privacy & Security
  const [connectMethod, setConnectMethod] = useState<
    "username" | "qr" | "barcode" | "invite_link"
  >("username");
  const [connectInput, setConnectInput] = useState("");
  const [connectFeedback, setConnectFeedback] = useState<string | null>(null);

  // Secret code editor
  const [secretInput, setSecretInput] = useState(stealthConfig.secretCode);
  const [secretToast, setSecretToast] = useState<string | null>(null);

  // Ephemeral Room creator
  const [roomTitle, setRoomTitle] = useState("");
  const [roomMinutes, setRoomMinutes] = useState(30);

  useEffect(() => {
    const qrPayload = `ZILL:KEY:${usernameInput.replace("@", "")}:ED25519:9A4C72E1B8`;
    QRCode.toDataURL(qrPayload, {
      width: 200,
      margin: 2,
      color: { dark: "#0F172A", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [usernameInput]);

  const copyText = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarPreview(reader.result);
        onUpdateProfile({
          ...userProfile,
          avatar: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedUser = usernameInput.trim().startsWith("@")
      ? usernameInput.trim()
      : `@${usernameInput.trim()}`;
    onUpdateProfile({
      ...userProfile,
      name: nameInput.trim() || userProfile.name,
      nickname: nicknameInput.trim() || userProfile.nickname,
      username: formattedUser || userProfile.username,
      bio: bioInput.trim(),
      avatar: avatarPreview,
      whoCanSeeMe: whoCanSee,
      whoCanAddToGroups: whoCanAddGroups,
      qrPayload: `ZILL:KEY:${formattedUser.replace("@", "")}:NODE:9A4C72E1B8`,
    });
    setUsernameInput(formattedUser);
    setProfileSavedMsg("تم حفظ بيانات البروفايل والخصوصية بنجاح");
    setTimeout(() => setProfileSavedMsg(null), 2000);
  };

  const saveSecretCode = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = secretInput
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .trim();
    if (!/^\d{4}$/.test(normalized)) {
      setSecretToast("يرجى إدخال رمز سري مكوّن من 4 أرقام فقط");
      return;
    }
    setSecretInput(normalized);
    onUpdateStealth({
      ...stealthConfig,
      isSecretConfigured: true,
      secretCode: normalized,
    });
    setSecretToast("تم تحديث الرمز السري بنجاح");
    setTimeout(() => setSecretToast(null), 2000);
  };

  const barcodeBars = userProfile.barcodeValue.split("").map((ch, idx) => ({
    width: ((ch.charCodeAt(0) + idx) % 3) + 1,
    gap: ((ch.charCodeAt(0) * 2) % 3) + 1,
  }));

  const navItems: {
    id: "profile" | "story" | "privacy" | "chats" | "data" | "fonts" | "manon" | "app";
    label: string;
    icon: typeof Camera;
  }[] = [
    { id: "profile", label: "البروفايل ومشاركة الكود", icon: Camera },
    { id: "story", label: "القصة", icon: Film },
    { id: "privacy", label: "الخصوصية والأمان", icon: Shield },
    { id: "chats", label: "الدردشات (كل المحادثات)", icon: MessageSquare },
    { id: "data", label: "سجل المكالمات", icon: Database },
    { id: "fonts", label: "الخطوط", icon: Type },
    ...(isDeveloperMode
      ? [{ id: "manon" as const, label: "منون (Manon)", icon: Cpu }]
      : []),
    { id: "app", label: "إعدادات التطبيق", icon: Settings },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-4xl h-[100dvh] sm:h-[88vh] sm:rounded-3xl bg-white dark:bg-[#0E131D] text-slate-900 dark:text-slate-100 border-0 sm:border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col md:flex-row overflow-hidden">
        {/* Vertical Section Menu */}
        <aside className="w-full md:w-64 border-b md:border-b-0 md:border-l border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B0F17] p-4 flex flex-col justify-between gap-4 shrink-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={avatarPreview}
                  alt={userProfile.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{userProfile.name}</div>
                  <div className="text-[11px] text-sky-500 font-mono-tabular truncate">
                    {userProfile.username}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="md:hidden min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center bg-slate-200 dark:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors ${
                    section === item.id
                      ? "bg-sky-600 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <button
            type="button"
            onClick={onLockVaultNow}
            className="hidden md:flex w-full min-h-[40px] rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-medium items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>قفل والعودة للتخفي</span>
          </button>
        </aside>

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="hidden md:flex px-6 h-14 border-b border-slate-100 dark:border-slate-800 items-center justify-between shrink-0">
            <h2 className="font-display text-sm font-semibold">
              {navItems.find((n) => n.id === section)?.label}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {/* SECTION 1: PROFILE, AVATAR, USERNAME, WHO CAN SEE ME & SHARE CODE */}
            {section === "profile" && (
              <div className="space-y-6">
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800">
                    <div className="relative">
                      <img
                        src={avatarPreview}
                        alt={nameInput}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-full object-cover border-2 border-sky-500/50"
                      />
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        title="تغيير صورة البروفايل"
                        className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-sky-600 hover:bg-sky-500 text-white flex items-center justify-center shadow-lg"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </div>
                    <div className="flex-1 text-center sm:text-right space-y-1.5">
                      <div className="font-display text-base font-semibold">
                        {nameInput || userProfile.name}
                      </div>
                      <div className="text-xs text-sky-500 font-mono-tabular">
                        {usernameInput || userProfile.username}
                      </div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => avatarInputRef.current?.click()}
                          className="text-xs px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:text-sky-500"
                        >
                          من الاستوديو
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAvatarGallery((v) => !v)}
                          className="text-xs px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-500 hover:bg-sky-500/25"
                        >
                          {showAvatarGallery
                            ? "إخفاء معرض الصور"
                            : `من صور التطبيق (${APP_GALLERY_IMAGES.length} صورة)`}
                        </button>
                      </div>
                    </div>
                  </div>

                  {showAvatarGallery && (
                    <GalleryAvatarPicker
                      selectedUrl={avatarPreview}
                      onSelectUrl={(url) => {
                        setAvatarPreview(url);
                        onUpdateProfile({ ...userProfile, avatar: url });
                      }}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400">الاسم الظاهر</label>
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400">
                        اسم المستخدم (@Username)
                      </label>
                      <input
                        type="text"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        dir="ltr"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-mono-tabular focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400">الكنية العامة</label>
                      <input
                        type="text"
                        value={nicknameInput}
                        onChange={(e) => setNicknameInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400">من يستطيع رؤيتك؟</label>
                      <select
                        value={whoCanSee}
                        onChange={(e) => setWhoCanSee(e.target.value as PresenceRule)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"
                      >
                        <option value="everyone">الجميع (عبر الرابط أو QR)</option>
                        <option value="contacts">جهات الاتصال الموثقة فقط</option>
                        <option value="nobody">مخفي تماماً (لا أحد)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-sky-500" />
                      <span>من يمكنه إضافتك إلى المجموعات (الجروبات)؟</span>
                    </label>
                    <select
                      value={whoCanAddGroups}
                      onChange={(e) =>
                        setWhoCanAddGroups(e.target.value as GroupPrivacyRule)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"
                    >
                      <option value="everyone">الجميع</option>
                      <option value="contacts">جهات الاتصال الخاصة بي فقط</option>
                      <option value="approval_required">بموافقتي المسبقة فقط</option>
                      <option value="nobody">لا أحد (منع الإضافة للجروبات)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">المعلومات / النبذة</label>
                    <input
                      type="text"
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  {profileSavedMsg && (
                    <div className="text-xs text-emerald-500">{profileSavedMsg}</div>
                  )}

                  <button
                    type="submit"
                    className="min-h-[42px] px-6 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
                  >
                    حفظ تعديلات البروفايل
                  </button>
                </form>

                {/* Share Code, QR, Barcode & Invite Link inside Profile */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">مشاركة الكود وبطاقة التواصل</h3>
                    <span className="text-[11px] text-slate-400 font-mono-tabular">
                      {usernameInput || userProfile.username}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="w-36 h-36 rounded-2xl bg-white p-2 border border-slate-200 shrink-0">
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt="QR"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <QrCode className="w-10 h-10 text-slate-400 m-auto" />
                      )}
                    </div>

                    <div className="flex-1 space-y-3 w-full">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => copyText("link", userProfile.inviteLink)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1.5"
                        >
                          {copiedKey === "link" ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Link2 className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {copiedKey === "link" ? "تم النسخ" : "مشاركة رابط الدعوة"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText("qr", userProfile.qrPayload)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium flex items-center gap-1.5"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>
                            {copiedKey === "qr" ? "تم نسخ QR" : "نسخ كود QR"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText("user", usernameInput)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>
                            {copiedKey === "user" ? "تم النسخ" : "نسخ المعرف"}
                          </span>
                        </button>
                      </div>

                      <div className="p-3 rounded-xl bg-white flex flex-col items-center gap-1">
                        <svg className="h-9 w-full max-w-[200px]" viewBox="0 0 220 40">
                          {(() => {
                            let x = 8;
                            return barcodeBars.map((b, i) => {
                              const rect = (
                                <rect
                                  key={i}
                                  x={x}
                                  y={2}
                                  width={b.width * 2}
                                  height={36}
                                  fill="#0F172A"
                                />
                              );
                              x += b.width * 2 + b.gap * 2;
                              return rect;
                            });
                          })()}
                        </svg>
                        <span className="text-[10px] font-mono-tabular text-slate-600">
                          {userProfile.barcodeValue}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: PRIVACY & SECURITY (1-10 attempts, disguise, stealth read, private add) */}
            {section === "privacy" && (
              <div className="space-y-6">
                {/* Disguise Mode */}
                <div className="space-y-2.5">
                  <div>
                    <label className="text-xs font-semibold text-slate-400">
                      تحويل الأداة المخفية (واجهة التخفي الظاهرية)
                    </label>
                    <p className="text-[11px] text-slate-400/80 mt-0.5">
                      يمكن التبديل بين الأدوات المخفية حصرياً من هنا، وتعمل كل أداة بشكل طبيعي تماماً
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: "calculator", label: "آلة حاسبة علمية" },
                        { id: "notes", label: "مفكرة ملاحظات" },
                        { id: "converter", label: "طقس ومحول قياسات" },
                        { id: "pdf", label: "محرر ومحوّل PDF" },
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() =>
                          onUpdateStealth({
                            ...stealthConfig,
                            disguise: d.id as DisguiseMode,
                          })
                        }
                        className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium ${
                          stealthConfig.disguise === d.id
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 text-slate-500"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Change Secret Code */}
                <form onSubmit={saveSecretCode} className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400">
                    تغيير مفتاح الدخول السري (4 أرقام فقط)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={secretInput}
                      onChange={(e) => setSecretInput(e.target.value)}
                      placeholder="4 أرقام، مثال: 2580"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono-tabular text-sm focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="submit"
                      className="px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
                    >
                      تحديث المفتاح
                    </button>
                  </div>
                  {secretToast && (
                    <p className="text-xs text-emerald-500">{secretToast}</p>
                  )}
                </form>

                {/* Attempts Counter 1..10 & Lockout Duration */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Sliders className="w-4 h-4 text-sky-500" />
                      <span>عداد المحاولات الخاطئة (من 1 إلى 10)</span>
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-sky-500">
                      {stealthConfig.maxAttempts} محاولات
                    </span>
                  </div>

                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() =>
                          onUpdateStealth({ ...stealthConfig, maxAttempts: num })
                        }
                        className={`h-9 rounded-lg font-mono-tabular text-xs font-semibold transition-colors ${
                          stealthConfig.maxAttempts === num
                            ? "bg-sky-600 text-white"
                            : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">
                      مدة القفل الصامت عند تجاوز الحد
                    </label>
                    <select
                      value={stealthConfig.lockoutDuration}
                      onChange={(e) =>
                        onUpdateStealth({
                          ...stealthConfig,
                          lockoutDuration: e.target.value as LockoutDuration,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                    >
                      <option value="4h">4 ساعات</option>
                      <option value="6h">6 ساعات</option>
                      <option value="12h">12 ساعة</option>
                      <option value="24h">24 ساعة</option>
                      <option value="permanent">قفل دائم</option>
                    </select>
                  </div>
                </div>

                {/* Security Toggles */}
                <div className="space-y-2.5">
                  {[
                    {
                      key: "stealthReadGlobal",
                      title: "قراءة الرسائل سراً (بدون علم الآخر)",
                      desc: "قراءة جميع الرسائل دون إرسال إشعار قراءة حتى وإن كانت الميزة معطلة بينكما",
                    },
                    {
                      key: "memoryIsolation",
                      title: "عزل الذاكرة وحماية الجلسة",
                      desc: "تبديل تلقائي لمسارات الحماية في كل جلسة دون كشف أي تفاصيل",
                    },
                    {
                      key: "showDeletedMessages",
                      title: "إظهار الرسائل المحذوفة داخل المحادثات",
                      desc: "في الوضع العادي تكون معطّلة؛ فعّلها لعرض الرسائل المحذوفة داخل الدردشة مع تمييزها",
                    },
                  ].map((item) => {
                    const active = Boolean(
                      appearance[item.key as keyof AppearanceConfig]
                    );
                    return (
                      <div
                        key={item.key}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="text-sm font-medium">{item.title}</div>
                          <div className="text-xs text-slate-400">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateAppearance({
                              ...appearance,
                              [item.key]: !active,
                            })
                          }
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium shrink-0 ${
                            active
                              ? "bg-emerald-500/15 text-emerald-500"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                          }`}
                        >
                          {active ? "مفعّل" : "معطّل"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Add Contact & Mutual Approval Requests */}
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                  <h4 className="text-sm font-semibold">
                    إضافة جهة اتصال خاصة (QR / باركود / رابط / @معرف)
                  </h4>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!connectInput.trim()) return;
                    setConnectFeedback(onAddByTokenOrUsername(connectMethod, connectInput.trim()));
                    setConnectInput("");
                  }} className="space-y-3">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: "username", label: "@معرف", icon: UserPlus },
                        { id: "qr", label: "QR", icon: QrCode },
                        { id: "barcode", label: "باركود", icon: ScanLine },
                        { id: "invite_link", label: "رابط", icon: Link2 },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setConnectMethod(m.id as typeof connectMethod)}
                          className={`py-2 rounded-xl border text-xs flex items-center justify-center gap-1 ${
                            connectMethod === m.id
                              ? "border-sky-500 bg-sky-500/10 text-sky-500"
                              : "border-slate-200 dark:border-slate-800 text-slate-500"
                          }`}
                        >
                          <m.icon className="w-3.5 h-3.5" />
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={connectInput}
                        onChange={(e) => setConnectInput(e.target.value)}
                        placeholder="أدخل المعرف أو الرمز المشفر..."
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-4 rounded-xl bg-sky-600 text-white text-xs font-medium"
                      >
                        إضافة
                      </button>
                    </div>
                    {connectFeedback && (
                      <div className="text-xs text-sky-500">{connectFeedback}</div>
                    )}
                  </form>

                  {contactRequests.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-xs text-slate-400">
                        طلبات الموافقة المعلقة ({contactRequests.length})
                      </div>
                      {contactRequests.map((req) => (
                        <div
                          key={req.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-between gap-2"
                        >
                          <div className="text-xs font-medium">
                            {req.name} ({req.username})
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => onApproveRequest(req.id)}
                              className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs flex items-center gap-1"
                            >
                              <UserCheck className="w-3 h-3" />
                              موافقة
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeclineRequest(req.id)}
                              className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs"
                            >
                              رفض
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {groupInvites.length > 0 && (
                    <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-sky-500" />
                          <span>دعوات الإضافة إلى المجموعات ({groupInvites.length})</span>
                        </div>
                        <span className="text-[11px] text-sky-500">
                          السياسة:{" "}
                          {userProfile.whoCanAddToGroups === "everyone"
                            ? "الجميع"
                            : userProfile.whoCanAddToGroups === "contacts"
                            ? "جهات اتصالي فقط"
                            : userProfile.whoCanAddToGroups === "approval_required"
                            ? "بموافقتي"
                            : "ممنوع تماماً"}
                        </span>
                      </div>

                      {userProfile.whoCanAddToGroups === "nobody" ? (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500">
                          تم حجب طلبات الإضافة التلقائية للجروبات بناءً على تفضيل الخصوصية لديك (لا أحد).
                        </div>
                      ) : (
                        groupInvites.map((inv) => {
                          const blockedByContactsRule =
                            userProfile.whoCanAddToGroups === "contacts" && !inv.isKnownContact;
                          return (
                            <div
                              key={inv.id}
                              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={inv.groupAvatar}
                                  alt={inv.groupName}
                                  className="w-9 h-9 rounded-full object-cover shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold truncate">
                                    {inv.groupName} · {inv.membersCount} أعضاء
                                  </div>
                                  <div className="text-[11px] text-slate-400 truncate">
                                    دعوة من {inv.invitedByName} ({inv.invitedByUsername})
                                    {blockedByContactsRule && " · خارج جهات اتصالك"}
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-1.5 shrink-0">
                                {!blockedByContactsRule && onApproveGroupInvite && (
                                  <button
                                    type="button"
                                    onClick={() => onApproveGroupInvite(inv.id)}
                                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium"
                                  >
                                    انضمام
                                  </button>
                                )}
                                {onDeclineGroupInvite && (
                                  <button
                                    type="button"
                                    onClick={() => onDeclineGroupInvite(inv.id)}
                                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs"
                                  >
                                    {blockedByContactsRule ? "حجب تلقائي" : "رفض"}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SECTION 3: CHATS GLOBAL SETTINGS (11 Themes, 25 App Photos + Studio Video/Image Backgrounds, 9 Bubble Styles, 10 Accents) */}
            {section === "chats" && (
              <div className="space-y-6">
                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-slate-400">
                    الثيم والنمط العام للتطبيق (11 نمطاً)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: "dark", label: "ليلي عميق", swatch: "bg-[#090C12]" },
                        { id: "midnight", label: "أزرق ليلي", swatch: "bg-[#060B16]" },
                        { id: "charcoal", label: "فحمي هادئ", swatch: "bg-[#14161A]" },
                        { id: "emerald-night", label: "ليل زمردي", swatch: "bg-[#061612]" },
                        { id: "violet-dusk", label: "غسق بنفسجي", swatch: "bg-[#120B1E]" },
                        { id: "amber-obsidian", label: "كهرمان داكن", swatch: "bg-[#161009]" },
                        { id: "rosewood", label: "خشب الورد", swatch: "bg-[#1A0D13]" },
                        { id: "light", label: "نهاري ناصع", swatch: "bg-slate-100" },
                        { id: "arctic-mist", label: "ضباب قطبي", swatch: "bg-sky-50" },
                        { id: "sepia-paper", label: "ورق دافئ", swatch: "bg-[#F5EFE2]" },
                        { id: "auto", label: "تلقائي (النظام)", swatch: "bg-gradient-to-r from-slate-200 to-slate-900" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ ...appearance, theme: t.id as ThemeMode })
                        }
                        className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                          appearance.theme === t.id
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 text-slate-500"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border border-slate-400/30 shrink-0 ${t.swatch}`}
                        />
                        <span className="truncate">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-slate-400">
                    سمة فقاعات الرسائل (9 أنماط)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { id: "smooth", label: "سلس ناعم" },
                        { id: "flat", label: "مسطح بسيط" },
                        { id: "minimal", label: "مينيمل خفيف" },
                        { id: "glass", label: "زجاجي شفاف" },
                        { id: "outline", label: "إطار هندسي" },
                        { id: "compact", label: "مدمج أنيق" },
                        { id: "neon-edge", label: "حافة مضيئة" },
                        { id: "soft-pill", label: "انسيابي ناعم" },
                        { id: "monolith", label: "أحادي صلب" },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            ...appearance,
                            bubbleStyle: b.id as BubbleStyle,
                          })
                        }
                        className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium ${
                          appearance.bubbleStyle === b.id
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 text-slate-500"
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-400">
                      مكتبة ثيمات وخلفيات المحادثات ({CHAT_THEMES.length} ثيم · أنمي · هيلو كيتي · فتيات القوة · رومنسي · مهيب · بسيط · واقعي)
                    </label>
                  </div>

                  {onUpdateContact && contacts.length > 0 && (
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">
                        تطبيق الثيم والخلفية على:
                      </div>
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        <button
                          type="button"
                          onClick={() => setThemeTargetId("global")}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                            themeTargetId === "global"
                              ? "bg-sky-600 text-white"
                              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                          }`}
                        >
                          الافتراضي (كل المحادثات)
                        </button>
                        {contacts.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setThemeTargetId(c.id)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                              themeTargetId === c.id
                                ? "bg-sky-600 text-white"
                                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                            }`}
                          >
                            <img
                              src={c.avatar}
                              alt={c.name}
                              className="w-4 h-4 rounded-full object-cover"
                            />
                            <span>{c.nickname || c.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(() => {
                    const targetContact =
                      themeTargetId !== "global"
                        ? contacts.find((c) => c.id === themeTargetId) ?? null
                        : null;
                    const handleToggleFavorite = (themeId: string) => {
                      const current = appearance.favoriteThemeIds ?? [];
                      const next = current.includes(themeId)
                        ? current.filter((id) => id !== themeId)
                        : [themeId, ...current];
                      onUpdateAppearance({ ...appearance, favoriteThemeIds: next });
                    };
                    return (
                      <ChatBackgroundPicker
                        preset={
                          targetContact
                            ? targetContact.customBackground ?? "default"
                            : appearance.chatBackground
                        }
                        customMedia={
                          targetContact
                            ? targetContact.customBackgroundMedia ?? null
                            : appearance.customBackgroundMedia ?? null
                        }
                        chatThemeId={
                          targetContact
                            ? targetContact.customChatThemeId
                            : appearance.chatThemeId
                        }
                        themeOverrides={
                          targetContact
                            ? targetContact.customThemeOverrides
                            : appearance.chatThemeOverrides
                        }
                        favoriteThemeIds={appearance.favoriteThemeIds}
                        defaultBubbleStyle={
                          targetContact
                            ? targetContact.customBubbleStyle ?? appearance.bubbleStyle
                            : appearance.bubbleStyle
                        }
                        previewTargetLabel={
                          targetContact
                            ? targetContact.nickname || targetContact.name
                            : "جميع المحادثات"
                        }
                        allowInheritLabel={
                          targetContact ? "إرجاع للخلفية الافتراضية" : undefined
                        }
                        onToggleFavoriteTheme={handleToggleFavorite}
                        onChangePreset={(preset) => {
                          if (targetContact && onUpdateContact) {
                            onUpdateContact({
                              ...targetContact,
                              customBackground: preset as ChatBackgroundPreset,
                              customChatThemeId: undefined,
                              customThemeOverrides: undefined,
                              customBackgroundMedia:
                                preset === "custom-media"
                                  ? targetContact.customBackgroundMedia
                                  : null,
                            });
                          } else {
                            onUpdateAppearance({
                              ...appearance,
                              chatBackground: preset as ChatBackgroundPreset,
                              chatThemeId: undefined,
                              chatThemeOverrides: undefined,
                              customBackgroundMedia:
                                preset === "custom-media"
                                  ? appearance.customBackgroundMedia
                                  : null,
                            });
                          }
                        }}
                        onChangeCustomMedia={(media) => {
                          if (targetContact && onUpdateContact) {
                            onUpdateContact({
                              ...targetContact,
                              customBackground: media ? "custom-media" : "default",
                              customChatThemeId: media
                                ? undefined
                                : targetContact.customChatThemeId,
                              customThemeOverrides: media
                                ? undefined
                                : targetContact.customThemeOverrides,
                              customBackgroundMedia: media,
                            });
                          } else {
                            onUpdateAppearance({
                              ...appearance,
                              chatBackground: media ? "custom-media" : "default",
                              chatThemeId: media ? undefined : appearance.chatThemeId,
                              chatThemeOverrides: media
                                ? undefined
                                : appearance.chatThemeOverrides,
                              customBackgroundMedia: media,
                            });
                          }
                        }}
                        onChangeChatThemeId={(themeId) => {
                          if (targetContact && onUpdateContact) {
                            onUpdateContact({
                              ...targetContact,
                              customChatThemeId: themeId,
                              customThemeOverrides: themeId
                                ? targetContact.customThemeOverrides
                                : undefined,
                              customBackground: "default",
                              customBackgroundMedia: null,
                            });
                          } else {
                            onUpdateAppearance({
                              ...appearance,
                              chatThemeId: themeId,
                              chatThemeOverrides: themeId
                                ? appearance.chatThemeOverrides
                                : undefined,
                              chatBackground: "default",
                              customBackgroundMedia: null,
                            });
                          }
                        }}
                        onApplyThemeWithOverrides={(themeId, overrides) => {
                          if (targetContact && onUpdateContact) {
                            onUpdateContact({
                              ...targetContact,
                              customChatThemeId: themeId,
                              customThemeOverrides: overrides,
                              customBackground: "default",
                              customBackgroundMedia: null,
                            });
                          } else {
                            onUpdateAppearance({
                              ...appearance,
                              chatThemeId: themeId,
                              chatThemeOverrides: overrides,
                              chatBackground: "default",
                              customBackgroundMedia: null,
                            });
                          }
                        }}
                      />
                    );
                  })()}
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-slate-400">
                    لون التمييز الأساسي (10 ألوان)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: "sapphire", label: "ياقوتي", swatch: "bg-sky-600" },
                        { id: "emerald", label: "زمردي", swatch: "bg-emerald-600" },
                        { id: "indigo", label: "نيلي", swatch: "bg-indigo-600" },
                        { id: "teal", label: "تركوازي", swatch: "bg-teal-600" },
                        { id: "violet", label: "بنفسجي", swatch: "bg-violet-600" },
                        { id: "rose", label: "وردي", swatch: "bg-pink-600" },
                        { id: "cyan", label: "سماوي", swatch: "bg-cyan-600" },
                        { id: "amber", label: "كهرماني", swatch: "bg-amber-600" },
                        { id: "crimson", label: "قرمزي", swatch: "bg-rose-600" },
                        { id: "slate", label: "أحادي", swatch: "bg-slate-600" },
                      ] as const
                    ).map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            ...appearance,
                            accent: a.id as AccentPreset,
                          })
                        }
                        className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                          appearance.accent === a.id
                            ? "border-sky-500 bg-sky-500/10"
                            : "border-slate-200 dark:border-slate-800 text-slate-500"
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-full ${a.swatch}`} />
                        <span>{a.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3B: STORY PUBLISHER & MANAGER (Moved inside Settings) */}
            {section === "story" && (
              <div className="space-y-6">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold">نشر قصة جديدة (24 ساعة)</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      انشر صوراً أو فيديوهات أو نصوصاً مع تحرير الألوان وإضافة النصوص والمنشن @ قبل النشر.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenStoryEditor) {
                          onClose();
                          onOpenStoryEditor("image");
                        } else {
                          onCreateImageStoryClick();
                        }
                      }}
                      className="min-h-[46px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center justify-center gap-2"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>قصة صورة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenStoryEditor) {
                          onClose();
                          onOpenStoryEditor("video");
                        }
                      }}
                      className="min-h-[46px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2"
                    >
                      <Film className="w-4 h-4" />
                      <span>قصة فيديو</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenStoryEditor) {
                          onClose();
                          onOpenStoryEditor("text");
                        } else {
                          onCreateTextStory("قصة جديدة");
                        }
                      }}
                      className="min-h-[46px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-2"
                    >
                      <Type className="w-4 h-4" />
                      <span>قصة نصية وألوان</span>
                    </button>
                  </div>

                  {onOpenStoryEditor && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenStoryEditor("text");
                      }}
                      className="w-full min-h-[42px] rounded-xl border border-sky-500/40 text-sky-500 hover:bg-sky-500/10 text-xs font-semibold flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>فتح محرر القصة الكامل (تعديل النص واللون والمنشن)</span>
                    </button>
                  )}
                </div>

                {/* Active & Archived Stories */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">
                      القصص الحالية والأرشيف ({stories.length})
                    </span>
                    <button
                      type="button"
                      onClick={onSimulate24hExpiry}
                      className="text-[11px] text-sky-500 hover:underline"
                    >
                      أرشفة القصص النشطة الآن
                    </button>
                  </div>

                  {stories.length === 0 ? (
                    <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-xs text-slate-400">
                      لا توجد قصص منشورة حالياً.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {stories.map((st) => (
                        <div
                          key={st.id}
                          className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={st.authorAvatar}
                              alt={st.authorName}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">
                                {st.authorName} ·{" "}
                                <span className="text-sky-500">
                                  {st.kind === "video"
                                    ? "فيديو"
                                    : st.kind === "image"
                                    ? "صورة"
                                    : "نص"}
                                </span>
                              </div>
                              <div className="text-xs text-slate-400 truncate mt-0.5">
                                {st.caption || "بدون نص"}
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                {st.archived ? "مؤرشفة" : "نشطة 24 ساعة"} · المشاهدات:{" "}
                                {st.viewsCount}
                              </div>
                            </div>
                          </div>

                          {onDeleteStory && (
                            <button
                              type="button"
                              onClick={() => onDeleteStory(st.id)}
                              title="حذف القصة"
                              className="min-h-[36px] min-w-[36px] rounded-xl text-rose-500 hover:bg-rose-500/10 flex items-center justify-center shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SECTION 4: CALL LOGS ONLY */}
            {section === "data" && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">سجل المكالمات الخاصة</div>
                    <div className="text-xs text-slate-400">
                      المستندات المتبادلة تظهر داخل ملف كل صديق، والقصص عبر الحلقات في المحادثات.
                    </div>
                  </div>
                  <Phone className="w-4 h-4 text-sky-500 shrink-0" />
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  {calls.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={c.contactAvatar}
                          alt={c.contactName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <div className="text-sm font-medium">{c.contactName}</div>
                          <div className="text-xs text-slate-400 font-mono-tabular">
                            {c.type === "video" ? "فيديو" : "صوت"} · {c.durationSec} ثانية
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 font-mono-tabular">
                        {new Date(c.timestamp).toLocaleTimeString("ar-SA", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 5: ARABIC & ENGLISH FONTS & TYPOGRAPHY */}
            {section === "fonts" && (
              <div className="space-y-6">
                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-slate-400">
                    الخطوط العربية (13 خطاً متكاملاً)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: "ibm-plex", label: "IBM Plex Sans Arabic", cls: "" },
                        { id: "readex", label: "Readex Pro (هندسي)", cls: "font-display" },
                        { id: "cairo", label: "Cairo (عصري)", cls: "font-cairo" },
                        { id: "tajawal", label: "Tajawal (ناعم)", cls: "font-tajawal" },
                        { id: "almarai", label: "Almarai (واضح)", cls: "font-almarai" },
                        { id: "amiri", label: "Amiri (كلاسيكي)", cls: "font-amiri" },
                        { id: "kufi", label: "Noto Kufi Arabic (كوفي)", cls: "font-kufi" },
                        { id: "changa", label: "Changa (جريء متوازن)", cls: "font-changa" },
                        { id: "messiri", label: "El Messiri (فني أنيق)", cls: "font-messiri" },
                        { id: "mada", label: "Mada (حداثي بسيط)", cls: "font-mada" },
                        { id: "naskh", label: "Noto Naskh Arabic (نسخ)", cls: "font-naskh" },
                        { id: "rubik", label: "Rubik (دائري حديث)", cls: "font-rubik" },
                        { id: "vazirmatn", label: "Vazirmatn (متناسق)", cls: "font-vazirmatn" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            ...appearance,
                            font: f.id as FontChoice,
                          })
                        }
                        className={`p-3.5 rounded-2xl border text-right transition-colors ${
                          appearance.font === f.id
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        <div className={`text-sm font-semibold ${f.cls}`}>
                          {f.label}
                        </div>
                        <div className={`text-xs opacity-75 mt-1 ${f.cls}`}>
                          تجربة نصية: السلام عليكم ورحمة الله وبركاته
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-slate-400">
                    الخطوط الإنجليزية (English Typography · 8 خطوط)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: "jakarta", label: "Plus Jakarta Sans", cls: "font-jakarta" },
                        { id: "outfit", label: "Outfit (Geometric)", cls: "font-outfit" },
                        { id: "dmsans", label: "DM Sans (Clean UI)", cls: "font-dmsans" },
                        { id: "manrope", label: "Manrope (Modern)", cls: "font-manrope" },
                        { id: "sora", label: "Sora (Tech Display)", cls: "font-sora" },
                        { id: "playfair", label: "Playfair Display (Editorial)", cls: "font-playfair" },
                        { id: "cormorant", label: "Cormorant Garamond (Serif)", cls: "font-cormorant" },
                        { id: "firacode", label: "Fira Code (Monospace)", cls: "font-firacode" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            ...appearance,
                            font: f.id as FontChoice,
                          })
                        }
                        className={`p-3.5 rounded-2xl border text-left transition-colors ${
                          appearance.font === f.id
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        <div dir="ltr" className={`text-sm font-semibold ${f.cls}`}>
                          {f.label}
                        </div>
                        <div dir="ltr" className={`text-xs opacity-75 mt-1 ${f.cls}`}>
                          Private messages crafted with clarity &amp; poise.
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-slate-400">
                    حجم نص الرسائل
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        { id: "sm", label: "صغير" },
                        { id: "md", label: "متوسط" },
                        { id: "lg", label: "كبير" },
                        { id: "xl", label: "كبير جداً" },
                      ] as const
                    ).map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ ...appearance, fontSize: sz.id })
                        }
                        className={`min-h-[40px] rounded-xl border text-xs font-medium ${
                          appearance.fontSize === sz.id
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 text-slate-500"
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 6: GENERAL APP SETTINGS */}
            {section === "app" && (
              <div className="space-y-6">
                {/* Stories Archive + Read Visibility Controls */}
                <div className="space-y-2.5">
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">
                        أرشفة القصص تلقائياً بعد 24 ساعة
                      </div>
                      <div className="text-xs text-slate-400">
                        نقل القصص المنتهية إلى الأرشيف المشفر بدلاً من حذفها
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateAppearance({
                          ...appearance,
                          autoArchiveStories: !appearance.autoArchiveStories,
                        })
                      }
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium shrink-0 ${
                        appearance.autoArchiveStories
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                      }`}
                    >
                      {appearance.autoArchiveStories ? "مفعّل" : "معطّل"}
                    </button>
                  </div>

                  {/* Read Visibility Controls */}
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-500">
                      <Eye className="w-4 h-4" />
                      <span>إعدادات رؤية الرسالة وإشعارات القراءة</span>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <div>
                        <div className="text-sm font-medium">
                          إظهار رؤية الرسالة (إيصالات القراءة)
                        </div>
                        <div className="text-xs text-slate-400">
                          إرسال علامة القراءة للطرف الآخر عند فتح رسالته
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            ...appearance,
                            readReceiptsEnabled: !appearance.readReceiptsEnabled,
                          })
                        }
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium shrink-0 ${
                          appearance.readReceiptsEnabled
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                        }`}
                      >
                        {appearance.readReceiptsEnabled ? "مفعّل" : "معطّل"}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <div className="text-sm font-medium">
                          رؤية الرسالة سراً (بدون علم المرسل)
                        </div>
                        <div className="text-xs text-slate-400">
                          قراءة الرسائل الواردة بالكامل دون إرسال إشعار رؤية للطرف الآخر
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            ...appearance,
                            stealthReadGlobal: !appearance.stealthReadGlobal,
                          })
                        }
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium shrink-0 ${
                          appearance.stealthReadGlobal
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                        }`}
                      >
                        {appearance.stealthReadGlobal ? "مفعّل" : "معطّل"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Custom App Name & Multi-OS App Icon Chooser */}
                {(() => {
                  const defaultMeta = DISGUISE_DEVICE_META[stealthConfig.disguise];
                  const activeIconId =
                    stealthConfig.customAppIconId ||
                    getDefaultIconIdForDisguise(stealthConfig.disguise);
                  const activeIconOpt = getIconOptionById(
                    activeIconId,
                    stealthConfig.disguise
                  );
                  const effectiveName =
                    stealthConfig.customAppName?.trim() || defaultMeta.shortName;
                  const filteredIcons = APP_ICON_OPTIONS.filter((opt) => {
                    if (iconFilter === "calculator") return opt.category === "calculator";
                    if (iconFilter === "other") return opt.category !== "calculator";
                    return true;
                  });

                  return (
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={getAppIconSvgDataUrl(activeIconId, stealthConfig.disguise)}
                            alt={effectiveName}
                            className="w-14 h-14 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">
                              اسم التطبيق وصورته:{" "}
                              <span className="text-sky-500">{effectiveName}</span>
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              {activeIconOpt.label} ·{" "}
                              <span dir="ltr" className="font-mono-tabular">
                                {activeIconOpt.osBadge}
                              </span>
                            </div>
                          </div>
                        </div>

                        {(stealthConfig.customAppName || stealthConfig.customAppIconId) && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStealth({
                                ...stealthConfig,
                                customAppName: undefined,
                                customAppIconId: undefined,
                              })
                            }
                            className="min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 hover:text-sky-500 flex items-center gap-1.5 shrink-0"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>استعادة الافتراضي</span>
                          </button>
                        )}
                      </div>

                      {/* Custom App Name Input */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-400">
                          تخصيص اسم التطبيق على الهاتف وسطح المكتب
                        </label>
                        <input
                          type="text"
                          value={stealthConfig.customAppName ?? ""}
                          onChange={(e) =>
                            onUpdateStealth({
                              ...stealthConfig,
                              customAppName: e.target.value,
                            })
                          }
                          placeholder={`الافتراضي: ${defaultMeta.shortName}`}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                        />
                      </div>

                      {/* Multi-OS Calculator & App Icons Grid */}
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-slate-400">
                            اختيار أيقونة التطبيق (جميع إصدارات الآلة الحاسبة والأجهزة)
                          </label>
                          <div className="flex items-center gap-1">
                            {[
                              { id: "all", label: `الكل (${APP_ICON_OPTIONS.length})` },
                              { id: "calculator", label: "الآلات الحاسبة (12)" },
                              { id: "other", label: "أخرى (4)" },
                            ].map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() =>
                                  setIconFilter(tab.id as "all" | "calculator" | "other")
                                }
                                className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-medium transition-colors ${
                                  iconFilter === tab.id
                                    ? "bg-sky-600 text-white"
                                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto p-1">
                          {filteredIcons.map((opt) => {
                            const selected = activeIconId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  onUpdateStealth({
                                    ...stealthConfig,
                                    customAppIconId: opt.id,
                                  })
                                }
                                className={`p-2.5 rounded-2xl border text-right flex flex-col items-center gap-2 transition-all ${
                                  selected
                                    ? "border-sky-500 bg-sky-500/10 ring-1 ring-sky-500/40"
                                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-700"
                                }`}
                              >
                                <img
                                  src={getAppIconSvgDataUrl(opt.id, stealthConfig.disguise)}
                                  alt={opt.label}
                                  className="w-12 h-12 rounded-2xl shadow-sm"
                                />
                                <div className="w-full text-center space-y-0.5">
                                  <div className="text-[11px] font-semibold truncate">
                                    {opt.label}
                                  </div>
                                  <div
                                    dir="ltr"
                                    className="text-[10px] text-slate-400 font-mono-tabular truncate"
                                  >
                                    {opt.osBadge}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <PWAInstallButton
                          disguise={stealthConfig.disguise}
                          customName={stealthConfig.customAppName}
                          customIconId={activeIconId}
                        />
                        <span className="text-[11px] text-slate-400">
                          متوافق مع iPhone و Android و Windows و macOS
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Contact Registration directly inside Settings */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <UserPlus className="w-4 h-4 text-sky-500" />
                    <span>تسجيل جهة اتصال جديدة</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    أضف جهة اتصال عبر المعرف @ أو رمز QR أو الباركود أو رابط الدعوة الخاص.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!connectInput.trim()) return;
                      setConnectFeedback(
                        onAddByTokenOrUsername(connectMethod, connectInput.trim())
                      );
                      setConnectInput("");
                    }}
                    className="space-y-3"
                  >
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: "username", label: "@معرف", icon: UserPlus },
                        { id: "qr", label: "QR", icon: QrCode },
                        { id: "barcode", label: "باركود", icon: ScanLine },
                        { id: "invite_link", label: "رابط", icon: Link2 },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setConnectMethod(m.id as typeof connectMethod)}
                          className={`min-h-[38px] py-2 rounded-xl border text-xs flex items-center justify-center gap-1 ${
                            connectMethod === m.id
                              ? "border-sky-500 bg-sky-500/10 text-sky-500"
                              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500"
                          }`}
                        >
                          <m.icon className="w-3.5 h-3.5" />
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={connectInput}
                        onChange={(e) => setConnectInput(e.target.value)}
                        placeholder="أدخل المعرف أو الرمز أو الرابط..."
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
                      >
                        تسجيل
                      </button>
                    </div>
                    {connectFeedback && (
                      <div className="text-xs text-sky-500">{connectFeedback}</div>
                    )}
                  </form>
                </div>

                {/* Ephemeral Room Creator with Extended Time Options */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Clock className="w-4 h-4 text-sky-500" />
                    <span>إنشاء غرفة دردشة مؤقتة</span>
                  </div>
                  <input
                    type="text"
                    value={roomTitle}
                    onChange={(e) => setRoomTitle(e.target.value)}
                    placeholder="اسم الغرفة المؤقتة..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                  />
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <select
                      value={roomMinutes}
                      onChange={(e) => setRoomMinutes(Number(e.target.value))}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <option value={5}>5 دقائق</option>
                      <option value={15}>15 دقيقة</option>
                      <option value={30}>30 دقيقة</option>
                      <option value={60}>ساعة واحدة</option>
                      <option value={180}>3 ساعات</option>
                      <option value={360}>6 ساعات</option>
                      <option value={720}>12 ساعة</option>
                      <option value={1440}>24 ساعة (يوم كامل)</option>
                      <option value={4320}>3 أيام</option>
                      <option value={10080}>أسبوع واحد (7 أيام)</option>
                      <option value={43200}>شهر كامل (30 يوماً)</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!roomTitle.trim()) return;
                        onCreateEphemeralRoom(roomTitle.trim(), roomMinutes);
                        setRoomTitle("");
                        onClose();
                      }}
                      className="flex-1 min-h-[42px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
                    >
                      إنشاء الغرفة
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 7: MANON SETTINGS, INPUT CHANNELS, VOICE PERSONAS & DEFENSIVE DASHBOARD (Developer Mode Only) */}
            {isDeveloperMode &&
              section === "manon" &&
              voiceConfig &&
              onUpdateVoiceConfig &&
              inputChannels &&
              onUpdateInputChannels &&
              immuneState &&
              onRunAutoPatchWorker &&
              onLogDefensiveDecision && (
                <ManonSettingsSection
                  voiceConfig={voiceConfig}
                  onUpdateVoiceConfig={onUpdateVoiceConfig}
                  inputChannels={inputChannels}
                  onUpdateInputChannels={onUpdateInputChannels}
                  immuneState={immuneState}
                  memoryIsolationEnabled={appearance.memoryIsolation}
                  onRunAutoPatchWorker={onRunAutoPatchWorker}
                  onLogDefensiveDecision={onLogDefensiveDecision}
                  onOpenFullManonConsole={() => {
                    onClose();
                    onOpenFullManonConsole?.();
                  }}
                />
              )}
          </div>
        </div>
      </div>
    </div>
  );
};
