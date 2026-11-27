import React, { useState } from "react";
import {
  Archive,
  Clock,
  Image as ImageIcon,
  Plus,
  Send,
  Type,
  X,
} from "lucide-react";
import { StoryItem } from "../../types/app";

interface StoriesViewProps {
  stories: StoryItem[];
  onCreateTextStory: (caption: string) => void;
  onCreateImageStoryClick: () => void;
  onSimulate24hExpiry: () => void;
  onReplyToStory: (contactId: string, caption: string, replyText: string) => void;
}

export const StoriesView: React.FC<StoriesViewProps> = ({
  stories,
  onCreateTextStory,
  onCreateImageStoryClick,
  onSimulate24hExpiry,
  onReplyToStory,
}) => {
  const [filter, setFilter] = useState<"active" | "archive">("active");
  const [viewingStory, setViewingStory] = useState<StoryItem | null>(null);
  const [showTextCreator, setShowTextCreator] = useState(false);
  const [textCaption, setTextCaption] = useState("");
  const [storyReply, setStoryReply] = useState("");

  const now = Date.now();
  const activeStories = stories.filter((s) => !s.archived && s.expiresAt > now);
  const archivedStories = stories.filter((s) => s.archived || s.expiresAt <= now);

  const visibleStories = filter === "active" ? activeStories : archivedStories;

  const formatRemaining = (expiresAt: number) => {
    const diffH = Math.max(0, Math.ceil((expiresAt - now) / (1000 * 60 * 60)));
    return diffH > 0 ? `تنتهي خلال ${diffH} ساعة` : "مؤرشفة";
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">الحالات وأرشيف القصص</h2>
          <p className="text-xs text-slate-400 mt-1">
            تستمر كل حالة لمدة 24 ساعة ثم تنتقل تلقائياً إلى الأرشيف المشفر
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowTextCreator((v) => !v)}
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium flex items-center gap-1.5"
          >
            <Type className="w-4 h-4" />
            <span>حالة نصية</span>
          </button>
          <button
            type="button"
            onClick={onCreateImageStoryClick}
            className="min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <ImageIcon className="w-4 h-4" />
            <span>حالة صورة (مع المحرر)</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs + 24h Simulator */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setFilter("active")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === "active"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500"
            }`}
          >
            النشطة خلال 24 ساعة ({activeStories.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("archive")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === "archive"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500"
            }`}
          >
            أرشيف القصص ({archivedStories.length})
          </button>
        </div>

        {activeStories.length > 0 && (
          <button
            type="button"
            onClick={onSimulate24hExpiry}
            className="min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>نقل المنتهية للأرشيف</span>
          </button>
        )}
      </div>

      {showTextCreator && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!textCaption.trim()) return;
            onCreateTextStory(textCaption.trim());
            setTextCaption("");
            setShowTextCreator(false);
          }}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={textCaption}
            onChange={(e) => setTextCaption(e.target.value)}
            placeholder="اكتب نص الحالة الجديدة (تختفي خلال 24 ساعة)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[40px] px-5 rounded-xl bg-sky-600 text-white text-xs font-medium flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>نشر الحالة</span>
          </button>
        </form>
      )}

      {visibleStories.length === 0 ? (
        <div className="p-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-sm text-slate-400">
          {filter === "active"
            ? "لا توجد حالات نشطة حالياً."
            : "أرشيف القصص فارغ حالياً."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleStories.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setViewingStory(st)}
              className="group text-right rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121722] hover:border-sky-500/50 transition-all flex flex-col"
            >
              <div className="relative h-56 w-full overflow-hidden bg-slate-900">
                {st.kind === "image" && st.mediaUrl ? (
                  <img
                    src={st.mediaUrl}
                    alt={st.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${
                      st.bgGradient ?? "from-slate-900 to-sky-950"
                    } p-6 flex items-center justify-center text-center text-white text-sm leading-relaxed`}
                  >
                    {st.caption}
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute bottom-3 right-3 left-3 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={st.authorAvatar}
                      alt={st.authorName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-white/40"
                    />
                    <span className="text-xs font-medium truncate">{st.authorName}</span>
                  </div>
                  <span className="text-[11px] text-slate-200 font-mono-tabular flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />
                    {formatRemaining(st.expiresAt)}
                  </span>
                </div>
              </div>
              <div className="p-3.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                {st.caption}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Story Viewer */}
      {viewingStory && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <div className="w-full max-w-md h-[84dvh] rounded-3xl overflow-hidden bg-slate-900 border border-white/10 relative flex flex-col justify-between">
            {viewingStory.kind === "image" && viewingStory.mediaUrl ? (
              <img
                src={viewingStory.mediaUrl}
                alt={viewingStory.caption}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div
                className={`absolute inset-0 bg-gradient-to-br ${
                  viewingStory.bgGradient ?? "from-slate-900 via-sky-950 to-slate-900"
                } flex items-center justify-center p-8 text-center text-white text-lg leading-relaxed`}
              >
                {viewingStory.caption}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/80 pointer-events-none" />

            {/* Top Author Bar */}
            <div className="relative z-10 p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <img
                  src={viewingStory.authorAvatar}
                  alt={viewingStory.authorName}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-white/30"
                />
                <div>
                  <div className="text-sm font-medium">{viewingStory.authorName}</div>
                  <div className="text-[11px] text-slate-300 font-mono-tabular">
                    {viewingStory.authorUsername} · {formatRemaining(viewingStory.expiresAt)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingStory(null)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Caption & Reply */}
            <div className="relative z-10 p-4 space-y-3">
              {viewingStory.kind === "image" && (
                <p className="text-sm text-white text-center">{viewingStory.caption}</p>
              )}
              {viewingStory.contactId !== "me" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!storyReply.trim()) return;
                    onReplyToStory(
                      viewingStory.contactId,
                      viewingStory.caption,
                      storyReply.trim()
                    );
                    setStoryReply("");
                    setViewingStory(null);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={storyReply}
                    onChange={(e) => setStoryReply(e.target.value)}
                    placeholder="رد مشفر على الحالة..."
                    className="flex-1 px-4 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white placeholder:text-slate-300 text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-10 h-10 rounded-full bg-sky-600 text-white flex items-center justify-center"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
