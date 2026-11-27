import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Film,
  Forward,
  Image as ImageIcon,
  ImageOff,
  Play,
  Plus,
  Search,
  Video,
  X,
} from "lucide-react";
import { ChatMessage, Contact } from "../../types/app";

export interface SharedMediaItem {
  id: string;
  kind: "image" | "video";
  url: string;
  name: string;
  caption: string;
  sizeBytes: number;
  qualityLabel?: string;
  isEditedCopy?: boolean;
  timestamp: number;
  senderLabel: string;
  message: ChatMessage;
}

interface SharedMediaGalleryModalProps {
  contact: Contact;
  messages: ChatMessage[];
  onClose: () => void;
  onJumpToMessage: (messageId: string) => void;
  onForwardMessage: (message: ChatMessage) => void;
  onPickDeviceMedia: () => void;
  onOpenCamera: () => void;
}

function getDateGroupLabel(ts: number): string {
  const now = new Date();
  const target = new Date(ts);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  ).getTime();
  const dayDiff = Math.round((startOfToday - startOfTarget) / (24 * 60 * 60 * 1000));
  if (dayDiff === 0) return "اليوم";
  if (dayDiff === 1) return "أمس";
  return target.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const SharedMediaGalleryModal: React.FC<SharedMediaGalleryModalProps> = ({
  contact,
  messages,
  onClose,
  onJumpToMessage,
  onForwardMessage,
  onPickDeviceMedia,
  onOpenCamera,
}) => {
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const allMedia = useMemo<SharedMediaItem[]>(() => {
    return messages
      .filter(
        (m) =>
          (m.kind === "image" || m.kind === "video") && Boolean(m.attachment?.url)
      )
      .slice()
      .sort((a, b) => b.timestamp - a.timestamp)
      .map((m) => ({
        id: m.id,
        kind: m.kind === "video" ? "video" : "image",
        url: m.attachment!.url,
        name: m.attachment!.name || (m.kind === "video" ? "فيديو مشترك" : "صورة مشتركة"),
        caption: m.text && m.text !== m.attachment?.name ? m.text : "",
        sizeBytes: m.attachment!.sizeBytes ?? 0,
        qualityLabel: m.attachment!.qualityLabel,
        isEditedCopy: m.attachment!.isEditedCopy,
        timestamp: m.timestamp,
        senderLabel:
          m.sender === "me"
            ? "أنت"
            : m.senderName || contact.nickname || contact.name,
        message: m,
      }));
  }, [messages, contact.name, contact.nickname]);

  const photoCount = useMemo(
    () => allMedia.filter((m) => m.kind === "image").length,
    [allMedia]
  );
  const videoCount = useMemo(
    () => allMedia.filter((m) => m.kind === "video").length,
    [allMedia]
  );

  const filteredMedia = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMedia.filter((item) => {
      if (filter !== "all" && item.kind !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.senderLabel.toLowerCase().includes(q)
      );
    });
  }, [allMedia, filter, searchQuery]);

  const groupedSections = useMemo(() => {
    const groups: Array<{ label: string; items: Array<{ item: SharedMediaItem; flatIndex: number }> }> = [];
    const map = new Map<string, Array<{ item: SharedMediaItem; flatIndex: number }>>();
    filteredMedia.forEach((item, flatIndex) => {
      const label = getDateGroupLabel(item.timestamp);
      const list = map.get(label);
      if (list) {
        list.push({ item, flatIndex });
      } else {
        const nextList = [{ item, flatIndex }];
        map.set(label, nextList);
        groups.push({ label, items: nextList });
      }
    });
    return groups;
  }, [filteredMedia]);

  const activeItem =
    activeIndex !== null && filteredMedia[activeIndex]
      ? filteredMedia[activeIndex]
      : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeIndex !== null) {
          setActiveIndex(null);
        } else {
          onClose();
        }
        return;
      }
      if (activeIndex === null || filteredMedia.length === 0) return;
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredMedia.length
        );
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredMedia.length) % filteredMedia.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filteredMedia.length, onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl h-[100dvh] sm:h-[88vh] sm:rounded-3xl bg-white dark:bg-[#0D121C] text-slate-900 dark:text-slate-100 border-0 sm:border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Bar */}
        <header className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0 bg-slate-50/80 dark:bg-[#0B0F17]">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={contact.avatar}
              alt={contact.nickname || contact.name}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-semibold truncate">
                معرض الوسائط المشتركة — {contact.nickname || contact.name}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                <span>{allMedia.length} عنصر</span>
                <span aria-hidden="true">·</span>
                <span>{photoCount} صورة</span>
                <span aria-hidden="true">·</span>
                <span>{videoCount} فيديو</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق معرض المحادثة"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Filter & Search Toolbar */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 w-fit">
            {[
              { id: "all" as const, label: `الكل (${allMedia.length})` },
              { id: "image" as const, label: `الصور (${photoCount})` },
              { id: "video" as const, label: `الفيديوهات (${videoCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setActiveIndex(null);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filter === tab.id
                    ? "bg-sky-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-1 sm:max-w-md justify-end">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveIndex(null);
                }}
                placeholder="ابحث في الصور والفيديوهات..."
                className="w-full min-h-[40px] pr-9 pl-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onPickDeviceMedia();
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة وسائط</span>
            </button>
          </div>
        </div>

        {/* Media Grid Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {filteredMedia.length === 0 ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center px-4 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400">
                {filter === "video" ? (
                  <Film className="w-8 h-8" />
                ) : (
                  <ImageIcon className="w-8 h-8" />
                )}
              </div>
              <div className="space-y-1 max-w-sm">
                <div className="text-sm font-semibold">
                  {allMedia.length === 0
                    ? "لا توجد صور أو فيديوهات مشتركة في هذه المحادثة بعد"
                    : "لا توجد نتائج مطابقة للبحث أو التصفية"}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {allMedia.length === 0
                    ? "كل صورة أو فيديو يتم إرساله أو استلامه في هذه المحادثة سيظهر هنا مرتباً لسهولة التصفح."
                    : "جرّب تغيير نوع التصفية أو مسح نص البحث لعرض جميع الوسائط."}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {allMedia.length === 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCamera();
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                      <span>فتح الكاميرا</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onPickDeviceMedia();
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>إرسال من الجهاز</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter("all");
                      setSearchQuery("");
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
                  >
                    عرض كل الوسائط
                  </button>
                )}
              </div>
            </div>
          ) : (
            groupedSections.map((group) => (
              <section key={group.label} className="space-y-3">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/70 dark:border-slate-800/70">
                  <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {group.label}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono-tabular">
                    {group.items.length}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {group.items.map(({ item, flatIndex }) => {
                    const isBroken = Boolean(brokenIds[item.id]);
                    const timeStr = new Date(item.timestamp).toLocaleTimeString("ar-SA", {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(flatIndex)}
                        className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-transform active:scale-[0.98]"
                      >
                        {isBroken ? (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-3 text-slate-400 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800">
                            <ImageOff className="w-6 h-6" />
                            <span className="text-[11px] truncate max-w-full">
                              {item.name}
                            </span>
                          </div>
                        ) : item.kind === "video" ? (
                          <>
                            <video
                              src={item.url}
                              muted
                              playsInline
                              preload="metadata"
                              onError={() =>
                                setBrokenIds((prev) => ({ ...prev, [item.id]: true }))
                              }
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200 bg-black"
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span className="w-11 h-11 rounded-full bg-black/65 border border-white/25 text-white flex items-center justify-center shadow-lg">
                                <Play className="w-5 h-5 fill-white ml-0.5" />
                              </span>
                            </div>
                          </>
                        ) : (
                          <img
                            src={item.url}
                            alt={item.caption || item.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        )}

                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                          <div className="flex items-center justify-between gap-1 text-[10px] opacity-90 font-mono-tabular">
                            <span className="truncate flex items-center gap-1">
                              {item.kind === "video" && (
                                <Video className="w-3 h-3 shrink-0" />
                              )}
                              <span>{item.senderLabel}</span>
                            </span>
                            <span className="shrink-0">{timeStr}</span>
                          </div>
                          {(item.caption || item.name) && (
                            <div className="text-[11px] font-medium truncate mt-0.5">
                              {item.caption || item.name}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>

      {/* Interactive Fullscreen Media Viewer */}
      {activeItem && activeIndex !== null && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setActiveIndex(null);
          }}
          className="fixed inset-0 z-[60] bg-black/95 text-white flex flex-col"
        >
          {/* Viewer Header */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4 border-b border-white/10 shrink-0"
          >
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {activeItem.caption || activeItem.name}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-tabular">
                <span>{activeItem.senderLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {new Date(activeItem.timestamp).toLocaleString("ar-SA", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                {activeItem.sizeBytes > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{formatFileSize(activeItem.sizeBytes)}</span>
                  </>
                )}
                {activeItem.qualityLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{activeItem.qualityLabel}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-400 font-mono-tabular px-2">
                {activeIndex + 1} / {filteredMedia.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="إغلاق العرض"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Stage */}
          <div className="flex-1 relative flex items-center justify-center p-4 sm:p-8 overflow-hidden">
            {filteredMedia.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(
                      (activeIndex - 1 + filteredMedia.length) %
                        filteredMedia.length
                    );
                  }}
                  aria-label="السابق"
                  className="absolute right-3 sm:right-6 z-10 min-h-[48px] min-w-[48px] rounded-full bg-black/60 hover:bg-black/80 border border-white/15 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex + 1) % filteredMedia.length);
                  }}
                  aria-label="التالي"
                  className="absolute left-3 sm:left-6 z-10 min-h-[48px] min-w-[48px] rounded-full bg-black/60 hover:bg-black/80 border border-white/15 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-full max-w-full flex items-center justify-center"
            >
              {activeItem.kind === "video" ? (
                <video
                  key={activeItem.id}
                  src={activeItem.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[72vh] max-w-full rounded-2xl bg-black shadow-2xl"
                />
              ) : (
                <img
                  src={activeItem.url}
                  alt={activeItem.caption || activeItem.name}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] max-w-full rounded-2xl object-contain shadow-2xl"
                />
              )}
            </div>
          </div>

          {/* Action Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="px-4 sm:px-6 py-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-2.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                const targetId = activeItem.message.id;
                setActiveIndex(null);
                onClose();
                onJumpToMessage(targetId);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium flex items-center gap-2 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>الانتقال إلى الرسالة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const targetMsg = activeItem.message;
                setActiveIndex(null);
                onClose();
                onForwardMessage(targetMsg);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium flex items-center gap-2 transition-colors"
            >
              <Forward className="w-4 h-4" />
              <span>إعادة توجيه</span>
            </button>

            <a
              href={activeItem.url}
              download={activeItem.name}
              className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>تنزيل</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
