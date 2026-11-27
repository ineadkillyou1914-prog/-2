import React, { useMemo, useState } from "react";
import {
  Bookmark,
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  Mic,
  Search,
} from "lucide-react";
import { ChatMessage, Contact } from "../../types/app";
import { fuzzyMatchScore } from "../../utils/crypto";

interface MediaHubViewProps {
  messages: ChatMessage[];
  contacts: Contact[];
  onJumpToChat: (contactId: string) => void;
}

type HubCategory = "images" | "videos" | "audio" | "files" | "starred";

export const MediaHubView: React.FC<MediaHubViewProps> = ({
  messages,
  contacts,
  onJumpToChat,
}) => {
  const [category, setCategory] = useState<HubCategory>("images");
  const [filterQuery, setFilterQuery] = useState("");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const visibleMessages = useMemo(() => {
    const active = messages.filter(
      (m) => m.deletedScope !== "me" && m.deletedScope !== "everyone"
    );

    const byCat = active.filter((m) => {
      if (category === "images") return m.kind === "image";
      if (category === "videos") return m.kind === "video";
      if (category === "audio") return m.kind === "audio";
      if (category === "files") return m.kind === "file";
      if (category === "starred") return Boolean(m.starred);
      return true;
    });

    if (!filterQuery.trim()) return byCat;
    return byCat.filter((m) => {
      const hay = `${m.text} ${m.attachment?.name ?? ""}`;
      return fuzzyMatchScore(filterQuery, hay) >= 0.45;
    });
  }, [messages, category, filterQuery]);

  const getContactName = (id: string) =>
    contacts.find((c) => c.id === id)?.name ?? "محادثة";

  const formatBytes = (bytes?: number) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">
            مراكز الوسائط والرسائل المحفوظة
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            فهرسة تلقائية مشفرة للصور، الفيديوهات، الصوتيات، الملفات، والمحفوظات
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="تصفية ذكية في الوسائط..."
            className="w-full pr-9 pl-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: "images", label: "الصور", icon: ImageIcon },
          { id: "videos", label: "الفيديوهات", icon: Film },
          { id: "audio", label: "الصوتيات", icon: Mic },
          { id: "files", label: "الملفات", icon: FileText },
          { id: "starred", label: "المحفوظات", icon: Bookmark },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategory(tab.id as HubCategory)}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              category === tab.id
                ? "bg-sky-600 text-white"
                : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {visibleMessages.length === 0 ? (
        <div className="p-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-sm text-slate-400">
          لا توجد عناصر مفهرسة في هذا القسم حتى الآن.
        </div>
      ) : category === "images" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleMessages.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121722] flex flex-col"
            >
              <button
                type="button"
                onClick={() => setLightboxUrl(m.attachment?.url ?? null)}
                className="h-48 w-full overflow-hidden bg-slate-900"
              >
                <img
                  src={m.attachment?.url}
                  alt={m.attachment?.name ?? "صورة"}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform"
                />
              </button>
              <div className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">
                    {m.attachment?.name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {getContactName(m.contactId)} ·{" "}
                    {formatBytes(m.attachment?.sizeBytes)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToChat(m.contactId)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] hover:bg-sky-600 hover:text-white transition-colors shrink-0"
                >
                  عرض بالمحادثة
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-[#111622]">
          {visibleMessages.map((m) => (
            <div
              key={m.id}
              className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="text-sm font-medium truncate">
                  {m.attachment?.name || m.text}
                </div>
                <div className="text-xs text-slate-400 font-mono-tabular">
                  {getContactName(m.contactId)} ·{" "}
                  {new Date(m.timestamp).toLocaleDateString("ar-SA")}
                  {m.attachment?.sizeBytes
                    ? ` · ${formatBytes(m.attachment.sizeBytes)}`
                    : ""}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {m.attachment?.url && m.attachment.url !== "#report-pdf" && (
                  <a
                    href={m.attachment.url}
                    download={m.attachment.name}
                    className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onJumpToChat(m.contactId)}
                  className="min-h-[36px] px-3 rounded-xl bg-sky-600/10 text-sky-500 text-xs font-medium hover:bg-sky-600 hover:text-white transition-colors"
                >
                  فتح
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6 cursor-pointer"
        >
          <img
            src={lightboxUrl}
            alt="معاينة"
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
