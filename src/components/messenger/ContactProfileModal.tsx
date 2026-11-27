import React, { useState } from "react";
import {
  Ban,
  Bookmark,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  ImageOff,
  KeyRound,
  Lock,
  Mic,
  MicOff,
  Palette,
  Phone,
  Shield,
  Smile,
  User,
  UserMinus,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import { APP_GALLERY_IMAGES } from "../../data/appGallery";
import { CHAT_THEMES, ChatThemeDefinition } from "../../data/chatThemes";
import {
  BubbleStyle,
  CallRecord,
  ChatBackgroundPreset,
  ChatMessage,
  Contact,
} from "../../types/app";
import {
  ChatBackgroundPicker,
  GalleryAvatarPicker,
} from "./BackgroundAndGalleryPicker";
import { ThemeLivePreviewModal } from "./ThemeLivePreviewModal";

interface ContactProfileModalProps {
  contact: Contact;
  allContacts?: Contact[];
  messages: ChatMessage[];
  calls: CallRecord[];
  favoriteThemeIds?: string[];
  onToggleFavoriteTheme?: (themeId: string) => void;
  defaultBubbleStyle?: BubbleStyle;
  onUpdateContact: (updated: Contact) => void;
  onStartCall: (type: "voice" | "video") => void;
  onClose: () => void;
}

export const ContactProfileModal: React.FC<ContactProfileModalProps> = ({
  contact,
  allContacts = [],
  messages,
  calls,
  favoriteThemeIds,
  onToggleFavoriteTheme,
  defaultBubbleStyle = "smooth",
  onUpdateContact,
  onStartCall,
  onClose,
}) => {
  const [tab, setTab] = useState<"info" | "members" | "docs" | "appearance" | "privacy">("info");
  const [mediaFilter, setMediaFilter] = useState<"all" | "media" | "files">("all");
  const [friendNick, setFriendNick] = useState(contact.nickname);
  const [myNick, setMyNick] = useState(contact.myNicknameInChat ?? "");
  const [groupTitle, setGroupTitle] = useState(contact.name);
  const [groupDesc, setGroupDesc] = useState(contact.groupDescription ?? "");
  const [groupUsername, setGroupUsername] = useState(contact.username);
  const [copiedGroupId, setCopiedGroupId] = useState(false);
  const [showGroupAvatarPicker, setShowGroupAvatarPicker] = useState(false);
  const [isHidden, setIsHidden] = useState(Boolean(contact.isHidden));
  const [hiddenCode, setHiddenCode] = useState(contact.hiddenPasscode ?? "");
  const [stealthRead, setStealthRead] = useState(Boolean(contact.stealthReadMode));
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [docNotice, setDocNotice] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [previewTheme, setPreviewTheme] = useState<ChatThemeDefinition | null>(null);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberHandle, setNewMemberHandle] = useState("");

  const contactMessages = messages.filter(
    (m) =>
      m.contactId === contact.id &&
      m.deletedScope !== "me" &&
      m.deletedScope !== "everyone"
  );

  // Strictly items sent by THIS friend (m.sender === "them"), or by "me" if viewing Self-Chat
  const senderFilter = (m: ChatMessage) =>
    contact.isSelfChat ? m.sender === "me" : m.sender === "them";

  const senderMediaAndDocs = contactMessages.filter(
    (m) =>
      senderFilter(m) &&
      (m.kind === "image" ||
        m.kind === "video" ||
        m.kind === "audio" ||
        m.kind === "file")
  );
  const senderMediaCount = senderMediaAndDocs.filter(
    (m) => m.kind === "image" || m.kind === "video" || m.kind === "audio"
  ).length;
  const senderFilesCount = senderMediaAndDocs.filter((m) => m.kind === "file").length;

  const filteredSenderItems = senderMediaAndDocs.filter((m) => {
    if (mediaFilter === "media") {
      return m.kind === "image" || m.kind === "video" || m.kind === "audio";
    }
    if (mediaFilter === "files") {
      return m.kind === "file";
    }
    return true;
  });

  const starredMessages = contactMessages.filter((m) => m.starred);
  const contactCalls = calls.filter((c) => c.contactId === contact.id);

  const handleDownloadSenderItem = (msg: ChatMessage) => {
    const name = msg.attachment?.name || `document_${msg.id}.txt`;
    const url = msg.attachment?.url || "";
    if (url.startsWith("blob:") || url.startsWith("data:") || url.startsWith("http") || url.startsWith("/src/")) {
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      return;
    }
    const content = `نذير - مرفق محفوظ\nالمرسل: ${
      msg.sender === "me" ? "أنت" : contact.name
    }\nاسم الملف: ${name}\nالوصف: ${msg.text}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = name.endsWith(".txt") ? name : `${name}.info.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
    setDocNotice(`تم تجهيز وتحميل الملف: ${name}`);
    setTimeout(() => setDocNotice(null), 2200);
  };

  const saveSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isHidden && hiddenCode.trim().length < 2) {
      setSavedNotice("يرجى تحديد كود سري لا يقل عن حرفين أو رقمين للمحادثة المخفية.");
      return;
    }
    const cleanHandle = groupUsername.trim().replace(/\s+/g, ".");
    const normalizedGroupUsername = cleanHandle
      ? cleanHandle.startsWith("@")
        ? cleanHandle
        : `@${cleanHandle}`
      : contact.username;
    onUpdateContact({
      ...contact,
      name: contact.isGroup ? groupTitle.trim() || contact.name : contact.name,
      username: contact.isGroup ? normalizedGroupUsername : contact.username,
      groupDescription: contact.isGroup ? groupDesc.trim() : contact.groupDescription,
      nickname: friendNick.trim() || contact.name,
      myNicknameInChat: myNick.trim(),
      isHidden,
      hiddenPasscode: hiddenCode.trim(),
      stealthReadMode: stealthRead,
    });
    if (contact.isGroup) {
      setGroupUsername(normalizedGroupUsername);
    }
    setSavedNotice("تم حفظ إعدادات المحادثة والخصوصية بنجاح");
    setTimeout(() => setSavedNotice(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90dvh] rounded-3xl bg-white dark:bg-[#101520] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={contact.avatar}
              alt={contact.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold truncate">
                {contact.name}
              </h2>
              <p className="text-xs text-sky-500 font-mono-tabular truncate">
                {contact.username} · {contact.nickname}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!contact.isSelfChat && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartCall("voice");
                  }}
                  className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sky-500"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartCall("video");
                  }}
                  className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sky-500"
                >
                  <Video className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub Tabs */}
        <div className="px-6 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
          {[
            { id: "info", label: "البيانات والسجل", icon: User },
            ...(contact.isGroup
              ? [
                  {
                    id: "members",
                    label: `الأعضاء (${contact.groupMembers?.length ?? 1})`,
                    icon: Users,
                  },
                ]
              : []),
            {
              id: "docs",
              label: `الوسائط والمستندات المرسلة (${senderMediaAndDocs.length})`,
              icon: FolderOpen,
            },
            { id: "appearance", label: "الكنيات ومظهر المحادثة", icon: Palette },
            { id: "privacy", label: "الإخفاء والقراءة السرية", icon: Lock },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? "bg-sky-600 text-white"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {tab === "info" && (
            <>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs text-slate-400">
                  {contact.isGroup ? "وصف المجموعة" : "النبذة التعريفية"}
                </div>
                <div className="text-sm">
                  {contact.isGroup ? contact.groupDescription || contact.bio : contact.bio}
                </div>
                {contact.isGroup && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 block">
                        معرف {contact.groupType === "channel" ? "القناة" : "الجروب"}
                      </span>
                      <span
                        dir="ltr"
                        className="text-xs font-mono-tabular text-sky-500 font-semibold"
                      >
                        {contact.username}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(contact.username);
                        setCopiedGroupId(true);
                        setTimeout(() => setCopiedGroupId(false), 1600);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium flex items-center gap-1.5 hover:border-sky-500 shrink-0"
                    >
                      {copiedGroupId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-sky-500" />
                      )}
                      <span>{copiedGroupId ? "تم النسخ" : "نسخ المعرف"}</span>
                    </button>
                  </div>
                )}
                {!contact.isSelfChat && !contact.isGroup && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      تصنيف الصديق ضمن قائمة الأصدقاء المقربين للملاحظات
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateContact({
                          ...contact,
                          isCloseFriend: !contact.isCloseFriend,
                        })
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                        contact.isCloseFriend
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      {contact.isCloseFriend ? "صديق مقرب" : "إضافة للمقربين"}
                    </button>
                  </div>
                )}
              </div>

              {/* Fast 1-Click Per-Chat Theme Switcher */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
                    <Palette className="w-4 h-4" />
                    <span>تبديل سريع لثيم هذه المحادثة</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("appearance")}
                    className="text-[11px] text-sky-500 hover:underline font-medium"
                  >
                    كل الثيمات ({CHAT_THEMES.length})
                  </button>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateContact({
                        ...contact,
                        customChatThemeId: undefined,
                        customBackground: "default",
                        customBackgroundMedia: null,
                      })
                    }
                    className={`px-3 py-2 rounded-xl border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      !contact.customChatThemeId
                        ? "border-sky-500 bg-sky-500/15 text-sky-500"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500"
                    }`}
                  >
                    الثيم العام
                  </button>
                  {[
                    CHAT_THEMES.find((t) => t.id === "ppg-bubbles-ocean"),
                    CHAT_THEMES.find((t) => t.id === "ppg-blossom-berry"),
                    CHAT_THEMES.find((t) => t.id === "ppg-buttercup-neon"),
                    CHAT_THEMES.find((t) => t.category === "hello-kitty"),
                    CHAT_THEMES.find((t) => t.category === "anime"),
                    CHAT_THEMES.find((t) => t.category === "romantic"),
                    CHAT_THEMES.find((t) => t.category === "majestic"),
                    CHAT_THEMES.find((t) => t.category === "simple"),
                    CHAT_THEMES.find((t) => t.category === "realistic"),
                  ]
                    .filter((t): t is NonNullable<typeof t> => Boolean(t))
                    .map((theme) => {
                    const active = contact.customChatThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setPreviewTheme(theme)}
                        className={`px-3 py-2 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? "border-sky-500 bg-sky-500/15 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                          style={{ background: theme.backgroundCss }}
                        />
                        <span>{theme.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="text-lg font-mono-tabular font-semibold">
                    {contactMessages.length}
                  </div>
                  <div className="text-[11px] text-slate-400">الرسائل</div>
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="text-lg font-mono-tabular font-semibold">
                    {senderMediaCount}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {contact.isSelfChat ? "الوسائط المحفوظة" : "وسائطه المرسلة"}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="text-lg font-mono-tabular font-semibold">
                    {senderFilesCount}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {contact.isSelfChat ? "المستندات" : "مستنداته المرسلة"}
                  </div>
                </div>
              </div>

              {/* Sender-Specific Media & Documents Page Directly Under Friend Avatar / Profile */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
                    <FolderOpen className="w-4 h-4" />
                    <span>
                      {contact.isSelfChat
                        ? `الوسائط والمستندات المحفوظة (${senderMediaAndDocs.length})`
                        : `الوسائط والمستندات التي أرسلها ${contact.nickname || contact.name} (${senderMediaAndDocs.length})`}
                    </span>
                  </div>
                  {senderMediaAndDocs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTab("docs")}
                      className="text-[11px] text-sky-500 hover:underline shrink-0"
                    >
                      عرض الكل
                    </button>
                  )}
                </div>

                {senderMediaAndDocs.length === 0 ? (
                  <div className="text-xs text-slate-400 py-2">
                    لم يرسل {contact.nickname || contact.name} أي وسائط أو مستندات حتى الآن.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {/* Sender Media Thumbnails Preview */}
                    {senderMediaAndDocs.some((m) => m.kind === "image") && (
                      <div className="grid grid-cols-3 gap-2">
                        {senderMediaAndDocs
                          .filter((m) => m.kind === "image" && m.attachment?.url)
                          .slice(0, 3)
                          .map((imgMsg) => (
                            <button
                              key={imgMsg.id}
                              type="button"
                              onClick={() => setLightboxUrl(imgMsg.attachment!.url)}
                              className="group relative aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700"
                            >
                              <img
                                src={imgMsg.attachment!.url}
                                alt={imgMsg.attachment!.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                            </button>
                          ))}
                      </div>
                    )}

                    {/* Sender Documents List */}
                    {senderMediaAndDocs
                      .filter((m) => m.kind === "file" || m.kind === "audio" || m.kind === "video")
                      .slice(0, 3)
                      .map((doc) => (
                        <div
                          key={doc.id}
                          className="p-2.5 rounded-xl bg-white dark:bg-[#0D1119] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {doc.kind === "audio" ? (
                              <Mic className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : doc.kind === "video" ? (
                              <Video className="w-4 h-4 text-amber-500 shrink-0" />
                            ) : (
                              <FileText className="w-4 h-4 text-sky-500 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-medium truncate">
                                {doc.attachment?.name || doc.text}
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono-tabular">
                                {contact.isSelfChat ? "محفوظ منك" : `أرسلها ${contact.name}`} ·{" "}
                                {((doc.attachment?.sizeBytes ?? 0) / 1024).toFixed(1)} KB
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDownloadSenderItem(doc)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-sky-500 hover:bg-sky-500/15 shrink-0"
                            title="تنزيل"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Starred Messages & Call History */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>الرسائل المثبتة والمحفوظة ({starredMessages.length})</span>
                </div>
                {starredMessages.length === 0 ? (
                  <div className="text-xs text-slate-400 py-2">
                    لا توجد رسائل محفوظة في هذه المحادثة.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {starredMessages.map((m) => (
                      <div
                        key={m.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 text-xs truncate"
                      >
                        {m.text || m.attachment?.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {!contact.isSelfChat && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <FileText className="w-3.5 h-3.5" />
                    <span>سجل المكالمات مع {contact.name} ({contactCalls.length})</span>
                  </div>
                  {contactCalls.length === 0 ? (
                    <div className="text-xs text-slate-400 py-2">
                      لا توجد مكالمات مسجلة مع هذا الشخص.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {contactCalls.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 text-xs flex justify-between font-mono-tabular"
                        >
                          <span>{c.type === "video" ? "مكالمة فيديو" : "مكالمة صوتية"}</span>
                          <span>{c.durationSec} ثانية</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {tab === "docs" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">
                    {contact.isSelfChat
                      ? "الوسائط والمستندات المحفوظة في مفكرتك"
                      : `ما أرسله ${contact.nickname || contact.name} إليك فقط`}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {contact.isSelfChat
                      ? "الصور والمقاطع والملفات المحفوظة داخل دردشة النفس."
                      : "عرض مخصص للصور والفيديوهات والصوتيات والمستندات المرسلة من هذا الشخص تحديداً."}
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
                  {[
                    { id: "all", label: "الكل" },
                    { id: "media", label: `وسائط (${senderMediaCount})` },
                    { id: "files", label: `مستندات (${senderFilesCount})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setMediaFilter(f.id as typeof mediaFilter)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                        mediaFilter === f.id
                          ? "bg-sky-600 text-white"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {docNotice && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-500">
                  {docNotice}
                </div>
              )}

              {filteredSenderItems.length === 0 ? (
                <div className="py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                  لا توجد وسائط أو مستندات مطابقة أرسلها {contact.nickname || contact.name}.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredSenderItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121722] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.kind === "image" && item.attachment?.url ? (
                          <button
                            type="button"
                            onClick={() => setLightboxUrl(item.attachment!.url)}
                            className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0"
                          >
                            <img
                              src={item.attachment.url}
                              alt={item.attachment.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
                            {item.kind === "audio" ? (
                              <Mic className="w-5 h-5" />
                            ) : item.kind === "video" ? (
                              <Video className="w-5 h-5" />
                            ) : item.kind === "image" ? (
                              <ImageIcon className="w-5 h-5" />
                            ) : (
                              <FileText className="w-5 h-5" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">
                            {item.attachment?.name || "مرفق مشفر"}
                          </div>
                          <div className="text-xs text-slate-400 truncate mt-0.5">
                            {item.text}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono-tabular mt-1">
                            {contact.isSelfChat ? "أنت" : contact.name} ·{" "}
                            {((item.attachment?.sizeBytes ?? 0) / 1024).toFixed(1)} KB ·{" "}
                            {new Date(item.timestamp).toLocaleDateString("ar-SA")}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadSenderItem(item)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1.5 shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>حفظ</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "members" && contact.isGroup && (() => {
            const members = contact.groupMembers ?? [];
            const myMemberRecord = members.find((m) => m.id === "me");
            const amIAdmin = !myMemberRecord || myMemberRecord.role === "admin";
            const groupLabel = contact.groupType === "channel" ? "القناة" : "المجموعة";

            const updateMemberField = (
              memberId: string,
              patch: Partial<NonNullable<Contact["groupMembers"]>[number]>
            ) => {
              onUpdateContact({
                ...contact,
                groupMembers: members.map((m) =>
                  m.id === memberId ? { ...m, ...patch } : m
                ),
              });
            };

            return (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="w-12 h-12 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                      />
                      <div>
                        <div className="text-sm font-semibold">{contact.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {members.length} أعضاء في هذه {groupLabel}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowGroupAvatarPicker((v) => !v)}
                      className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-medium"
                    >
                      تغيير صورة {groupLabel}
                    </button>
                  </div>

                  {showGroupAvatarPicker && (
                    <GalleryAvatarPicker
                      selectedUrl={contact.avatar}
                      onSelectUrl={(url) => {
                        onUpdateContact({ ...contact, avatar: url });
                        setShowGroupAvatarPicker(false);
                      }}
                      title={`اختر صورة لـ${groupLabel} من صور التطبيق أو الاستوديو`}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">اسم {groupLabel}</label>
                      <input
                        type="text"
                        value={groupTitle}
                        onChange={(e) => setGroupTitle(e.target.value)}
                        placeholder={`اسم ${groupLabel}...`}
                        className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">
                        معرف {groupLabel} (@ID)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          dir="ltr"
                          value={groupUsername}
                          onChange={(e) => setGroupUsername(e.target.value)}
                          placeholder="@group.id"
                          className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(groupUsername || contact.username);
                            setCopiedGroupId(true);
                            setTimeout(() => setCopiedGroupId(false), 1500);
                          }}
                          title="نسخ معرف الجروب"
                          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sky-500 hover:border-sky-500 shrink-0"
                        >
                          {copiedGroupId ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] text-slate-400">وصف {groupLabel}</label>
                      <input
                        type="text"
                        value={groupDesc}
                        onChange={(e) => setGroupDesc(e.target.value)}
                        placeholder={`وصف ${groupLabel}...`}
                        className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                  {savedNotice && (
                    <div className="text-xs text-emerald-500">{savedNotice}</div>
                  )}
                  <button
                    type="button"
                    onClick={() => saveSettings()}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
                  >
                    حفظ بيانات ومعرف {groupLabel}
                  </button>
                </div>

                {/* Global Admin Moderation Controls */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-500">
                      <Shield className="w-4 h-4" />
                      <span>صلاحيات وتقييدات المشرف في {groupLabel}</span>
                    </div>
                    {myMemberRecord && (
                      <button
                        type="button"
                        onClick={() =>
                          updateMemberField("me", {
                            role: myMemberRecord.role === "admin" ? "member" : "admin",
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-[10px] font-medium"
                      >
                        دورك الحالي: {amIAdmin ? "مشرف" : "عضو"} (تبديل)
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    يمكن للمشرف تعديل وحذف رسائل أي عضو داخل {groupLabel} مباشرة بالضغط عليها، كما يمكنك فرض القيود التالية:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={!amIAdmin}
                      onClick={() =>
                        onUpdateContact({
                          ...contact,
                          groupReactionsLocked: !contact.groupReactionsLocked,
                        })
                      }
                      className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors disabled:opacity-50 ${
                        contact.groupReactionsLocked
                          ? "border-amber-500/50 bg-amber-500/15 text-amber-500"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Smile className="w-3.5 h-3.5" />
                        <span>قفل التفاعلات</span>
                      </span>
                      <span>{contact.groupReactionsLocked ? "مقيّد" : "مفتوح"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!amIAdmin}
                      onClick={() =>
                        onUpdateContact({
                          ...contact,
                          groupAdminOnlyMessages: !contact.groupAdminOnlyMessages,
                        })
                      }
                      className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors disabled:opacity-50 ${
                        contact.groupAdminOnlyMessages
                          ? "border-rose-500/50 bg-rose-500/15 text-rose-500"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Ban className="w-3.5 h-3.5" />
                        <span>إرسال المشرفين فقط</span>
                      </span>
                      <span>{contact.groupAdminOnlyMessages ? "مفعّل" : "الكل"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!amIAdmin}
                      onClick={() =>
                        onUpdateContact({
                          ...contact,
                          groupMediaLocked: !contact.groupMediaLocked,
                        })
                      }
                      className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors disabled:opacity-50 ${
                        contact.groupMediaLocked
                          ? "border-amber-500/50 bg-amber-500/15 text-amber-500"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <ImageOff className="w-3.5 h-3.5" />
                        <span>منع الوسائط للأعضاء</span>
                      </span>
                      <span>{contact.groupMediaLocked ? "ممنوع" : "مسموح"}</span>
                    </button>
                  </div>
                </div>

                {/* Members List + Per-Member Kick & Restriction Actions */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400">
                    أعضاء {groupLabel} والتحكم بكل عضو
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                    {members.map((member) => (
                      <div
                        key={member.id}
                        className="p-3.5 flex flex-col gap-2.5 bg-white dark:bg-[#121722]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-9 h-9 rounded-full object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate flex items-center gap-1.5 flex-wrap">
                                <span>{member.name}</span>
                                {member.role === "admin" && (
                                  <span className="text-sky-500">· مشرف</span>
                                )}
                                {member.restrictedReactions && (
                                  <span className="text-[10px] text-amber-500">· تفاعلات مقيدة</span>
                                )}
                                {member.mutedSending && (
                                  <span className="text-[10px] text-rose-500">· مكتوم الإرسال</span>
                                )}
                                {member.restrictedMedia && (
                                  <span className="text-[10px] text-amber-500">· ممنوع الوسائط</span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                                {member.username}
                              </div>
                            </div>
                          </div>
                        </div>

                        {amIAdmin && member.id !== "me" && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                updateMemberField(member.id, {
                                  role: member.role === "admin" ? "member" : "admin",
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 ${
                                member.role === "admin"
                                  ? "bg-sky-500/15 text-sky-500"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                              }`}
                            >
                              <Shield className="w-3 h-3" />
                              <span>{member.role === "admin" ? "سحب الإشراف" : "ترقية لمشرف"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateMemberField(member.id, {
                                  restrictedReactions: !member.restrictedReactions,
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 ${
                                member.restrictedReactions
                                  ? "bg-amber-500/20 text-amber-500"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                              }`}
                            >
                              <Smile className="w-3 h-3" />
                              <span>
                                {member.restrictedReactions ? "فك تقييد التفاعل" : "تقييد التفاعل"}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateMemberField(member.id, {
                                  mutedSending: !member.mutedSending,
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 ${
                                member.mutedSending
                                  ? "bg-rose-500/20 text-rose-500"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                              }`}
                            >
                              <MicOff className="w-3 h-3" />
                              <span>{member.mutedSending ? "إلغاء الكتم" : "كتم الإرسال"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateMemberField(member.id, {
                                  restrictedMedia: !member.restrictedMedia,
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 ${
                                member.restrictedMedia
                                  ? "bg-amber-500/20 text-amber-500"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                              }`}
                            >
                              <ImageOff className="w-3 h-3" />
                              <span>{member.restrictedMedia ? "سماح بالوسائط" : "منع الوسائط"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateContact({
                                  ...contact,
                                  groupMembers: members.filter((m) => m.id !== member.id),
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 text-[11px] font-medium flex items-center gap-1 mr-auto"
                            >
                              <UserMinus className="w-3 h-3" />
                              <span>طرد</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Direct Member Add by Name/@username */}
                {amIAdmin && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                      إضافة عضو جديد مباشرة إلى {groupLabel}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        placeholder="اسم العضو..."
                        className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
                      />
                      <input
                        type="text"
                        value={newMemberHandle}
                        onChange={(e) => setNewMemberHandle(e.target.value)}
                        placeholder="@username (اختياري)"
                        className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const clean = newMemberName.trim();
                          if (!clean) return;
                          const handle =
                            newMemberHandle.trim() ||
                            `@${clean.replace(/\s+/g, ".").toLowerCase()}`;
                          const pickImg =
                            APP_GALLERY_IMAGES[members.length % APP_GALLERY_IMAGES.length].url;
                          onUpdateContact({
                            ...contact,
                            groupMembers: [
                              ...members,
                              {
                                id: `mem-${Date.now()}`,
                                name: clean,
                                username: handle.startsWith("@") ? handle : `@${handle}`,
                                avatar: pickImg,
                                role: "member",
                              },
                            ],
                          });
                          setNewMemberName("");
                          setNewMemberHandle("");
                        }}
                        disabled={!newMemberName.trim()}
                        className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-medium flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>إضافة</span>
                      </button>
                    </div>
                  </div>
                )}

                {allContacts.filter(
                  (c) =>
                    !c.isSelfChat &&
                    !c.isGroup &&
                    !members.some((m) => m.id === c.id)
                ).length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-400">
                      إضافة أعضاء من جهات اتصالك
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {allContacts
                        .filter(
                          (c) =>
                            !c.isSelfChat &&
                            !c.isGroup &&
                            !members.some((m) => m.id === c.id)
                        )
                        .map((candidate) => (
                          <button
                            key={candidate.id}
                            type="button"
                            onClick={() =>
                              onUpdateContact({
                                ...contact,
                                groupMembers: [
                                  ...members,
                                  {
                                    id: candidate.id,
                                    name: candidate.name,
                                    username: candidate.username,
                                    avatar: candidate.avatar,
                                    role: "member",
                                  },
                                ],
                              })
                            }
                            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 hover:text-sky-500 text-xs flex items-center gap-1.5"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>{candidate.nickname || candidate.name}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {tab === "appearance" && (
            <form onSubmit={saveSettings} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">
                    {contact.isGroup ? "اسم المجموعة الظاهر" : "كنية الصديق لديك"}
                  </label>
                  <input
                    type="text"
                    value={friendNick}
                    onChange={(e) => setFriendNick(e.target.value)}
                    placeholder="اكتب كنية مميزة..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">كنيتك في هذه المحادثة</label>
                  <input
                    type="text"
                    value={myNick}
                    onChange={(e) => setMyNick(e.target.value)}
                    placeholder="الكنية التي تظهر بينكما..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-400">
                  ثيم وخلفية هذه المحادثة الخاصة ({CHAT_THEMES.length} ثيم · مكة، المراقد، ورود، رومنسي، أنمي، بنات، اولاد، كرة قدم، حيوانات...)
                </label>
                <ChatBackgroundPicker
                  preset={contact.customBackground ?? "default"}
                  customMedia={contact.customBackgroundMedia ?? null}
                  chatThemeId={contact.customChatThemeId}
                  themeOverrides={contact.customThemeOverrides}
                  favoriteThemeIds={favoriteThemeIds}
                  defaultBubbleStyle={contact.customBubbleStyle ?? defaultBubbleStyle}
                  previewTargetLabel={contact.nickname || contact.name}
                  allowInheritLabel="إرجاع للخلفية العامة"
                  onToggleFavoriteTheme={onToggleFavoriteTheme}
                  onChangePreset={(preset) =>
                    onUpdateContact({
                      ...contact,
                      customBackground: preset as ChatBackgroundPreset,
                      customChatThemeId: undefined,
                      customThemeOverrides: undefined,
                      customBackgroundMedia:
                        preset === "custom-media"
                          ? contact.customBackgroundMedia
                          : null,
                    })
                  }
                  onChangeCustomMedia={(media) =>
                    onUpdateContact({
                      ...contact,
                      customBackground: media ? "custom-media" : "default",
                      customChatThemeId: media ? undefined : contact.customChatThemeId,
                      customThemeOverrides: media ? undefined : contact.customThemeOverrides,
                      customBackgroundMedia: media,
                    })
                  }
                  onChangeChatThemeId={(themeId) =>
                    onUpdateContact({
                      ...contact,
                      customChatThemeId: themeId,
                      customThemeOverrides: themeId ? contact.customThemeOverrides : undefined,
                      customBackground: "default",
                      customBackgroundMedia: null,
                    })
                  }
                  onApplyThemeWithOverrides={(themeId, overrides) =>
                    onUpdateContact({
                      ...contact,
                      customChatThemeId: themeId,
                      customThemeOverrides: overrides,
                      customBackground: "default",
                      customBackgroundMedia: null,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-400">
                  سمة فقاعات هذه المحادثة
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
                        onUpdateContact({
                          ...contact,
                          customBubbleStyle: b.id as BubbleStyle,
                        })
                      }
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium ${
                        contact.customBubbleStyle === b.id
                          ? "border-sky-500 bg-sky-500/10 text-sky-500"
                          : "border-slate-200 dark:border-slate-800 text-slate-500"
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {savedNotice && (
                <div className="text-xs text-emerald-500">{savedNotice}</div>
              )}

              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
              >
                حفظ الكنيات والمظهر
              </button>
            </form>
          )}

          {tab === "privacy" && (
            <form onSubmit={saveSettings} className="space-y-5">
              {/* Hidden Chat with Per-Person Secret Code */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">إخفاء هذه المحادثة تماماً</div>
                    <div className="text-xs text-slate-400">
                      تختفي من قائمة الدردشات والبحث العادي ولا تُفتح إلا بكتابة كودها السري في محرك البحث
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsHidden((v) => !v)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium shrink-0 ${
                      isHidden
                        ? "bg-amber-500 text-white"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                    }`}
                  >
                    {isHidden ? "مخفية" : "ظاهرة"}
                  </button>
                </div>

                {isHidden && (
                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs text-slate-400 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                      <span>كود الوصول السري لهذه المحادثة في شريط البحث</span>
                    </label>
                    <input
                      type="text"
                      value={hiddenCode}
                      onChange={(e) => setHiddenCode(e.target.value)}
                      placeholder="مثال: alpha99"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono-tabular text-sm focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              {/* Stealth Read */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium">
                    رؤية الرسائل بدون علم الآخر (قراءة سرية)
                  </div>
                  <div className="text-xs text-slate-400">
                    اطّلع على رسائل هذه المحادثة بسرية تامة دون إرسال علامة القراءة حتى لو كانت الميزة معطلة
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStealthRead((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium shrink-0 ${
                    stealthRead
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                  }`}
                >
                  {stealthRead ? "مفعّل" : "معطّل"}
                </button>
              </div>

              {/* Presence visibility override */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium">ظهور حالتك لهذا الشخص</div>
                  <div className="text-xs text-slate-400">
                    التحكم الفردي في ظهور &quot;متصل الآن&quot; و&quot;آخر ظهور&quot;
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateContact({
                      ...contact,
                      presenceVisibility:
                        contact.presenceVisibility === "allow" ? "hide" : "allow",
                    })
                  }
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 shrink-0 ${
                    contact.presenceVisibility === "allow"
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                  }`}
                >
                  {contact.presenceVisibility === "allow" ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>ظاهر</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>مخفي</span>
                    </>
                  )}
                </button>
              </div>

              {savedNotice && (
                <div className="text-xs text-emerald-500">{savedNotice}</div>
              )}

              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
              >
                حفظ إعدادات الخصوصية
              </button>
            </form>
          )}
        </div>
      </div>

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-6 cursor-pointer"
        >
          <img
            src={lightboxUrl}
            alt="معاينة الصورة المرسلة"
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full rounded-2xl object-contain"
          />
        </div>
      )}

      <ThemeLivePreviewModal
        theme={previewTheme}
        initialOverrides={
          previewTheme && contact.customChatThemeId === previewTheme.id
            ? contact.customThemeOverrides
            : undefined
        }
        defaultBubbleStyle={contact.customBubbleStyle ?? defaultBubbleStyle}
        isFavorite={
          previewTheme ? (favoriteThemeIds ?? []).includes(previewTheme.id) : false
        }
        onToggleFavorite={(themeId) => onToggleFavoriteTheme?.(themeId)}
        targetLabel={contact.nickname || contact.name}
        onConfirm={(themeId, overrides) => {
          onUpdateContact({
            ...contact,
            customChatThemeId: themeId,
            customThemeOverrides: overrides,
            customBackground: "default",
            customBackgroundMedia: null,
          });
          setPreviewTheme(null);
        }}
        onClose={() => setPreviewTheme(null)}
      />
    </div>
  );
};
