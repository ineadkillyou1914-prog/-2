import React, { useState } from "react";
import {
  Ban,
  Bell,
  BellOff,
  Check,
  EyeOff,
  FileText,
  MapPin,
  Pin,
  PinOff,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { ChatMessage, Contact } from "../../types/app";
import { VoiceMessagePlayer } from "./VoiceMessagePlayer";

interface ChatLongPressPeekModalProps {
  contact: Contact;
  messages: ChatMessage[];
  onTogglePin: (contactId: string) => void;
  onHideChat: (contactId: string, passcode: string) => void;
  onToggleBan: (contactId: string) => void;
  onClearChat: (contactId: string, scope: "me" | "everyone") => void;
  onToggleMute: (contactId: string) => void;
  onClose: () => void;
}

export const ChatLongPressPeekModal: React.FC<ChatLongPressPeekModalProps> = ({
  contact,
  messages,
  onTogglePin,
  onHideChat,
  onToggleBan,
  onClearChat,
  onToggleMute,
  onClose,
}) => {
  const [showHidePrompt, setShowHidePrompt] = useState(false);
  const [hideCode, setHideCode] = useState(contact.hiddenPasscode ?? "");
  const [hideError, setHideError] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const peekMessages = messages.filter(
    (m) =>
      m.contactId === contact.id &&
      m.deletedScope !== "me" &&
      m.deletedScope !== "everyone"
  );

  const handleConfirmHide = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = hideCode.trim();
    if (cleaned.length < 2) {
      setHideError("أدخل رمزاً سرياً من حرفين أو رقمين على الأقل");
      return;
    }
    onHideChat(contact.id, cleaned);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/25 flex flex-col justify-between p-2 sm:p-4 gap-2 sm:gap-3"
    >
      {/* Top Half: Silent Stealth Chat Peek (Scroll & Inspect Media without Reading Receipts) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl mx-auto h-[50dvh] rounded-3xl bg-white dark:bg-[#0E131D] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Peek Header */}
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/70 dark:bg-[#0B0F17]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={contact.avatar}
              alt={contact.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-sky-500/40 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {contact.isSelfChat
                  ? "النفس / الرسائل المحفوظة"
                  : contact.isGroup
                  ? contact.name
                  : contact.nickname || contact.name}
              </div>
              <div className="text-[11px] text-emerald-500 flex items-center gap-1 truncate">
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span>معاينة صامتة · اضغط بالخارج للإغلاق</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Read-Only Messages + Playable Media */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-slate-50/40 dark:bg-[#090D15]">
          {peekMessages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              لا توجد رسائل في هذه المحادثة بعد
            </div>
          ) : (
            peekMessages.map((m) => {
              const isMe = m.sender === "me";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs space-y-1.5 ${
                      isMe
                        ? "bg-sky-600 text-white"
                        : "bg-white dark:bg-[#161E2F] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {contact.isGroup && !isMe && m.senderName && (
                      <div className="text-[10px] font-semibold text-sky-500">
                        {m.senderName}
                      </div>
                    )}

                    {m.kind === "image" && m.attachment?.url && (
                      <button
                        type="button"
                        onClick={() => setLightboxImage(m.attachment!.url)}
                        className="block w-full rounded-xl overflow-hidden"
                      >
                        <img
                          src={m.attachment.url}
                          alt={m.attachment.name}
                          className="max-h-44 w-full object-cover rounded-xl"
                        />
                      </button>
                    )}

                    {m.kind === "video" && m.attachment?.url && (
                      <video
                        src={m.attachment.url}
                        controls
                        playsInline
                        className="max-h-48 w-full rounded-xl bg-black"
                      />
                    )}

                    {m.kind === "audio" && m.attachment && (
                      <VoiceMessagePlayer
                        url={m.attachment.url}
                        durationSec={m.attachment.durationSec}
                        isMe={isMe}
                      />
                    )}

                    {m.kind === "file" && m.attachment && (
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-black/15">
                        <FileText className="w-4 h-4 shrink-0" />
                        <span className="truncate font-mono-tabular">
                          {m.attachment.name}
                        </span>
                      </div>
                    )}

                    {m.kind === "location" && m.location && (
                      <a
                        href={`https://maps.google.com/?q=${m.location.lat},${m.location.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-black/15 hover:bg-black/25 transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-semibold truncate">
                            {m.location.label || "موقع جغرافي مشارك"}
                          </div>
                          <div className="text-[10px] font-mono-tabular opacity-80">
                            {m.location.lat.toFixed(5)}, {m.location.lng.toFixed(5)}
                          </div>
                        </div>
                      </a>
                    )}

                    {m.kind === "gif" && m.gifUrl && (
                      <img
                        src={m.gifUrl}
                        alt={m.gifTitle || "GIF"}
                        className="max-h-36 rounded-xl object-cover"
                      />
                    )}

                    {m.text && (
                      <p className="whitespace-pre-wrap break-words leading-relaxed">
                        {m.text}
                      </p>
                    )}

                    <div className="text-[10px] opacity-70 font-mono-tabular text-left">
                      {new Date(m.timestamp).toLocaleTimeString("ar-SA", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Half: Stacked Action Sheet in Exact Order */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl mx-auto max-h-[44dvh] overflow-y-auto rounded-3xl bg-white dark:bg-[#101622] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 space-y-1.5"
      >
        {showHidePrompt ? (
          <form onSubmit={handleConfirmHide} className="p-3 space-y-3">
            <div className="text-xs font-semibold">
              تحديد الكود السري لإخفاء محادثة ({contact.nickname || contact.name})
            </div>
            <p className="text-[11px] text-slate-400">
              ستختفي المحادثة تماماً من القائمة ومن البحث ولن تظهر إلا عند كتابة هذا الكود في خانة البحث.
            </p>
            <input
              type="text"
              autoFocus
              value={hideCode}
              onChange={(e) => {
                setHideCode(e.target.value);
                setHideError(null);
              }}
              placeholder="اكتب الكود السري..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
            />
            {hideError && <div className="text-[11px] text-rose-500">{hideError}</div>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 min-h-[42px] rounded-xl bg-sky-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>تأكيد الإخفاء</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHidePrompt(false)}
                className="min-h-[42px] px-4 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs"
              >
                رجوع
              </button>
            </div>
          </form>
        ) : showClearConfirm ? (
          <div className="p-3 space-y-2.5">
            <div className="text-xs font-semibold">مسح محتوى الدردشة</div>
            <button
              type="button"
              onClick={() => {
                onClearChat(contact.id, "me");
                onClose();
              }}
              className="w-full min-h-[42px] rounded-xl bg-rose-600/15 text-rose-500 hover:bg-rose-600/25 text-xs font-medium"
            >
              مسح الدردشة لدي فقط
            </button>
            <button
              type="button"
              onClick={() => {
                onClearChat(contact.id, "everyone");
                onClose();
              }}
              className="w-full min-h-[42px] rounded-xl bg-rose-600 text-white hover:bg-rose-500 text-xs font-medium"
            >
              مسح الدردشة لدى الجميع
            </button>
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              className="w-full min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs"
            >
              إلغاء
            </button>
          </div>
        ) : (
          <>
            {/* 1. Pin / Unpin */}
            <button
              type="button"
              onClick={() => {
                onTogglePin(contact.id);
                onClose();
              }}
              className="w-full min-h-[46px] px-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between text-sm font-medium transition-colors"
            >
              <div className="flex items-center gap-3">
                {contact.isPinned ? (
                  <PinOff className="w-4 h-4 text-sky-500" />
                ) : (
                  <Pin className="w-4 h-4 text-sky-500" />
                )}
                <span>
                  {contact.isPinned ? "إزالة تثبيت المحادثة" : "تثبيت المحادثة في الأعلى"}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                {contact.isPinned ? "مثبتة" : ""}
              </span>
            </button>

            {/* 2. Hide Chat */}
            {!contact.isSelfChat && (
              <button
                type="button"
                onClick={() => {
                  if (contact.hiddenPasscode && contact.hiddenPasscode.trim().length >= 2) {
                    onHideChat(contact.id, contact.hiddenPasscode);
                    onClose();
                  } else {
                    setShowHidePrompt(true);
                  }
                }}
                className="w-full min-h-[46px] px-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between text-sm font-medium transition-colors"
              >
                <div className="flex items-center gap-3">
                  <EyeOff className="w-4 h-4 text-amber-500" />
                  <span>إخفاء المحادثة بكود سري</span>
                </div>
              </button>
            )}

            {/* 3. Ban / Unban */}
            {!contact.isSelfChat && (
              <button
                type="button"
                onClick={() => {
                  onToggleBan(contact.id);
                  onClose();
                }}
                className="w-full min-h-[46px] px-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between text-sm font-medium text-rose-500 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Ban className="w-4 h-4" />
                  <span>{contact.isBanned ? "رفع حظر المحادثة" : "حظر المحادثة"}</span>
                </div>
              </button>
            )}

            {/* 4. Clear Chat */}
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="w-full min-h-[46px] px-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between text-sm font-medium text-rose-500 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Trash2 className="w-4 h-4" />
                <span>مسح الدردشة</span>
              </div>
            </button>

            {/* 5. Mute / Unmute Notifications */}
            <button
              type="button"
              onClick={() => {
                onToggleMute(contact.id);
                onClose();
              }}
              className="w-full min-h-[46px] px-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between text-sm font-medium transition-colors"
            >
              <div className="flex items-center gap-3">
                {contact.isMuted ? (
                  <Bell className="w-4 h-4 text-emerald-500" />
                ) : (
                  <BellOff className="w-4 h-4 text-slate-400" />
                )}
                <span>
                  {contact.isMuted ? "إلغاء كتم الإشعارات" : "كتم الإشعارات"}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                {contact.isMuted ? "مكتومة" : ""}
              </span>
            </button>
          </>
        )}
      </div>

      {/* Full Image Lightbox during peek */}
      {lightboxImage && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setLightboxImage(null);
          }}
          className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4"
        >
          <img
            src={lightboxImage}
            alt="معاينة كاملة"
            className="max-w-full max-h-[90dvh] rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
