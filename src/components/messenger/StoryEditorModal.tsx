import React, { useMemo, useRef, useState } from "react";
import {
  AtSign,
  Check,
  Film,
  Image as ImageIcon,
  Palette,
  Redo2,
  Send,
  Type,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { Contact, StoryItem, UserProfile } from "../../types/app";
import {
  APP_GALLERY_CATEGORIES,
  APP_GALLERY_IMAGES,
} from "../../data/appGallery";
import { extractMentionIds } from "./NotesBarAndModals";

const STORY_BG_GRADIENTS = [
  { id: "sky-night", label: "سماء ليلية", cls: "from-slate-900 via-sky-950 to-slate-950" },
  { id: "emerald-deep", label: "زمرد داكن", cls: "from-emerald-950 via-teal-900 to-slate-950" },
  { id: "indigo-silk", label: "حرير نيلي", cls: "from-indigo-950 via-violet-900 to-slate-950" },
  { id: "amber-sunset", label: "غروب دافئ", cls: "from-amber-900 via-rose-900 to-slate-950" },
  { id: "crimson-noir", label: "قرمزي", cls: "from-rose-950 via-pink-900 to-slate-950" },
  { id: "obsidian", label: "سبج صلب", cls: "from-zinc-900 via-slate-900 to-black" },
  { id: "ocean-cyan", label: "محيطي", cls: "from-cyan-900 via-sky-800 to-indigo-950" },
  { id: "sand-gold", label: "ذهبي دافئ", cls: "from-stone-900 via-amber-800 to-stone-950" },
  { id: "orchid-bloom", label: "أوركيد", cls: "from-fuchsia-900 via-purple-900 to-slate-950" },
  { id: "sakura-rose", label: "وردي ناعم", cls: "from-pink-600 via-rose-700 to-indigo-950" },
  { id: "royal-teal", label: "فيروزي ملكي", cls: "from-teal-700 via-cyan-900 to-slate-950" },
  { id: "light-cloud", label: "ضوء ناعم", cls: "from-sky-200 via-indigo-200 to-rose-200" },
];

const STORY_TEXT_COLORS = [
  { id: "#FFFFFF", label: "أبيض ناصع" },
  { id: "#38BDF8", label: "سماوي مشرق" },
  { id: "#FBBF24", label: "ذهبي دافئ" },
  { id: "#34D399", label: "زمردي" },
  { id: "#FB7185", label: "وردي مشرق" },
  { id: "#C084FC", label: "بنفسجي ناعم" },
  { id: "#F97316", label: "برتقالي" },
  { id: "#A3E635", label: "ليموني" },
  { id: "#F472B6", label: "زهري" },
  { id: "#0F172A", label: "داكن" },
];

interface StorySnapshot {
  kind: "text" | "image" | "video";
  mediaUrl: string;
  caption: string;
  bgGradient: string;
  textColor: string;
  overlayPosition: "top" | "center" | "bottom";
}

interface StoryEditorModalProps {
  userProfile: UserProfile;
  contacts: Contact[];
  initialKind?: "text" | "image" | "video";
  onPublishStory: (story: StoryItem) => void;
  onClose: () => void;
}

export const StoryEditorModal: React.FC<StoryEditorModalProps> = ({
  userProfile,
  contacts,
  initialKind = "text",
  onPublishStory,
  onClose,
}) => {
  const [kind, setKind] = useState<"text" | "image" | "video">(initialKind);
  const [mediaUrl, setMediaUrl] = useState<string>(
    initialKind === "image" ? APP_GALLERY_IMAGES[0].url : ""
  );
  const [caption, setCaption] = useState("");
  const [bgGradient, setBgGradient] = useState(STORY_BG_GRADIENTS[0].cls);
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [overlayPosition, setOverlayPosition] = useState<"top" | "center" | "bottom">("center");
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [showGalleryPick, setShowGalleryPick] = useState(initialKind === "image");
  const [galleryCat, setGalleryCat] = useState<string>("الكل");
  const [customMentionText, setCustomMentionText] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [undoStack, setUndoStack] = useState<StorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<StorySnapshot[]>([]);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const captionRef = useRef<HTMLTextAreaElement | null>(null);

  const captureSnap = (): StorySnapshot => ({
    kind,
    mediaUrl,
    caption,
    bgGradient,
    textColor,
    overlayPosition,
  });

  const pushUndo = () => {
    setUndoStack((prev) => [...prev.slice(-24), captureSnap()]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, captureSnap()]);
    setUndoStack((u) => u.slice(0, -1));
    setKind(prev.kind);
    setMediaUrl(prev.mediaUrl);
    setCaption(prev.caption);
    setBgGradient(prev.bgGradient);
    setTextColor(prev.textColor);
    setOverlayPosition(prev.overlayPosition);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, captureSnap()]);
    setRedoStack((r) => r.slice(0, -1));
    setKind(next.kind);
    setMediaUrl(next.mediaUrl);
    setCaption(next.caption);
    setBgGradient(next.bgGradient);
    setTextColor(next.textColor);
    setOverlayPosition(next.overlayPosition);
  };

  const selectableContacts = useMemo(
    () => contacts.filter((c) => !c.isSelfChat && !c.isGroup && !c.isBanned),
    [contacts]
  );

  const mentionCandidates = useMemo(() => {
    if (mentionQuery === null) return [];
    const q = mentionQuery.toLowerCase();
    return selectableContacts
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.nickname.toLowerCase().includes(q) ||
          c.username.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [mentionQuery, selectableContacts]);

  const filteredGallery = useMemo(
    () =>
      galleryCat === "الكل"
        ? APP_GALLERY_IMAGES
        : APP_GALLERY_IMAGES.filter((g) => g.category === galleryCat),
    [galleryCat]
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.85);
        pushUndo();
        setKind("image");
        setMediaUrl(compressed);
        setShowGalleryPick(false);
      };
      img.onerror = () => {
        pushUndo();
        setKind("image");
        setMediaUrl(reader.result as string);
      };
      img.src = reader.result;
    };
    reader.onerror = () => {
      setUploadError("تعذر قراءة ملف الصورة، جرب صورة أخرى أو من صور التطبيق.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const url = URL.createObjectURL(file);
    pushUndo();
    setKind("video");
    setMediaUrl(url);
    e.target.value = "";
  };

  const handleCaptionChange = (val: string) => {
    if (Math.abs(val.length - caption.length) >= 4 || undoStack.length === 0) {
      pushUndo();
    }
    setCaption(val);
    const cursorPos = captionRef.current?.selectionStart ?? val.length;
    const beforeCursor = val.slice(0, cursorPos);
    const match = beforeCursor.match(/(?:^|\s)@([a-zA-Z0-9_.\u0600-\u06FF]*)$/);
    setMentionQuery(match ? match[1] : null);
  };

  const insertMention = (username: string) => {
    pushUndo();
    const cursorPos = captionRef.current?.selectionStart ?? caption.length;
    const before = caption.slice(0, cursorPos);
    const after = caption.slice(cursorPos);
    const replaced = before.replace(/@([a-zA-Z0-9_.\u0600-\u06FF]*)$/, `${username} `);
    setCaption(replaced + after);
    setMentionQuery(null);
    setTimeout(() => captionRef.current?.focus(), 0);
  };

  const toggleQuickMention = (username: string) => {
    if (caption.includes(username)) return;
    pushUndo();
    const spacer = caption && !caption.endsWith(" ") ? " " : "";
    setCaption((prev) => `${prev}${spacer}${username} `);
  };

  const canPublish =
    (kind === "text" && caption.trim().length > 0) ||
    ((kind === "image" || kind === "video") && Boolean(mediaUrl));

  const handlePublish = () => {
    if (!canPublish) return;
    const ts = Date.now();
    const mentions = extractMentionIds(caption, contacts, userProfile);
    onPublishStory({
      id: `st-${ts}`,
      contactId: "me",
      authorName: userProfile.name,
      authorUsername: userProfile.username,
      authorAvatar: userProfile.avatar,
      kind,
      mediaUrl: kind === "text" ? undefined : mediaUrl,
      caption: caption.trim(),
      bgGradient,
      textColor,
      overlayPosition,
      mentions,
      createdAt: ts,
      expiresAt: ts + 24 * 60 * 60 * 1000,
      archived: false,
      viewsCount: 0,
    });
    onClose();
  };

  const positionClass =
    overlayPosition === "top"
      ? "justify-start pt-16"
      : overlayPosition === "bottom"
      ? "justify-end pb-16"
      : "justify-center";

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl h-[100dvh] sm:h-[88vh] sm:rounded-3xl bg-white dark:bg-[#0E131D] text-slate-900 dark:text-slate-100 border-0 sm:border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col md:flex-row overflow-hidden"
      >
        {/* Left / Top Preview Stage */}
        <div className="md:w-[44%] bg-slate-950 p-4 sm:p-6 flex flex-col items-center justify-center relative shrink-0 min-h-[250px]">
          <div className="w-full max-w-[260px] aspect-[9/15] rounded-3xl overflow-hidden border border-white/15 relative shadow-2xl flex flex-col">
            <div className={`absolute inset-0 bg-gradient-to-br ${bgGradient}`} />
            {kind === "image" && mediaUrl ? (
              <div className="absolute inset-0 p-2">
                <img
                  src={mediaUrl}
                  alt="معاينة القصة"
                  className="w-full h-full object-cover rounded-2xl shadow-lg"
                />
              </div>
            ) : kind === "video" && mediaUrl ? (
              <div className="absolute inset-0 p-2">
                <video
                  src={mediaUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain rounded-2xl bg-black/80"
                />
              </div>
            ) : kind === "video" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white/80 gap-2">
                <Film className="w-9 h-9 text-sky-300" />
                <span className="text-xs font-medium">اختر ملف فيديو من جهازك لمعاينته هنا</span>
              </div>
            ) : null}

            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/55 pointer-events-none" />

            <div className="relative z-10 p-3 flex items-center gap-2 text-white">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-7 h-7 rounded-full object-cover border border-white/40"
              />
              <span className="text-xs font-medium truncate">{userProfile.name}</span>
            </div>

            {caption.trim() && (
              <div
                className={`relative z-10 flex-1 px-4 flex flex-col items-center pointer-events-none ${positionClass}`}
              >
                <div
                  style={{ color: textColor }}
                  className="px-3 py-2 rounded-2xl bg-black/35 backdrop-blur-sm text-center text-sm font-semibold leading-relaxed whitespace-pre-wrap break-words max-w-full"
                >
                  {caption}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right / Bottom Editor Controls */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold truncate">محرر القصة قبل النشر</h3>
              <p className="text-[11px] text-slate-400 truncate">
                تعديل النص والألوان والمنشن واختيار الوسائط (24 ساعة)
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={undoStack.length === 0}
                onClick={handleUndo}
                title="تراجع"
                className="min-h-[34px] px-2.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/40 disabled:opacity-35 text-[11px] font-semibold flex items-center gap-1"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>تراجع</span>
              </button>
              <button
                type="button"
                disabled={redoStack.length === 0}
                onClick={handleRedo}
                title="تقدم"
                className="min-h-[34px] px-2.5 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/40 disabled:opacity-35 text-[11px] font-semibold flex items-center gap-1"
              >
                <Redo2 className="w-3.5 h-3.5" />
                <span>تقدم</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[36px] min-w-[36px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Story Type Tabs */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  pushUndo();
                  setKind("text");
                }}
                className={`min-h-[42px] rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 ${
                  kind === "text"
                    ? "border-sky-500 bg-sky-500/10 text-sky-500"
                    : "border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                <Type className="w-4 h-4" />
                <span>نص</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  pushUndo();
                  setKind("image");
                  setShowGalleryPick(true);
                  if (!mediaUrl || mediaUrl.startsWith("blob:")) {
                    setMediaUrl(APP_GALLERY_IMAGES[0].url);
                  }
                }}
                className={`min-h-[42px] rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 ${
                  kind === "image"
                    ? "border-sky-500 bg-sky-500/10 text-sky-500"
                    : "border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>صورة</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  pushUndo();
                  setKind("video");
                  videoInputRef.current?.click();
                }}
                className={`min-h-[42px] rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 ${
                  kind === "video"
                    ? "border-sky-500 bg-sky-500/10 text-sky-500"
                    : "border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                <Film className="w-4 h-4" />
                <span>فيديو</span>
              </button>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={handleVideoUpload}
            />

            {uploadError && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
                {uploadError}
              </div>
            )}

            {/* Media Selection Controls */}
            {(kind === "image" || kind === "video") && (
              <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      kind === "video"
                        ? videoInputRef.current?.click()
                        : imageInputRef.current?.click()
                    }
                    className="min-h-[38px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {kind === "video" ? "رفع فيديو من الجهاز" : "رفع صورة من الاستوديو"}
                    </span>
                  </button>
                  {kind === "image" && (
                    <button
                      type="button"
                      onClick={() => setShowGalleryPick((v) => !v)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium"
                    >
                      {showGalleryPick
                        ? "إخفاء معرض الصور"
                        : `اختيار من صور التطبيق (${APP_GALLERY_IMAGES.length})`}
                    </button>
                  )}
                </div>

                {showGalleryPick && kind === "image" && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {APP_GALLERY_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setGalleryCat(cat)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap ${
                            galleryCat === cat
                              ? "bg-sky-600 text-white"
                              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 max-h-44 overflow-y-auto pt-1">
                      {filteredGallery.map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => {
                            pushUndo();
                            setMediaUrl(img.url);
                          }}
                          title={img.title}
                          className={`aspect-square rounded-xl overflow-hidden border-2 ${
                            mediaUrl === img.url
                              ? "border-sky-500 ring-2 ring-sky-500/30"
                              : "border-transparent"
                          }`}
                        >
                          <img
                            src={img.url}
                            alt={img.title}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Text & Mentions Editor */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">
                نص القصة والتعليق (اكتب @ لذكر صديق)
              </label>
              <textarea
                ref={captionRef}
                rows={3}
                value={caption}
                onChange={(e) => handleCaptionChange(e.target.value)}
                placeholder="أضف نص القصة أو تعليقاً أو منشن @..."
                className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
              />

              {mentionQuery !== null && mentionCandidates.length > 0 && (
                <div className="rounded-xl bg-white dark:bg-[#171F30] border border-slate-200 dark:border-slate-700 shadow-lg divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {mentionCandidates.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => insertMention(c.username)}
                      className="w-full px-3 py-2 flex items-center gap-2 text-right hover:bg-sky-500/10 text-xs"
                    >
                      <img src={c.avatar} alt={c.name} className="w-6 h-6 rounded-full" />
                      <span className="font-medium">{c.nickname || c.name}</span>
                      <span className="text-sky-500 font-mono-tabular">{c.username}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Mention Chips + Custom Mention Input */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      pushUndo();
                      setCaption((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@`);
                      setMentionQuery("");
                      setTimeout(() => captionRef.current?.focus(), 0);
                    }}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-medium border border-sky-500/40 bg-sky-500/10 text-sky-500 flex items-center gap-1"
                  >
                    <AtSign className="w-3 h-3" />
                    <span>إدراج @ منشن</span>
                  </button>
                  {selectableContacts.map((c) => {
                    const active = caption.includes(c.username);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleQuickMention(c.username)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] border transition-colors ${
                          active
                            ? "border-sky-500 bg-sky-500/15 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 text-slate-500 hover:border-sky-500/40"
                        }`}
                      >
                        {c.nickname || c.name} ({c.username})
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customMentionText}
                    onChange={(e) => setCustomMentionText(e.target.value)}
                    placeholder="اكتب معرّف صديق لمنشنه مثال: ali.dev"
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = customMentionText.trim().replace(/^@+/, "");
                      if (!clean) return;
                      toggleQuickMention(`@${clean}`);
                      setCustomMentionText("");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-medium shrink-0"
                  >
                    إضافة منشن
                  </button>
                </div>
              </div>
            </div>

            {/* Background Gradient Colors (Available for Text, Image, and Video) */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                <span>ألوان خلفية القصة (متاحة للنص والصور والفيديو)</span>
              </label>
              <div className="grid grid-cols-4 gap-2">
                {STORY_BG_GRADIENTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      pushUndo();
                      setBgGradient(g.cls);
                    }}
                    className={`h-10 rounded-xl bg-gradient-to-br ${g.cls} border-2 flex items-center justify-center ${
                      g.id === "light-cloud" ? "text-slate-900" : "text-white"
                    } text-[10px] font-medium ${
                      bgGradient === g.cls ? "border-sky-400 scale-[1.03]" : "border-transparent"
                    }`}
                  >
                    {bgGradient === g.cls ? <Check className="w-4 h-4" /> : g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Color & Overlay Position */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400">لون النص</label>
                <div className="flex flex-wrap items-center gap-2">
                  {STORY_TEXT_COLORS.map((tc) => (
                    <button
                      key={tc.id}
                      type="button"
                      onClick={() => {
                        pushUndo();
                        setTextColor(tc.id);
                      }}
                      title={tc.label}
                      style={{ backgroundColor: tc.id }}
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                        textColor === tc.id ? "border-sky-500 scale-110" : "border-slate-400/40"
                      }`}
                    >
                      {textColor === tc.id && (
                        <Check
                          className={`w-3.5 h-3.5 ${
                            tc.id === "#FFFFFF" || tc.id === "#A3E635"
                              ? "text-slate-900"
                              : "text-white"
                          }`}
                        />
                      )}
                    </button>
                  ))}
                  <label
                    title="اختيار لون مخصص"
                    className="w-7 h-7 rounded-full border-2 border-dashed border-slate-400 flex items-center justify-center cursor-pointer overflow-hidden text-[10px] font-bold"
                  >
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => {
                        pushUndo();
                        setTextColor(e.target.value);
                      }}
                      className="w-10 h-10 -m-2 cursor-pointer border-0 bg-transparent"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400">موضع النص</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "top", label: "أعلى" },
                      { id: "center", label: "وسط" },
                      { id: "bottom", label: "أسفل" },
                    ] as const
                  ).map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => {
                        pushUndo();
                        setOverlayPosition(pos.id);
                      }}
                      className={`min-h-[36px] rounded-xl border text-xs font-medium ${
                        overlayPosition === pos.id
                          ? "border-sky-500 bg-sky-500/10 text-sky-500"
                          : "border-slate-200 dark:border-slate-800 text-slate-500"
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 shrink-0 bg-slate-50/70 dark:bg-[#0B0F17]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={!canPublish}
              onClick={handlePublish}
              className="min-h-[42px] px-6 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>نشر القصة الآن</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
