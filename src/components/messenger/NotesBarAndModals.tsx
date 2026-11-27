import React, { useMemo, useRef, useState } from "react";
import {
  AtSign,
  Check,
  Clock,
  Edit3,
  Globe,
  Plus,
  RefreshCw,
  Send,
  Star,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  Contact,
  NoteAudienceType,
  TempNote,
  UserProfile,
} from "../../types/app";

const QUICK_EMOJIS = ["✨", "☕", "🔥", "🎯", "💭", "🎧", "🌿", "⚡", "❤️", "🤝", "📌", "😊"];

function formatRemainingTime(expiresAt: number): string {
  const diff = Math.max(0, expiresAt - Date.now());
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) return `${hours} س ${mins} د`;
  return `${Math.max(1, mins)} دقيقة`;
}

function getAudienceLabel(audience: NoteAudienceType): string {
  if (audience === "close_friends") return "الأصدقاء المقربون";
  if (audience === "custom") return "مستخدمون محددون";
  return "المتابعون المتبادلون";
}

export function extractMentionIds(
  text: string,
  contacts: Contact[],
  userProfile: UserProfile
): string[] {
  const ids = new Set<string>();
  const matches = text.match(/@[a-zA-Z0-9_.\u0600-\u06FF]+/g) || [];
  for (const token of matches) {
    const lower = token.toLowerCase();
    if (userProfile.username.toLowerCase() === lower) {
      ids.add("me");
      continue;
    }
    const found = contacts.find(
      (c) => !c.isSelfChat && !c.isGroup && c.username.toLowerCase() === lower
    );
    if (found) ids.add(found.id);
  }
  return Array.from(ids);
}

export const MentionRichText: React.FC<{
  text: string;
  contacts: Contact[];
  userProfile: UserProfile;
  onClickMention: (userId: string) => void;
}> = ({ text, contacts, userProfile, onClickMention }) => {
  const parts = text.split(/(@[a-zA-Z0-9_.\u0600-\u06FF]+)/g);
  return (
    <span className="whitespace-pre-wrap break-words leading-relaxed">
      {parts.map((part, idx) => {
        if (!part.startsWith("@")) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        const lower = part.toLowerCase();
        const isMe = userProfile.username.toLowerCase() === lower;
        const contact = contacts.find(
          (c) => !c.isSelfChat && !c.isGroup && c.username.toLowerCase() === lower
        );
        if (!isMe && !contact) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickMention(isMe ? "me" : contact!.id);
            }}
            className="inline text-sky-500 hover:text-sky-400 underline underline-offset-2 font-medium mx-0.5"
          >
            {part}
          </button>
        );
      })}
    </span>
  );
};

interface TempNotesStripProps {
  notes: TempNote[];
  contacts: Contact[];
  userProfile: UserProfile;
  onOpenMyNoteComposer: () => void;
  onOpenFriendNote: (note: TempNote) => void;
}

export const TempNotesStrip: React.FC<TempNotesStripProps> = ({
  notes,
  contacts,
  userProfile,
  onOpenMyNoteComposer,
  onOpenFriendNote,
}) => {
  const now = Date.now();
  const activeNotes = useMemo(
    () => notes.filter((n) => n.expiresAt > now),
    [notes, now]
  );

  const myNote = activeNotes.find((n) => n.userId === "me") ?? null;

  const visibleFriendNotes = useMemo(() => {
    return activeNotes
      .filter((n) => n.userId !== "me")
      .filter((n) => {
        const sender = contacts.find((c) => c.id === n.userId);
        if (!sender || sender.isHidden || sender.isBanned) return false;
        if (n.audienceType === "mutuals") return true;
        if (n.audienceType === "close_friends") return Boolean(sender.isCloseFriend);
        if (n.audienceType === "custom") return n.allowedUserIds.includes("me");
        return true;
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [activeNotes, contacts]);

  return (
    <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-[#0B0F17]/60">
      <div className="flex items-end gap-3 overflow-x-auto pb-1 scrollbar-none">
        {/* Current User Note Card */}
        <button
          type="button"
          onClick={onOpenMyNoteComposer}
          className="flex flex-col items-center shrink-0 w-[78px] group focus:outline-none"
          title={myNote ? "تعديل أو حذف ملاحظتك" : "اترك ملاحظة نصية مؤقتة"}
        >
          <div
            className={`relative mb-[-8px] z-10 px-2.5 py-1.5 rounded-2xl text-[10px] leading-tight max-w-[78px] shadow-sm border transition-transform group-hover:scale-[1.03] ${
              myNote
                ? "bg-sky-600 text-white border-sky-500"
                : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            <div className="line-clamp-2 text-center break-words">
              {myNote ? myNote.content : "اترك ملاحظة..."}
            </div>
            <span
              className={`absolute -bottom-1 right-4 w-2 h-2 rotate-45 ${
                myNote
                  ? "bg-sky-600"
                  : "bg-white dark:bg-slate-800 border-r border-b border-slate-200 dark:border-slate-700"
              }`}
            />
          </div>

          <div className="relative">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-[#0D1119] shadow-sm"
            />
            <span className="absolute -bottom-0.5 -left-0.5 w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center border-2 border-white dark:border-[#0D1119]">
              {myNote ? <Edit3 className="w-2.5 h-2.5" /> : <Plus className="w-3 h-3" />}
            </span>
          </div>

          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate max-w-[76px] mt-1">
            ملاحظتك
          </span>
        </button>

        {/* Friends Active Notes */}
        {visibleFriendNotes.map((note) => {
          const author = contacts.find((c) => c.id === note.userId);
          if (!author) return null;
          const isCloseFriendNote = note.audienceType === "close_friends";
          return (
            <button
              key={note.noteId}
              type="button"
              onClick={() => onOpenFriendNote(note)}
              className="flex flex-col items-center shrink-0 w-[78px] group focus:outline-none"
              title={`عرض ملاحظة ${author.nickname || author.name}`}
            >
              <div
                className={`relative mb-[-8px] z-10 px-2.5 py-1.5 rounded-2xl text-[10px] leading-tight max-w-[78px] shadow-sm border transition-transform group-hover:scale-[1.03] ${
                  isCloseFriendNote
                    ? "bg-emerald-950/90 text-emerald-100 border-emerald-600/50"
                    : "bg-white dark:bg-[#171E2E] text-slate-700 dark:text-slate-100 border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="line-clamp-2 text-center break-words">
                  {note.content}
                </div>
                <span
                  className={`absolute -bottom-1 right-4 w-2 h-2 rotate-45 ${
                    isCloseFriendNote
                      ? "bg-emerald-950/90 border-r border-b border-emerald-600/50"
                      : "bg-white dark:bg-[#171E2E] border-r border-b border-slate-200 dark:border-slate-700"
                  }`}
                />
              </div>

              <div
                className={`relative rounded-full ${
                  isCloseFriendNote ? "p-[2px] bg-emerald-500" : ""
                }`}
              >
                <img
                  src={author.avatar}
                  alt={author.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-[#0D1119] shadow-sm"
                />
              </div>

              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate max-w-[76px] mt-1">
                {author.nickname || author.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface NoteComposerModalProps {
  existingNote: TempNote | null;
  contacts: Contact[];
  userProfile: UserProfile;
  onPublishNew: (payload: {
    content: string;
    mentions: string[];
    audienceType: NoteAudienceType;
    allowedUserIds: string[];
  }) => Promise<void> | void;
  onEditExisting: (
    noteId: string,
    payload: {
      content: string;
      mentions: string[];
      audienceType: NoteAudienceType;
      allowedUserIds: string[];
    }
  ) => Promise<void> | void;
  onDeleteNote: (noteId: string) => Promise<void> | void;
  onToggleCloseFriend: (contactId: string) => void;
  onClose: () => void;
}

export const NoteComposerModal: React.FC<NoteComposerModalProps> = ({
  existingNote,
  contacts,
  userProfile,
  onPublishNew,
  onEditExisting,
  onDeleteNote,
  onToggleCloseFriend,
  onClose,
}) => {
  const [content, setContent] = useState(existingNote?.content ?? "");
  const [audienceType, setAudienceType] = useState<NoteAudienceType>(
    existingNote?.audienceType ?? "mutuals"
  );
  const [allowedUserIds, setAllowedUserIds] = useState<string[]>(
    existingNote?.allowedUserIds ?? []
  );
  const [mentionSearch, setMentionSearch] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const selectableContacts = useMemo(
    () => contacts.filter((c) => !c.isSelfChat && !c.isGroup && !c.isBanned),
    [contacts]
  );

  const closeFriendsList = useMemo(
    () => selectableContacts.filter((c) => c.isCloseFriend),
    [selectableContacts]
  );

  const mentionCandidates = useMemo(() => {
    if (mentionSearch === null) return [];
    const q = mentionSearch.toLowerCase();
    return selectableContacts
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.nickname.toLowerCase().includes(q) ||
          c.username.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [mentionSearch, selectableContacts]);

  const handleTextChange = (val: string) => {
    const trimmedToLimit = val.slice(0, 1000);
    setContent(trimmedToLimit);

    const cursorPos = textareaRef.current?.selectionStart ?? trimmedToLimit.length;
    const beforeCursor = trimmedToLimit.slice(0, cursorPos);
    const match = beforeCursor.match(/(?:^|\s)@([a-zA-Z0-9_.\u0600-\u06FF]*)$/);
    if (match) {
      setMentionSearch(match[1]);
    } else {
      setMentionSearch(null);
    }
  };

  const insertMention = (username: string) => {
    const cursorPos = textareaRef.current?.selectionStart ?? content.length;
    const before = content.slice(0, cursorPos);
    const after = content.slice(cursorPos);
    const replacedBefore = before.replace(/@([a-zA-Z0-9_.\u0600-\u06FF]*)$/, `${username} `);
    const next = (replacedBefore + after).slice(0, 1000);
    setContent(next);
    setMentionSearch(null);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const insertQuickMention = (username: string) => {
    const spacer = content && !content.endsWith(" ") && !content.endsWith("\n") ? " " : "";
    const next = `${content}${spacer}${username} `.slice(0, 1000);
    setContent(next);
    textareaRef.current?.focus();
  };

  const toggleAllowedUser = (cid: string) => {
    setAllowedUserIds((prev) =>
      prev.includes(cid) ? prev.filter((id) => id !== cid) : [...prev, cid]
    );
  };

  const canSubmit =
    content.trim().length > 0 &&
    content.length <= 1000 &&
    (audienceType !== "custom" || allowedUserIds.length > 0);

  const handleAction = async (mode: "save_edit" | "publish_new") => {
    if (!canSubmit || saving) return;
    setSaving(true);
    try {
      const mentions = extractMentionIds(content, contacts, userProfile);
      const payload = {
        content: content.trim(),
        mentions,
        audienceType,
        allowedUserIds: audienceType === "custom" ? allowedUserIds : [],
      };
      if (mode === "save_edit" && existingNote) {
        await onEditExisting(existingNote.noteId, payload);
      } else {
        await onPublishNew(payload);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[100dvh] sm:max-h-[90dvh] sm:rounded-3xl bg-white dark:bg-[#101622] text-slate-900 dark:text-slate-100 border-0 sm:border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-9 h-9 rounded-full object-cover border border-sky-500/40"
            />
            <div>
              <h3 className="font-display text-sm font-semibold">
                {existingNote ? "تعديل الملاحظة المؤقتة" : "إضافة ملاحظة نصية (24 ساعة)"}
              </h3>
              <p className="text-[11px] text-slate-400">
                {existingNote
                  ? `متبقي ${formatRemainingTime(existingNote.expiresAt)} للاختفاء التلقائي`
                  : "تظهر أعلى المحادثات وتختفي تلقائياً بعد 24 ساعة"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Note Input + Live @mention Autocomplete */}
          <div className="relative space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>نص الملاحظة (يدعم الأسطر الجديدة و @المنشن)</span>
              <span
                className={`font-mono-tabular ${
                  content.length >= 950
                    ? "text-amber-500 font-semibold"
                    : "text-slate-400"
                }`}
              >
                {content.length} / 1000
              </span>
            </div>

            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => handleTextChange(e.target.value)}
              rows={5}
              placeholder="شارك فكرة، حالة مزاجية، أو اذكر صديقاً باستخدام @..."
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm leading-relaxed focus:outline-none focus:border-sky-500 resize-y"
            />

            {/* @mention dropdown */}
            {mentionSearch !== null && mentionCandidates.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-[#171F30] border border-slate-200 dark:border-slate-700 shadow-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {mentionCandidates.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => insertMention(c.username)}
                    className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-right hover:bg-sky-500/10 transition-colors"
                  >
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium truncate">
                        {c.nickname || c.name}
                      </div>
                      <div className="text-[11px] text-sky-500 font-mono-tabular truncate">
                        {c.username}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Quick Emojis & Mention Shortcut */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleTextChange(`${content}@`)}
                className="px-2.5 py-1.5 rounded-xl bg-sky-500/10 text-sky-500 text-xs font-medium flex items-center gap-1 shrink-0"
              >
                <AtSign className="w-3.5 h-3.5" />
                <span>منشن</span>
              </button>
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() =>
                    setContent((prev) => `${prev}${em}`.slice(0, 1000))
                  }
                  className="min-w-[34px] min-h-[34px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm shrink-0"
                >
                  {em}
                </button>
              ))}
            </div>

            {selectableContacts.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[11px] text-slate-400">إشارة سريعة:</span>
                {selectableContacts.slice(0, 5).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => insertQuickMention(c.username)}
                    className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 hover:text-sky-500 text-[11px] transition-colors"
                  >
                    {c.username}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Audience Controls */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-semibold text-slate-400 block">
              من يمكنه رؤية هذه الملاحظة؟
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: "mutuals",
                    label: "المتابعون المتبادلون",
                    icon: Globe,
                    desc: "كل جهات الاتصال",
                  },
                  {
                    id: "close_friends",
                    label: "الأصدقاء المقربون",
                    icon: Star,
                    desc: `${closeFriendsList.length} صديق مقرب`,
                  },
                  {
                    id: "custom",
                    label: "مستخدمون محددون",
                    icon: UserCheck,
                    desc: `${allowedUserIds.length} محدد`,
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAudienceType(opt.id)}
                  className={`p-3 rounded-2xl border text-right transition-colors ${
                    audienceType === opt.id
                      ? "border-sky-500 bg-sky-500/10 text-sky-500"
                      : "border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <opt.icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </div>
                  <div className="text-[10px] opacity-75 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>

            {audienceType === "close_friends" && (
              <div className="p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                <div className="text-[11px] font-medium text-emerald-500">
                  إدارة قائمة الأصدقاء المقربين:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectableContacts.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onToggleCloseFriend(c.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 border ${
                        c.isCloseFriend
                          ? "bg-emerald-600 text-white border-emerald-500"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400"
                      }`}
                    >
                      <span>{c.nickname || c.name}</span>
                      {c.isCloseFriend && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {audienceType === "custom" && (
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2 max-h-40 overflow-y-auto">
                <div className="text-[11px] text-slate-400">
                  اختر الأشخاص المصرح لهم بمشاهدة الملاحظة ({allowedUserIds.length}):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {selectableContacts.map((c) => {
                    const checked = allowedUserIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleAllowedUser(c.id)}
                        className={`p-2 rounded-xl border flex items-center justify-between text-right text-xs ${
                          checked
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={c.avatar}
                            alt={c.name}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <span className="truncate">{c.nickname || c.name}</span>
                        </div>
                        {checked && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2 bg-slate-50/70 dark:bg-[#0B0F17]">
          {existingNote ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!canSubmit || saving}
                onClick={() => handleAction("save_edit")}
                className="min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>حفظ التعديلات</span>
              </button>
              <button
                type="button"
                disabled={!canSubmit || saving}
                onClick={() => handleAction("publish_new")}
                className="min-h-[44px] rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-40 text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>ملاحظة جديدة (تصفير 24س)</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  setSaving(true);
                  await onDeleteNote(existingNote.noteId);
                  setSaving(false);
                  onClose();
                }}
                className="sm:col-span-2 min-h-[40px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف الملاحظة نهائياً</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!canSubmit || saving}
              onClick={() => handleAction("publish_new")}
              className="w-full min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>نشر الملاحظة الآن (24 ساعة)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface NoteViewerModalProps {
  note: TempNote;
  author: Contact;
  contacts: Contact[];
  userProfile: UserProfile;
  onReplyDM: (contactId: string, replyText: string, notePreview: string) => void;
  onOpenContactProfile: (contactId: string) => void;
  onClose: () => void;
}

export const NoteViewerModal: React.FC<NoteViewerModalProps> = ({
  note,
  author,
  contacts,
  userProfile,
  onReplyDM,
  onOpenContactProfile,
  onClose,
}) => {
  const [replyText, setReplyText] = useState("");

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onReplyDM(author.id, replyText.trim(), note.content);
    setReplyText("");
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101622] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]"
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenContactProfile(author.id);
            }}
            className="flex items-center gap-3 min-w-0 text-right hover:opacity-80"
          >
            <img
              src={author.avatar}
              alt={author.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-sky-500/40 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {author.nickname || author.name}
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <span className="font-mono-tabular text-sky-500">{author.username}</span>
                <span aria-hidden="true">·</span>
                <span>{getAudienceLabel(note.audienceType)}</span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#161E2F] border border-slate-200/80 dark:border-slate-800 text-sm leading-relaxed">
            <MentionRichText
              text={note.content}
              contacts={contacts}
              userProfile={userProfile}
              onClickMention={(targetId) => {
                onClose();
                if (targetId !== "me") {
                  onOpenContactProfile(targetId);
                }
              }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-sky-500" />
              تختفي خلال {formatRemainingTime(note.expiresAt)}
            </span>
            {note.updatedAt > note.createdAt + 2000 && (
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                معدّلة
              </span>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSendReply}
          className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-slate-50/70 dark:bg-[#0B0F17]"
        >
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={`رد برسالة خاصة على ${author.nickname || author.name}...`}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={!replyText.trim()}
            className="min-h-[42px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>إرسال</span>
          </button>
        </form>
      </div>
    </div>
  );
};
