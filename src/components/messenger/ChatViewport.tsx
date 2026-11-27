import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Ban,
  Bookmark,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Columns2,
  Copy,
  Edit3,
  FileText,
  Forward,
  Gamepad2,
  Gift,
  Hash,
  Image as ImageIcon,
  ImageOff,
  Images,
  Keyboard,
  Link2,
  Lock,
  MapPin,
  Mic,
  MicOff,
  MoreVertical,
  Music,
  Palette,
  Paperclip,
  Phone,
  Pin,
  Plus,
  Reply,
  Search,
  Send,
  Shield,
  Smile,
  Star,
  Timer,
  Trash2,
  UserMinus,
  Users,
  Video,
  X,
} from "lucide-react";
import { ChatGamesModal } from "./ChatGamesModal";
import { VoiceMessagePlayer } from "./VoiceMessagePlayer";
import { ThemeLivePreviewModal } from "./ThemeLivePreviewModal";
import { SharedMediaGalleryModal } from "./SharedMediaGalleryModal";
import {
  CHAT_THEMES,
  ChatThemeCategory,
  ChatThemeDefinition,
  getChatThemeById,
} from "../../data/chatThemes";
import {
  AppearanceConfig,
  BubbleStyle,
  ChatBackgroundPreset,
  ChatMessage,
  Contact,
  GifCardData,
  ThemeCustomOverrides,
} from "../../types/app";
import {
  ANIMATED_GIFS,
  EMOJI_CATEGORIES,
  INTERACTIVE_GIFTS,
  STICKER_PACK,
} from "../../data/seedData";
import { APP_GALLERY_IMAGES } from "../../data/appGallery";

interface WebMediaPackItem {
  id: string;
  title: string;
  url: string;
  previewUrl?: string;
  source?: string;
}

interface ChatViewportProps {
  contact: Contact;
  allContacts: Contact[];
  messages: ChatMessage[];
  appearance: AppearanceConfig;
  hasActiveStory?: boolean;
  isSplitView?: boolean;
  onToggleSplitView?: () => void;
  onBackMobile?: () => void;
  onOpenContactProfile: () => void;
  onOpenContactStory?: () => void;
  onSendMessage: (payload: {
    kind: ChatMessage["kind"];
    text: string;
    replyToId?: string;
    attachment?: ChatMessage["attachment"];
    location?: ChatMessage["location"];
    giftType?: ChatMessage["giftType"];
    gifData?: GifCardData;
    gifUrl?: string;
    gifTitle?: string;
    stickerUrl?: string;
    selfDestructSeconds?: number;
    scheduleDelayMs?: number;
    tags?: string[];
  }) => void;
  onEditMessage: (messageId: string, newText: string, editedByAdmin?: boolean) => void;
  onDeleteMessage: (
    messageId: string,
    scope: "me" | "recipient" | "everyone"
  ) => void;
  onUpdateContact?: (updated: Contact) => void;
  onClearChat: (scope: "me" | "everyone") => void;
  onDeleteChat?: () => void;
  onToggleStarMessage: (messageId: string) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onForwardMessage: (messageId: string, targetContactId: string) => void;
  onOpenMediaEditor: (url: string, name: string, kind: "image" | "video") => void;
  onOpenCamera: () => void;
  onStartCall: (type: "voice" | "video") => void;
  onToggleBanContact?: () => void;
  favoriteThemeIds?: string[];
  onToggleFavoriteTheme?: (themeId: string) => void;
}

const ACCENT_MAP: Record<AppearanceConfig["accent"], string> = {
  sapphire: "bg-sky-600 text-white",
  emerald: "bg-emerald-600 text-white",
  amber: "bg-amber-600 text-white",
  crimson: "bg-rose-600 text-white",
  indigo: "bg-indigo-600 text-white",
  teal: "bg-teal-600 text-white",
  violet: "bg-violet-600 text-white",
  rose: "bg-pink-600 text-white",
  cyan: "bg-cyan-600 text-white",
  slate: "bg-slate-700 text-white",
};

const BG_MAP: Record<ChatBackgroundPreset, string> = {
  default: "bg-slate-50 dark:bg-[#090C12]",
  obsidian: "bg-[#080A0F] text-slate-100",
  abyss: "bg-gradient-to-b from-[#071120] via-[#091529] to-[#060D18] text-slate-100",
  aurora: "bg-gradient-to-br from-[#041C18] via-[#0B2E2B] to-[#0F172A] text-slate-100",
  dunes: "bg-gradient-to-br from-[#261409] via-[#17100B] to-[#090C12] text-slate-100",
  graphite: "bg-gradient-to-b from-[#161920] to-[#0D1015] text-slate-100",
  grid: "bg-slate-50 dark:bg-[#0A0E15] bg-[radial-gradient(rgba(148,163,184,0.16)_1px,transparent_1px)] [background-size:20px_20px]",
  sand: "bg-[#FAF6EE] dark:bg-[#191610]",
  sage: "bg-[#F2F7F4] dark:bg-[#0E1713]",
  rose: "bg-[#FDF4F6] dark:bg-[#1A0F14]",
  "custom-media": "bg-[#070A10] text-slate-100",
};

const QUICK_REACTION_EMOJIS = ["❤️", "👍", "😂", "😮", "😢", "🔥", "👏"];
const SELF_CHAT_TAGS = ["#مهم", "#رابط", "#ملف", "#فكرة", "#مراجعة"];

export const ChatViewport: React.FC<ChatViewportProps> = ({
  contact,
  allContacts,
  messages,
  appearance,
  hasActiveStory,
  isSplitView,
  onToggleSplitView,
  onBackMobile,
  onOpenContactProfile,
  onOpenContactStory,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onUpdateContact,
  onClearChat,
  onDeleteChat,
  onToggleStarMessage,
  onToggleReaction,
  onForwardMessage,
  onOpenMediaEditor,
  onOpenCamera,
  onStartCall,
  onToggleBanContact,
  favoriteThemeIds,
  onToggleFavoriteTheme,
}) => {
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<ChatMessage | null>(null);
  const [centeredMsgTarget, setCenteredMsgTarget] = useState<ChatMessage | null>(null);
  const [msgAnchorRect, setMsgAnchorRect] = useState<{
    top: number;
    bottom: number;
    left: number;
    right: number;
  } | null>(null);
  const [showMoreEmojisInOverlay, setShowMoreEmojisInOverlay] = useState(false);
  const [swipingReplyMsgId, setSwipingReplyMsgId] = useState<string | null>(null);
  const [selectedSelfTags, setSelectedSelfTags] = useState<string[]>([]);
  const [activeSelfTagFilter, setActiveSelfTagFilter] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ChatMessage | null>(null);
  const [showClearChatModal, setShowClearChatModal] = useState(false);
  const [showThreeDotsMenu, setShowThreeDotsMenu] = useState(false);
  const [showQuickThemeDrawer, setShowQuickThemeDrawer] = useState(false);
  const [quickThemeCat, setQuickThemeCat] = useState<string>("romantic");
  const [previewTheme, setPreviewTheme] = useState<ChatThemeDefinition | null>(null);
  const [localFavorites, setLocalFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("zill_favorite_themes_v1");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const effectiveFavorites = favoriteThemeIds ?? localFavorites;
  const handleToggleFav = (themeId: string) => {
    if (onToggleFavoriteTheme) {
      onToggleFavoriteTheme(themeId);
      return;
    }
    setLocalFavorites((prev) => {
      const next = prev.includes(themeId)
        ? prev.filter((id) => id !== themeId)
        : [themeId, ...prev];
      try {
        localStorage.setItem("zill_favorite_themes_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [showPinnedPanel, setShowPinnedPanel] = useState(false);
  const [showInChatSearch, setShowInChatSearch] = useState(false);
  const [inChatSearchQuery, setInChatSearchQuery] = useState("");
  const [inChatMatchIdx, setInChatMatchIdx] = useState(0);
  const longPressTimerRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const [activeGameModal, setActiveGameModal] = useState<"qa" | "xo" | "rps" | null>(
    null
  );
  const [forwardTarget, setForwardTarget] = useState<ChatMessage | null>(null);

  const [showAttachDrawer, setShowAttachDrawer] = useState(false);
  const [showMediaGalleryDrawer, setShowMediaGalleryDrawer] = useState(false);
  const [showSharedGalleryModal, setShowSharedGalleryModal] = useState(false);
  const [locationBusy, setLocationBusy] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null);
  const [showExpressionDrawer, setShowExpressionDrawer] = useState(false);
  const [expressionTab, setExpressionTab] = useState<"emoji" | "gif" | "sticker">(
    "emoji"
  );
  const [webPackQuery, setWebPackQuery] = useState("");
  const [webGifs, setWebGifs] = useState<WebMediaPackItem[]>([]);
  const [webStickers, setWebStickers] = useState<WebMediaPackItem[]>([]);
  const [loadingWebPack, setLoadingWebPack] = useState(false);
  const [showGiftTray, setShowGiftTray] = useState(false);

  // Self-destruct & Flexible Scheduler (seconds, minutes, hours, days, months)
  const [selfDestructSec, setSelfDestructSec] = useState<number>(0);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleAmount, setScheduleAmount] = useState(10);
  const [scheduleUnit, setScheduleUnit] = useState<
    "seconds" | "minutes" | "hours" | "days" | "months"
  >("seconds");

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);

  // Dynamic keyboard / visualViewport offset
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const [simulateKeyboard, setSimulateKeyboard] = useState(false);

  // Voice Recording state (WhatsApp-style Hold -> Release sends, Slide Up locks, Slide horizontally cancels)
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingLocked, setIsRecordingLocked] = useState(false);
  const [willCancelRecording, setWillCancelRecording] = useState(false);
  const [dragVoiceDelta, setDragVoiceDelta] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartTsRef = useRef<number>(0);
  const discardRecordingRef = useRef<boolean>(false);
  const voiceStartPointRef = useRef<{ x: number; y: number } | null>(null);
  const selfDestructAtRef = useRef<number>(0);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Load real Web GIFs & Stickers when drawer opens or query updates
  useEffect(() => {
    if (!showExpressionDrawer || expressionTab === "emoji") return;
    let active = true;
    const type = expressionTab === "gif" ? "gifs" : "stickers";
    const timer = setTimeout(async () => {
      setLoadingWebPack(true);
      try {
        const res = await fetch(
          `/api/media/web-pack?type=${type}&q=${encodeURIComponent(webPackQuery.trim())}`
        );
        if (res.ok && active) {
          const data = (await res.json()) as { items?: WebMediaPackItem[] };
          if (type === "gifs") setWebGifs(data.items ?? []);
          else setWebStickers(data.items ?? []);
        }
      } catch {
      } finally {
        if (active) setLoadingWebPack(false);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [showExpressionDrawer, expressionTab, webPackQuery]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleResize = () => {
      const diff = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(diff > 40 ? diff : 0);
    };
    vv.addEventListener("resize", handleResize);
    vv.addEventListener("scroll", handleResize);
    return () => {
      vv.removeEventListener("resize", handleResize);
      vv.removeEventListener("scroll", handleResize);
    };
  }, []);

  const effectiveKbOffset = simulateKeyboard ? 210 : keyboardOffset;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, contact.id, effectiveKbOffset]);

  useEffect(() => {
    setActiveSelfTagFilter(null);
    setSelectedSelfTags([]);
    setCenteredMsgTarget(null);
    setShowMoreEmojisInOverlay(false);
    setShowSharedGalleryModal(false);
  }, [contact.id]);

  const visibleMessages = messages.filter((m) => {
    if (m.contactId !== contact.id) return false;
    if (
      !appearance.showDeletedMessages &&
      (m.deletedScope === "me" || m.deletedScope === "everyone")
    ) {
      return false;
    }
    if (m.selfDestructAt && nowTick >= m.selfDestructAt) return false;
    if (contact.isSelfChat && activeSelfTagFilter) {
      if (!m.tags?.includes(activeSelfTagFilter)) return false;
    }
    return true;
  });

  const groupMembers = contact.groupMembers ?? [];
  const myGroupMember = groupMembers.find((m) => m.id === "me");
  const isGroupAdmin = contact.isGroup ? !myGroupMember || myGroupMember.role === "admin" : false;
  const reactionsRestricted = Boolean(
    contact.isGroup &&
      ((contact.groupReactionsLocked && !isGroupAdmin) || myGroupMember?.restrictedReactions)
  );
  const sendingRestricted = Boolean(
    contact.isGroup &&
      ((contact.groupAdminOnlyMessages && !isGroupAdmin) || myGroupMember?.mutedSending)
  );
  const mediaRestricted = Boolean(
    contact.isGroup &&
      ((contact.groupMediaLocked && !isGroupAdmin) || myGroupMember?.restrictedMedia)
  );

  const pinnedMessages = visibleMessages.filter(
    (m) => m.starred && m.deletedScope !== "me" && m.deletedScope !== "everyone"
  );
  const sharedMediaMessages = visibleMessages.filter(
    (m) => (m.kind === "image" || m.kind === "video") && Boolean(m.attachment?.url)
  );
  const latestSharedMedia =
    sharedMediaMessages.length > 0
      ? sharedMediaMessages[sharedMediaMessages.length - 1]
      : null;
  const searchMatches = inChatSearchQuery.trim()
    ? visibleMessages.filter(
        (m) =>
          m.text.toLowerCase().includes(inChatSearchQuery.trim().toLowerCase()) ||
          (m.attachment?.name ?? "")
            .toLowerCase()
            .includes(inChatSearchQuery.trim().toLowerCase())
      )
    : [];

  const computeScheduleDelayMs = () => {
    if (!scheduleEnabled || scheduleAmount <= 0) return 0;
    const unitMult =
      scheduleUnit === "seconds"
        ? 1000
        : scheduleUnit === "minutes"
        ? 60 * 1000
        : scheduleUnit === "hours"
        ? 60 * 60 * 1000
        : scheduleUnit === "days"
        ? 24 * 60 * 60 * 1000
        : 30 * 24 * 60 * 60 * 1000;
    return scheduleAmount * unitMult;
  };

  const handleSendText = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (sendingRestricted && !editingMsg) return;
    const clean = draft.trim();
    if (!clean) return;

    if (editingMsg) {
      const asAdmin = Boolean(contact.isGroup && isGroupAdmin && editingMsg.sender !== "me");
      onEditMessage(editingMsg.id, clean, asAdmin);
      setEditingMsg(null);
      setDraft("");
      return;
    }

    onSendMessage({
      kind: "text",
      text: clean,
      replyToId: replyTo?.id,
      selfDestructSeconds: selfDestructSec || undefined,
      scheduleDelayMs: computeScheduleDelayMs() || undefined,
      tags:
        contact.isSelfChat && selectedSelfTags.length > 0
          ? selectedSelfTags
          : undefined,
    });
    setDraft("");
    setReplyTo(null);
    setScheduleEnabled(false);
    setSelectedSelfTags([]);
  };

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const openCenteredMenuFor = (msg: ChatMessage, anchorEl?: HTMLElement | null) => {
    clearLongPressTimer();
    setShowMoreEmojisInOverlay(false);
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      setMsgAnchorRect({
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
      });
    } else {
      setMsgAnchorRect(null);
    }
    setCenteredMsgTarget(msg);
  };

  const handleMediaFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onOpenMediaEditor(
          reader.result,
          file.name,
          isVideo ? "video" : "image"
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
    setShowAttachDrawer(false);
    setShowMediaGalleryDrawer(false);
  };

  const handleGenericFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onSendMessage({
      kind: "file",
      text: `مرفق مشفر: ${file.name}`,
      attachment: {
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || "application/octet-stream",
        url,
      },
      selfDestructSeconds: selfDestructSec || undefined,
    });
    e.target.value = "";
    setShowAttachDrawer(false);
  };

  const handleAudioFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const probeAudio = document.createElement("audio");
    probeAudio.preload = "metadata";
    probeAudio.onloadedmetadata = () => {
      const dur = Number.isFinite(probeAudio.duration)
        ? Math.max(1, Math.round(probeAudio.duration))
        : 12;
      onSendMessage({
        kind: "audio",
        text: `ملف صوتي: ${file.name}`,
        attachment: {
          name: file.name,
          sizeBytes: file.size,
          mimeType: file.type || "audio/mpeg",
          url,
          durationSec: dur,
        },
        selfDestructSeconds: selfDestructSec || undefined,
      });
    };
    probeAudio.onerror = () => {
      onSendMessage({
        kind: "audio",
        text: `ملف صوتي: ${file.name}`,
        attachment: {
          name: file.name,
          sizeBytes: file.size,
          mimeType: file.type || "audio/mpeg",
          url,
          durationSec: 12,
        },
        selfDestructSeconds: selfDestructSec || undefined,
      });
    };
    probeAudio.src = url;
    e.target.value = "";
    setShowAttachDrawer(false);
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      setLocationFeedback("المتصفح لا يدعم تحديد الموقع الجغرافي.");
      return;
    }
    setLocationBusy(true);
    setLocationFeedback(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationBusy(false);
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        onSendMessage({
          kind: "location",
          text: `موقعي الجغرافي الحالي (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          location: {
            lat,
            lng,
            accuracy: Math.round(pos.coords.accuracy || 0),
            label: "الموقع الجغرافي الحالي",
          },
          selfDestructSeconds: selfDestructSec || undefined,
        });
        setShowAttachDrawer(false);
      },
      (geoErr) => {
        setLocationBusy(false);
        setLocationFeedback(
          geoErr.code === geoErr.PERMISSION_DENIED
            ? "يرجى السماح بالوصول إلى الموقع من إعدادات المتصفح."
            : "تعذر تحديد الموقع الجغرافي حالياً."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const startVoiceRecording = async () => {
    if (isRecording) return;
    discardRecordingRef.current = false;
    recordStartTsRef.current = Date.now();
    selfDestructAtRef.current = selfDestructSec;
    setRecordSeconds(0);
    setIsRecording(true);
    setIsRecordingLocked(false);
    setWillCancelRecording(false);
    setDragVoiceDelta({ x: 0, y: 0 });
    audioChunksRef.current = [];

    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
    }
    recordTimerRef.current = window.setInterval(() => {
      setRecordSeconds(
        Math.max(0, Math.floor((Date.now() - recordStartTsRef.current) / 1000))
      );
    }, 250);

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (discardRecordingRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          if (discardRecordingRef.current) {
            audioChunksRef.current = [];
            return;
          }
          const finalDuration = Math.max(
            1,
            Math.round((Date.now() - recordStartTsRef.current) / 1000)
          );
          const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          const url = URL.createObjectURL(blob);
          onSendMessage({
            kind: "audio",
            text: "رسالة صوتية مشفرة",
            attachment: {
              name: `voice_${Date.now()}.webm`,
              sizeBytes: blob.size || 24500,
              mimeType: "audio/webm",
              url,
              durationSec: finalDuration,
            },
            selfDestructSeconds: selfDestructAtRef.current || undefined,
          });
        };
        recorder.start();
      }
    } catch {}
  };

  const finishVoiceRecording = (discard = false) => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    discardRecordingRef.current = discard;
    voiceStartPointRef.current = null;
    const finalDur = Math.max(
      1,
      Math.round((Date.now() - recordStartTsRef.current) / 1000)
    );
    setIsRecording(false);
    setIsRecordingLocked(false);
    setWillCancelRecording(false);
    setDragVoiceDelta({ x: 0, y: 0 });

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    } else if (!discard) {
      onSendMessage({
        kind: "audio",
        text: "رسالة صوتية مشفرة",
        attachment: {
          name: `voice_note_${Date.now()}.wav`,
          sizeBytes: finalDur * 16000,
          mimeType: "audio/wav",
          url: "#voice-note",
          durationSec: finalDur,
        },
        selfDestructSeconds: selfDestructAtRef.current || undefined,
      });
    }
  };

  const activeBackgroundMedia =
    contact.customBackgroundMedia !== undefined
      ? contact.customBackgroundMedia
      : appearance.customBackgroundMedia ?? null;
  const activeChatTheme = !activeBackgroundMedia
    ? getChatThemeById(contact.customChatThemeId ?? appearance.chatThemeId)
    : undefined;
  const activeThemeOverrides: ThemeCustomOverrides | undefined = activeChatTheme
    ? contact.customChatThemeId
      ? contact.customThemeOverrides
      : !contact.customBackgroundMedia && appearance.chatThemeId
      ? appearance.chatThemeOverrides
      : undefined
    : undefined;
  const activeBubbleStyle: BubbleStyle =
    activeThemeOverrides?.bubbleStyle ??
    contact.customBubbleStyle ??
    appearance.bubbleStyle;
  const activeBackground: ChatBackgroundPreset = activeBackgroundMedia
    ? "custom-media"
    : activeChatTheme
    ? "default"
    : contact.customBackground ?? appearance.chatBackground ?? "default";

  const getBubbleClasses = (
    sender: "me" | "them",
    connectedPrev: boolean,
    connectedNext: boolean
  ) => {
    const isMe = sender === "me";
    // Slim tight-hugging corner radii when messages are < 2 min apart
    const pillRadii = activeBubbleStyle === "soft-pill";
    const cornerClass = isMe
      ? `${connectedPrev ? "rounded-tr-[4px]" : pillRadii ? "rounded-tr-[20px]" : "rounded-tr-[14px]"} ${
          connectedNext ? "rounded-br-[4px]" : pillRadii ? "rounded-br-[20px]" : "rounded-br-[14px]"
        } ${pillRadii ? "rounded-tl-[20px] rounded-bl-[20px]" : "rounded-tl-[14px] rounded-bl-[14px]"}`
      : `${connectedPrev ? "rounded-tl-[4px]" : pillRadii ? "rounded-tl-[20px]" : "rounded-tl-[14px]"} ${
          connectedNext ? "rounded-bl-[4px]" : pillRadii ? "rounded-bl-[20px]" : "rounded-bl-[14px]"
        } ${pillRadii ? "rounded-tr-[20px] rounded-br-[20px]" : "rounded-tr-[14px] rounded-br-[14px]"}`;

    if (isMe && activeThemeOverrides?.sentBg) {
      return `${cornerClass} shadow-sm`;
    }
    if (!isMe && activeThemeOverrides?.recvBg) {
      return `${cornerClass} border border-white/15 backdrop-blur-sm`;
    }

    let surfaceClass = "";
    if (
      activeChatTheme &&
      activeBubbleStyle !== "outline" &&
      activeBubbleStyle !== "neon-edge" &&
      activeBubbleStyle !== "monolith"
    ) {
      surfaceClass = isMe
        ? activeChatTheme.sentBubbleClass
        : activeChatTheme.receivedBubbleClass;
      return `${cornerClass} ${surfaceClass}`;
    }

    switch (activeBubbleStyle) {
      case "outline":
        surfaceClass = isMe
          ? "bg-transparent border border-sky-500 text-slate-900 dark:text-white"
          : "bg-transparent border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100";
        break;
      case "neon-edge":
        surfaceClass = isMe
          ? "bg-slate-900/90 text-sky-50 border border-sky-400/70 shadow-[0_0_14px_rgba(56,189,248,0.18)]"
          : "bg-slate-900/80 text-slate-100 border border-emerald-400/45 shadow-[0_0_12px_rgba(52,211,153,0.12)]";
        break;
      case "monolith":
        surfaceClass = isMe
          ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-medium"
          : "bg-white dark:bg-[#161B26] text-slate-900 dark:text-slate-100 border border-slate-200/80 dark:border-slate-800";
        break;
      case "soft-pill":
        surfaceClass = isMe
          ? `${ACCENT_MAP[appearance.accent]} shadow-sm`
          : "bg-white/95 dark:bg-[#171E2C]/95 text-slate-900 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60";
        break;
      case "flat":
      case "minimal":
        surfaceClass = isMe
          ? `${ACCENT_MAP[appearance.accent]} shadow-none`
          : "bg-slate-200/85 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100";
        break;
      case "compact":
        surfaceClass = isMe
          ? `${ACCENT_MAP[appearance.accent]} opacity-95`
          : "bg-white dark:bg-[#141A26] text-slate-900 dark:text-slate-100 border border-slate-200/60 dark:border-slate-800/70";
        break;
      case "smooth":
        surfaceClass = isMe
          ? "bg-sky-500/20 dark:bg-sky-500/25 backdrop-blur-sm text-sky-950 dark:text-sky-50 border border-sky-500/25"
          : "bg-white/92 dark:bg-[#141A26]/92 backdrop-blur-sm text-slate-900 dark:text-slate-100 border border-slate-200/70 dark:border-slate-800/80";
        break;
      case "glass":
      default:
        surfaceClass = isMe
          ? `${ACCENT_MAP[appearance.accent]} shadow-sm`
          : "bg-white/90 dark:bg-[#141A26]/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100";
    }
    return `${cornerClass} ${surfaceClass}`;
  };

  const fontSizeClass =
    appearance.fontSize === "sm"
      ? "text-xs"
      : appearance.fontSize === "lg"
      ? "text-base"
      : appearance.fontSize === "xl"
      ? "text-lg"
      : "text-sm";

  const isStealthReadActive =
    contact.stealthReadMode || appearance.stealthReadGlobal;

  const presenceLabel =
    contact.presenceVisibility === "hide"
      ? "الظهور مخفي"
      : contact.status === "online"
      ? "متصل الآن"
      : `آخر ظهور ${new Date(contact.lastSeen).toLocaleTimeString("ar-SA", {
          hour: "2-digit",
          minute: "2-digit",
        })}`;

  const jumpToQuoted = (msgId: string) => {
    const el = document.getElementById(`msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedMsgId(msgId);
      setTimeout(() => setHighlightedMsgId(null), 1500);
    }
  };

  return (
    <div
      style={
        activeChatTheme
          ? { backgroundImage: activeChatTheme.backgroundCss }
          : undefined
      }
      className={`h-full w-full flex flex-col relative overflow-hidden ${
        activeChatTheme
          ? activeChatTheme.isDark
            ? "text-slate-100"
            : "text-slate-900"
          : BG_MAP[activeBackground]
      }`}
    >
      {/* Theme Photo Background + Scrim + Blur Layer */}
      {activeChatTheme?.backgroundImageUrl && (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src={activeChatTheme.backgroundImageUrl}
            alt={activeChatTheme.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              filter: activeThemeOverrides?.blurPx
                ? `blur(${activeThemeOverrides.blurPx}px)`
                : undefined,
              transform: activeThemeOverrides?.blurPx ? "scale(1.06)" : undefined,
            }}
          />
          <div
            className="absolute inset-0 bg-black"
            style={{
              opacity:
                activeThemeOverrides?.scrimOpacity ??
                activeChatTheme.defaultScrim ??
                0.35,
            }}
          />
        </div>
      )}

      {/* Theme Pattern Artwork Overlay */}
      {activeChatTheme?.patternUrl && (
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: `url("${activeChatTheme.patternUrl}")`,
            backgroundRepeat: "repeat",
            backgroundSize: "300px 300px",
            opacity:
              activeThemeOverrides?.patternOpacity ??
              activeChatTheme.patternOpacity ??
              0.35,
          }}
        />
      )}

      {/* Custom Image / Looping Video Chat Background Layer */}
      {activeBackgroundMedia && (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {activeBackgroundMedia.kind === "video" ? (
            <video
              key={activeBackgroundMedia.url}
              src={activeBackgroundMedia.url}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={activeBackgroundMedia.url}
              alt={activeBackgroundMedia.name || "خلفية المحادثة"}
              className="w-full h-full object-cover"
            />
          )}
          <div
            className="absolute inset-0 bg-black"
            style={{ opacity: activeBackgroundMedia.dim ?? 0.42 }}
          />
        </div>
      )}

      {/* Translucent Full-Screen Chat Header (Click Friend Avatar/Info for Contact Profile & Per-Chat Settings) */}
      <header
        className={`sticky top-0 z-20 px-4 sm:px-6 h-16 backdrop-blur-md border-b flex items-center justify-between gap-3 shrink-0 ${
          activeChatTheme
            ? activeChatTheme.isDark
              ? "bg-[#0B0F17]/75 border-white/10 text-slate-100"
              : "bg-white/75 border-slate-900/10 text-slate-900"
            : "bg-white/85 dark:bg-[#0D1119]/85 border-slate-200/80 dark:border-slate-800/80"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {onBackMobile && (
            <button
              type="button"
              onClick={onBackMobile}
              aria-label="العودة للمحادثات"
              className="md:hidden min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          )}

          {/* Avatar with Circular Story Ring if friend has an active story */}
          <button
            type="button"
            onClick={() => {
              if (hasActiveStory && onOpenContactStory) onOpenContactStory();
              else onOpenContactProfile();
            }}
            className={`relative rounded-full shrink-0 ${
              hasActiveStory
                ? "p-[2px] bg-gradient-to-tr from-sky-500 via-cyan-400 to-emerald-400"
                : ""
            }`}
            title={
              hasActiveStory
                ? "عرض القصة"
                : contact.isGroup
                ? "معلومات المجموعة وإعداداتها"
                : "ملف الصديق وإعدادات المحادثة"
            }
          >
            <img
              src={contact.avatar}
              alt={contact.name}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-[#0D1119]"
            />
            {contact.isGroup && (
              <span className="absolute -bottom-0.5 -left-0.5 w-4 h-4 rounded-full bg-sky-600 text-white flex items-center justify-center border border-white dark:border-[#0D1119]">
                <Users className="w-2.5 h-2.5" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenContactProfile}
            className="min-w-0 text-right hover:opacity-80 transition-opacity"
          >
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm sm:text-base font-semibold truncate">
                {contact.isSelfChat
                  ? "النفس / الرسائل المحفوظة"
                  : contact.isGroup
                  ? contact.name
                  : contact.nickname || contact.name}
              </h2>
              {contact.isSelfChat && (
                <span className="text-[10px] text-sky-500 font-medium shrink-0">
                  مساحة محمية
                </span>
              )}
              {contact.isGroup && (
                <span className="text-[10px] text-sky-500 font-medium shrink-0">
                  {contact.groupType === "channel" ? "قناة" : "مجموعة"}
                </span>
              )}
              {contact.isHidden && (
                <span className="text-[10px] text-amber-500 font-medium shrink-0">
                  مخفية
                </span>
              )}
              {contact.isEphemeralRoom && (
                <span className="text-[10px] text-amber-500 font-medium shrink-0">
                  مؤقتة
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {contact.isSelfChat
                ? "ملاحظاتك وملفاتك وروابطك الخاصة"
                : contact.isGroup
                ? `${contact.username} · ${contact.groupMembers?.length ?? 1} أعضاء · انقر لإدارة المجموعة والخصوصية`
                : `${contact.name} · ${presenceLabel}${
                    isStealthReadActive ? " · قراءة سرية" : ""
                  }`}
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSimulateKeyboard((v) => !v)}
            title="اختبار حركة فقاعة الإدخال"
            className={`hidden sm:flex min-h-[38px] min-w-[38px] rounded-xl items-center justify-center transition-colors ${
              simulateKeyboard
                ? "bg-sky-500/15 text-sky-500"
                : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Keyboard className="w-4 h-4" />
          </button>

          {onToggleSplitView && (
            <button
              type="button"
              onClick={onToggleSplitView}
              title="تعدد النوافذ"
              className={`hidden lg:flex min-h-[38px] min-w-[38px] rounded-xl items-center justify-center transition-colors ${
                isSplitView
                  ? "bg-sky-500/15 text-sky-500"
                  : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Columns2 className="w-4 h-4" />
            </button>
          )}

          {!contact.isSelfChat && (
            <>
              <button
                type="button"
                onClick={() => onStartCall("voice")}
                aria-label="مكالمة صوتية مشفرة"
                className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Phone className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onStartCall("video")}
                aria-label="مكالمة فيديو مشفرة"
                className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Video className="w-4 h-4" />
              </button>
            </>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowThreeDotsMenu((v) => !v)}
              title="خيارات المحادثة والألعاب"
              aria-label="خيارات المحادثة والألعاب"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showThreeDotsMenu && (
              <>
                <div
                  onClick={() => setShowThreeDotsMenu(false)}
                  className="fixed inset-0 z-30"
                />
                <div className="absolute left-0 top-11 z-40 w-60 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-700 shadow-2xl p-1.5 space-y-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setShowThreeDotsMenu(false);
                      setShowPinnedPanel(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-right"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Pin className="w-3.5 h-3.5 text-amber-500" />
                      <span>الرسائل المثبتة</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-400">
                      {pinnedMessages.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowThreeDotsMenu(false);
                      setShowInChatSearch(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-right font-medium"
                  >
                    <Search className="w-3.5 h-3.5 text-sky-500" />
                    <span>البحث في الدردشة</span>
                  </button>

                  {onUpdateContact && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowThreeDotsMenu(false);
                        setShowQuickThemeDrawer((v) => !v);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-right font-medium"
                    >
                      <span className="flex items-center gap-2">
                        <Palette className="w-3.5 h-3.5 text-pink-500" />
                        <span>تبديل سريع للثيم ({CHAT_THEMES.length})</span>
                      </span>
                    </button>
                  )}

                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 flex items-center gap-1.5">
                    <Gamepad2 className="w-3 h-3 text-emerald-500" />
                    <span>قسم الألعاب للطرفين</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowThreeDotsMenu(false);
                      setActiveGameModal("qa");
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-right font-medium"
                  >
                    لعبة أسئلة للطرفين
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowThreeDotsMenu(false);
                      setActiveGameModal("xo");
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-right font-medium"
                  >
                    لعبة إكس أو (X/O)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowThreeDotsMenu(false);
                      setActiveGameModal("rps");
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-right font-medium"
                  >
                    لعبة حجر ورق مقص
                  </button>

                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                  {contact.isGroup && isGroupAdmin && onUpdateContact && (
                    <>
                      <div className="px-3 py-1 text-[10px] font-semibold text-sky-500 flex items-center gap-1.5">
                        <Shield className="w-3 h-3" />
                        <span>أدوات المشرف السريعة</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateContact({
                            ...contact,
                            groupReactionsLocked: !contact.groupReactionsLocked,
                          });
                          setShowThreeDotsMenu(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-right font-medium"
                      >
                        <span className="flex items-center gap-2">
                          <Smile className="w-3.5 h-3.5 text-amber-500" />
                          <span>قفل التفاعلات</span>
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {contact.groupReactionsLocked ? "مفعّل" : "إيقاف"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateContact({
                            ...contact,
                            groupAdminOnlyMessages: !contact.groupAdminOnlyMessages,
                          });
                          setShowThreeDotsMenu(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-right font-medium"
                      >
                        <span className="flex items-center gap-2">
                          <MicOff className="w-3.5 h-3.5 text-rose-500" />
                          <span>إرسال المشرفين فقط</span>
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {contact.groupAdminOnlyMessages ? "مفعّل" : "إيقاف"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowThreeDotsMenu(false);
                          onOpenContactProfile();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-right font-medium text-sky-500"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>إدارة الأعضاء والطرد والصلاحيات</span>
                      </button>
                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                    </>
                  )}

                  {onToggleBanContact && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowThreeDotsMenu(false);
                        onToggleBanContact();
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2 text-right font-medium ${
                        contact.isBanned
                          ? "text-emerald-500 hover:bg-emerald-500/10"
                          : "text-amber-500 hover:bg-amber-500/10"
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>
                        {contact.isBanned ? "رفع الحظر عن الحساب" : "حظر المحادثة"}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setShowThreeDotsMenu(false);
                      setShowClearChatModal(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-rose-500 hover:bg-rose-500/10 flex items-center gap-2 text-right font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>مسح الرسائل</span>
                  </button>

                  {!contact.isSelfChat && onDeleteChat && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowThreeDotsMenu(false);
                        onDeleteChat();
                      }}
                      className="w-full px-3 py-2.5 rounded-xl text-rose-600 hover:bg-rose-500/15 flex items-center gap-2 text-right font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف المحادثة نهائياً</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Collapsible Per-Chat Fast Theme Switcher */}
      {showQuickThemeDrawer && onUpdateContact && (
        <div className="px-4 sm:px-6 py-3 bg-white/95 dark:bg-[#101622]/95 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  { id: "favorites", label: `★ المفضلة (${effectiveFavorites.length})` },
                  { id: "romantic", label: "رومنسي" },
                  { id: "shrines", label: "المراقد المقدسة" },
                  { id: "makkah", label: "مكة المكرمة" },
                  { id: "roses", label: "ورود" },
                  { id: "majestic", label: "مهيب" },
                  { id: "anime", label: "أنمي" },
                  { id: "girls", label: "بنات" },
                  { id: "boys", label: "اولاد" },
                  { id: "realistic", label: "واقعي" },
                  { id: "football", label: "كرة قدم" },
                  { id: "animals", label: "حيوانات" },
                  { id: "powerpuff", label: "فتيات القوة" },
                  { id: "hello-kitty", label: "هيلو كيتي" },
                  { id: "cartoon", label: "كرتوني" },
                  { id: "simple", label: "بسيط" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setQuickThemeCat(cat.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-medium whitespace-nowrap shrink-0 ${
                    quickThemeCat === cat.id
                      ? cat.id === "favorites"
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "bg-sky-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowQuickThemeDrawer(false)}
              className="p-1 text-slate-400 hover:text-slate-200 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() =>
                onUpdateContact({
                  ...contact,
                  customChatThemeId: undefined,
                  customThemeOverrides: undefined,
                  customBackground: "default",
                  customBackgroundMedia: null,
                })
              }
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-medium whitespace-nowrap shrink-0 ${
                !contact.customChatThemeId
                  ? "border-sky-500 bg-sky-500/15 text-sky-500"
                  : "border-slate-200 dark:border-slate-800 text-slate-500"
              }`}
            >
              الثيم العام
            </button>
            {CHAT_THEMES.filter((t) => {
              if (quickThemeCat === "favorites") {
                return effectiveFavorites.includes(t.id);
              }
              const cat = quickThemeCat as ChatThemeCategory;
              return t.category === cat || Boolean(t.tags?.includes(cat));
            }).map((t) => {
              const active = contact.customChatThemeId === t.id;
              const isFav = effectiveFavorites.includes(t.id);
              return (
                <div
                  key={t.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewTheme(t)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPreviewTheme(t);
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? "border-sky-500 bg-sky-500/15 text-sky-500"
                      : "border-slate-200 dark:border-slate-800 hover:border-sky-400/50"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-white/30 shrink-0 overflow-hidden"
                    style={{ background: t.backgroundCss }}
                  >
                    {t.backgroundImageUrl && (
                      <img
                        src={t.backgroundImageUrl}
                        alt={t.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </span>
                  <span className="max-w-[140px] truncate">{t.name}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFav(t.id);
                    }}
                    title={isFav ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                    className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <Star
                      className={`w-3 h-3 ${
                        isFav ? "fill-amber-400 text-amber-400" : "text-slate-400"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setShowQuickThemeDrawer(false);
                onOpenContactProfile();
              }}
              className="px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-500 text-[11px] font-medium whitespace-nowrap shrink-0"
            >
              تخصيص كامل...
            </button>
          </div>
        </div>
      )}

      {/* Collapsible In-Chat Search Bar */}
      {showInChatSearch && (
        <div className="px-4 sm:px-6 py-2.5 bg-white/95 dark:bg-[#101622]/95 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
          <Search className="w-4 h-4 text-sky-500 shrink-0" />
          <input
            type="text"
            autoFocus
            value={inChatSearchQuery}
            onChange={(e) => {
              setInChatSearchQuery(e.target.value);
              setInChatMatchIdx(0);
            }}
            placeholder="ابحث داخل رسائل ومستندات هذه الدردشة..."
            className="flex-1 bg-transparent text-xs focus:outline-none"
          />
          {searchMatches.length > 0 && (
            <div className="flex items-center gap-1 text-[11px] font-mono-tabular text-slate-400">
              <span>
                {Math.min(inChatMatchIdx + 1, searchMatches.length)}/{searchMatches.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextIdx =
                    (inChatMatchIdx - 1 + searchMatches.length) % searchMatches.length;
                  setInChatMatchIdx(nextIdx);
                  jumpToQuoted(searchMatches[nextIdx].id);
                }}
                className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextIdx = (inChatMatchIdx + 1) % searchMatches.length;
                  setInChatMatchIdx(nextIdx);
                  jumpToQuoted(searchMatches[nextIdx].id);
                }}
                className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setShowInChatSearch(false);
              setInChatSearchQuery("");
            }}
            className="p-1 text-slate-400 hover:text-rose-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {contact.isBanned && (
        <div className="px-4 py-2 bg-rose-500/10 border-b border-rose-500/20 text-xs text-rose-500 flex items-center justify-between gap-2 shrink-0">
          <span>هذه المحادثة محظورة حالياً ولا يمكن استلام رسائل جديدة منها.</span>
          {onToggleBanContact && (
            <button
              type="button"
              onClick={onToggleBanContact}
              className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-[11px] font-medium shrink-0"
            >
              رفع الحظر
            </button>
          )}
        </div>
      )}

      {/* Self-Chat Shortcuts & Tag Filter Bar */}
      {contact.isSelfChat && (
        <div className="px-3 sm:px-6 py-2 bg-white/70 dark:bg-[#0F1420]/70 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSelfTagFilter(null)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                activeSelfTagFilter === null
                  ? "bg-sky-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800/80 text-slate-500"
              }`}
            >
              الكل
            </button>
            {SELF_CHAT_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setActiveSelfTagFilter((cur) => (cur === tag ? null : tag))
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                  activeSelfTagFilter === tag
                    ? "bg-sky-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800/80 text-slate-500 hover:text-sky-500"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSelectedSelfTags(["#رابط"]);
                setDraft("https://");
                composerInputRef.current?.focus();
              }}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-500 hover:text-sky-500 flex items-center gap-1"
            >
              <Link2 className="w-3 h-3" />
              <span>حفظ رابط</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-500 hover:text-sky-500 flex items-center gap-1"
            >
              <FileText className="w-3 h-3" />
              <span>حفظ ملف</span>
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Messages Canvas */}
      <div
        className="relative z-10 flex-1 overflow-y-auto px-3 sm:px-6 pt-3 transition-[padding] duration-200"
        style={{ paddingBottom: `${112 + effectiveKbOffset}px` }}
      >
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 py-1 mb-2">
          <Lock className="w-3 h-3 text-sky-500" />
          <span>
            {contact.isGroup
              ? `مجموعة خاصة · ${contact.groupMembers?.length ?? 1} أعضاء`
              : contact.myNicknameInChat
              ? `محادثة خاصة · كنيتك هنا: ${contact.myNicknameInChat}`
              : "محادثة خاصة مؤمّنة"}
          </span>
        </div>

        {visibleMessages.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-400">
            {contact.isSelfChat
              ? "مساحتك المحفوظة فارغة. دوّن ملاحظاتك أو صنّفها بالوسوم (#مهم، #رابط، #ملف)."
              : contact.isGroup
              ? `ابدأ النقاش مع أعضاء ${contact.name}`
              : `ابدأ محادثة جديدة مع ${contact.nickname || contact.name}`}
          </div>
        ) : (
          visibleMessages.map((msg, idx) => {
            const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
            const nextMsg =
              idx < visibleMessages.length - 1 ? visibleMessages[idx + 1] : null;

            const elapsedSincePrev = prevMsg ? msg.timestamp - prevMsg.timestamp : 0;
            const twoMinGap = Boolean(prevMsg && elapsedSincePrev >= 2 * 60 * 1000);

            // < 2 minutes -> minimal gap; same sender stays tightly fused
            const connectedPrev = Boolean(
              prevMsg && prevMsg.sender === msg.sender && !twoMinGap
            );
            const connectedNext = Boolean(
              nextMsg &&
                nextMsg.sender === msg.sender &&
                nextMsg.timestamp - msg.timestamp < 2 * 60 * 1000
            );

            // Empty time gap ONLY when >= 2 minutes pass since the previous message
            const showTimeGapDivider = twoMinGap;

            const quoted = msg.replyToId
              ? messages.find((x) => x.id === msg.replyToId)
              : null;
            const remainingDestructSec = msg.selfDestructAt
              ? Math.max(0, Math.ceil((msg.selfDestructAt - nowTick) / 1000))
              : null;
            const isDeletedMsg =
              msg.deletedScope === "me" || msg.deletedScope === "everyone";

            return (
              <React.Fragment key={msg.id}>
                {showTimeGapDivider && (
                  <div className="flex items-center justify-center my-5">
                    <span className="text-[10px] text-slate-400 font-mono-tabular">
                      {new Date(msg.timestamp).toLocaleTimeString("ar-SA", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                )}

                <motion.div
                  id={`msg-${msg.id}`}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className={`group relative flex flex-col ${
                    connectedPrev
                      ? "mt-[1px]"
                      : showTimeGapDivider
                      ? "mt-0.5"
                      : "mt-1"
                  } ${msg.sender === "me" ? "items-start" : "items-end"}`}
                >
                  {swipingReplyMsgId === msg.id && (
                    <div
                      className={`absolute top-2 z-0 flex items-center gap-1 text-sky-500 text-xs font-medium pointer-events-none ${
                        msg.sender === "me" ? "right-1" : "left-1"
                      }`}
                    >
                      <Reply className="w-4 h-4" />
                      <span>رد</span>
                    </div>
                  )}

                  {/* Swipe-to-Reply + Tight Bubble Frame + Tap/Long-Press Unified Menu */}
                  <motion.div
                    drag="x"
                    dragConstraints={{ left: -64, right: 64 }}
                    dragElastic={0.18}
                    dragSnapToOrigin
                    dragMomentum={false}
                    onDragStart={() => {
                      clearLongPressTimer();
                      didDragRef.current = true;
                    }}
                    onDrag={(_, info) => {
                      if (Math.abs(info.offset.x) >= 24) {
                        if (swipingReplyMsgId !== msg.id) setSwipingReplyMsgId(msg.id);
                      } else if (swipingReplyMsgId === msg.id) {
                        setSwipingReplyMsgId(null);
                      }
                    }}
                    onDragEnd={(_, info) => {
                      if (Math.abs(info.offset.x) >= 36) {
                        setReplyTo(msg);
                      }
                      setSwipingReplyMsgId(null);
                      window.setTimeout(() => {
                        didDragRef.current = false;
                      }, 80);
                    }}
                    onPointerDown={(e) => {
                      const targetEl = e.target as HTMLElement;
                      if (targetEl.closest("button, a, audio, video")) return;
                      const currentBubble = e.currentTarget;
                      didDragRef.current = false;
                      clearLongPressTimer();
                      longPressTimerRef.current = window.setTimeout(() => {
                        if (!didDragRef.current) openCenteredMenuFor(msg, currentBubble);
                      }, 400);
                    }}
                    onPointerUp={clearLongPressTimer}
                    onPointerCancel={clearLongPressTimer}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      openCenteredMenuFor(msg, e.currentTarget);
                    }}
                    onClick={(e) => {
                      if (didDragRef.current) return;
                      const targetEl = e.target as HTMLElement;
                      if (targetEl.closest("button, a, audio, video, input")) return;
                      openCenteredMenuFor(msg, e.currentTarget);
                    }}
                    className={`relative z-10 w-fit max-w-[82%] sm:max-w-[66%] touch-pan-y cursor-pointer select-text transition-shadow ${
                      highlightedMsgId === msg.id ? "ring-2 ring-sky-500 rounded-[14px]" : ""
                    }`}
                  >
                    <div
                      style={{
                        backgroundColor:
                          msg.sender === "me"
                            ? activeThemeOverrides?.sentBg
                            : activeThemeOverrides?.recvBg,
                        color:
                          msg.sender === "me"
                            ? activeThemeOverrides?.sentText
                            : activeThemeOverrides?.recvText,
                      }}
                      className={`px-2.5 py-1 space-y-0.5 ${getBubbleClasses(
                        msg.sender,
                        connectedPrev,
                        connectedNext
                      )} ${
                        isDeletedMsg
                          ? "opacity-75 border border-dashed border-rose-400/70"
                          : ""
                      }`}
                    >
                      {isDeletedMsg && (
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-rose-300 bg-rose-950/40 px-2 py-0.5 rounded-lg w-fit mb-0.5">
                          <Trash2 className="w-3 h-3 shrink-0" />
                          <span>
                            رسالة محذوفة ·{" "}
                            {msg.deletedScope === "everyone"
                              ? "حُذفت من الكل"
                              : "حُذفت من جهازك"}
                          </span>
                        </div>
                      )}
                      {contact.isGroup && msg.sender === "them" && !connectedPrev && (
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-sky-400 pb-0.5">
                          {msg.senderAvatar && (
                            <img
                              src={msg.senderAvatar}
                              alt={msg.senderName || "عضو"}
                              className="w-3.5 h-3.5 rounded-full object-cover"
                            />
                          )}
                          <span>{msg.senderName || "عضو المجموعة"}</span>
                        </div>
                      )}

                      {msg.forwardedFrom && (
                        <div className="text-[10px] opacity-75 flex items-center gap-1">
                          <Forward className="w-3 h-3" />
                          <span>محوّلة من {msg.forwardedFrom}</span>
                        </div>
                      )}

                      {quoted && (
                        <button
                          type="button"
                          onClick={() => jumpToQuoted(quoted.id)}
                          className="w-full text-right p-1.5 rounded-lg bg-black/15 dark:bg-black/25 text-[11px] opacity-90 hover:opacity-100 block"
                        >
                          <div className="font-medium opacity-75">اقتباس</div>
                          <div className="truncate">{quoted.text || "مرفق"}</div>
                        </button>
                      )}

                      {msg.kind === "image" && msg.attachment && (
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => setLightboxUrl(msg.attachment!.url)}
                            className="block w-full overflow-hidden rounded-xl"
                          >
                            <img
                              src={msg.attachment.url}
                              alt={msg.attachment.name}
                              referrerPolicy="no-referrer"
                              className="max-h-60 w-full object-cover rounded-xl"
                            />
                          </button>
                          {msg.attachment.isEditedCopy && (
                            <div className="text-[10px] opacity-80">
                              نسخة معدّلة · {msg.attachment.qualityLabel}
                            </div>
                          )}
                        </div>
                      )}

                      {msg.kind === "video" && msg.attachment && (
                        <div className="space-y-1">
                          <video
                            src={msg.attachment.url}
                            controls
                            className="max-h-56 w-full rounded-xl bg-black"
                          />
                          <div className="text-[10px] opacity-80 font-mono-tabular">
                            {msg.attachment.name}
                          </div>
                        </div>
                      )}

                      {msg.kind === "audio" && msg.attachment && (
                        <VoiceMessagePlayer
                          url={msg.attachment.url}
                          durationSec={msg.attachment.durationSec}
                          isMe={msg.sender === "me"}
                        />
                      )}

                      {msg.kind === "file" && msg.attachment && (
                        <div className="flex items-center gap-2 p-1.5 rounded-lg bg-black/10">
                          <FileText className="w-4 h-4 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium truncate">
                              {msg.attachment.name}
                            </div>
                            <div className="text-[10px] opacity-75 font-mono-tabular">
                              {(msg.attachment.sizeBytes / 1024).toFixed(1)} KB
                            </div>
                          </div>
                        </div>
                      )}

                      {msg.kind === "location" && msg.location && (
                        <a
                          href={`https://maps.google.com/?q=${msg.location.lat},${msg.location.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2.5 p-2 rounded-xl bg-black/15 hover:bg-black/25 transition-colors"
                        >
                          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold truncate">
                              {msg.location.label || "موقع جغرافي"}
                            </div>
                            <div className="text-[10px] opacity-80 font-mono-tabular">
                              {msg.location.lat.toFixed(5)}, {msg.location.lng.toFixed(5)}
                            </div>
                          </div>
                        </a>
                      )}

                      {msg.kind === "gift" && msg.giftType && (
                        <div className="p-2 rounded-xl bg-black/15 text-center space-y-0.5">
                          <div className="text-xl">{msg.giftType.symbol}</div>
                          <div className="text-xs font-semibold">
                            {msg.giftType.title}
                          </div>
                        </div>
                      )}

                      {msg.kind === "gif" && (msg.gifUrl || msg.gifData) && (
                        msg.gifUrl ? (
                          <div className="space-y-1">
                            <img
                              src={msg.gifUrl}
                              alt={msg.gifTitle || "GIF"}
                              loading="lazy"
                              className="w-28 h-28 object-contain rounded-xl bg-black/5 dark:bg-white/5 p-1"
                            />
                            {msg.gifTitle && (
                              <div className="text-[10px] opacity-75">
                                GIF · {msg.gifTitle}
                              </div>
                            )}
                          </div>
                        ) : msg.gifData ? (
                          <div
                            className={`p-3 rounded-xl bg-gradient-to-br ${msg.gifData.palette} text-white flex flex-col items-center justify-center gap-1 min-w-[130px]`}
                          >
                            <span
                              className={`text-3xl ${
                                msg.gifData.animType === "bounce"
                                  ? "animate-bounce"
                                  : msg.gifData.animType === "spin"
                                  ? "animate-spin"
                                  : "animate-pulse"
                              }`}
                            >
                              {msg.gifData.symbol}
                            </span>
                            <span className="text-[11px] font-medium">
                              GIF · {msg.gifData.title}
                            </span>
                          </div>
                        ) : null
                      )}

                      {msg.kind === "sticker" && (
                        msg.stickerUrl ? (
                          <div className="flex flex-col items-center gap-1 py-1">
                            <img
                              src={msg.stickerUrl}
                              alt={msg.text || "Sticker"}
                              loading="lazy"
                              className="w-24 h-24 object-contain"
                            />
                          </div>
                        ) : (
                          <div className="text-base font-medium py-0.5">
                            {msg.text}
                          </div>
                        )
                      )}

                      {msg.text && msg.kind !== "sticker" && (
                        <p className={`${fontSizeClass} leading-snug whitespace-pre-wrap`}>
                          {msg.text}
                        </p>
                      )}

                      {msg.tags && msg.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {msg.tags.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] font-medium opacity-85 underline decoration-dotted"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Compact Metadata only on last message of connected group or when edited/starred/timer */}
                      {(!connectedNext ||
                        msg.editedAt ||
                        msg.starred ||
                        remainingDestructSec !== null) && (
                        <div className="flex items-center justify-between gap-2 text-[9.5px] opacity-70 font-mono-tabular leading-none pt-0.5">
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString("ar-SA", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {msg.editedAt
                              ? msg.editedByAdmin
                                ? " · عدّلها المشرف"
                                : " · معدّلة"
                              : ""}
                            {msg.starred ? " · ★" : ""}
                            {msg.deletedScope === "recipient"
                              ? " · محذوفة لديهم"
                              : ""}
                          </span>
                          {remainingDestructSec !== null && (
                            <span className="flex items-center gap-0.5 text-amber-300">
                              <Timer className="w-2.5 h-2.5" />
                              {remainingDestructSec}s
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Enlarged Emoji Reactions Display */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {msg.reactions.map((r) => (
                          <button
                            key={r.emoji}
                            type="button"
                            disabled={reactionsRestricted}
                            onClick={() => {
                              if (!reactionsRestricted) onToggleReaction(msg.id, r.emoji);
                            }}
                            className={`px-2 py-0.5 rounded-full text-base sm:text-lg leading-none flex items-center gap-1 border transition-transform hover:scale-105 disabled:opacity-60 ${
                              r.byMe
                                ? "bg-sky-500/20 border-sky-500/40 text-sky-400"
                                : "bg-white/85 dark:bg-slate-800/85 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            <span>{r.emoji}</span>
                            {r.count > 1 && (
                              <span className="font-mono-tabular text-xs font-semibold">
                                {r.count}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              </React.Fragment>
            );
          })
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Floating Smart Input Bubble (Compact Frame, Always-Visible Send Button Decoupled from Spacebar) */}
      <motion.div
        animate={{ y: -effectiveKbOffset }}
        transition={{ type: "spring", stiffness: 360, damping: 34 }}
        className="absolute inset-x-0 bottom-0 z-30 px-3 sm:px-6 pb-3 sm:pb-4 pointer-events-none"
      >
        <div className="max-w-3xl mx-auto pointer-events-auto space-y-2">
          <AnimatePresence>
            {showMediaGalleryDrawer && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-3 rounded-2xl bg-white/95 dark:bg-[#121824]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-200 truncate">
                    الكاميرا ومعرض الصور والفيديوهات
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setShowMediaGalleryDrawer(false);
                        setShowSharedGalleryModal(true);
                      }}
                      className="min-h-[34px] px-2.5 rounded-xl bg-sky-500/12 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <Images className="w-3.5 h-3.5" />
                      <span>معرض المحادثة ({sharedMediaMessages.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMediaGalleryDrawer(false)}
                      aria-label="إغلاق قائمة الوسائط"
                      className="min-h-[34px] min-w-[34px] rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-60 overflow-y-auto">
                  {/* First Tile: Live Camera */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowMediaGalleryDrawer(false);
                      onOpenCamera();
                    }}
                    className="aspect-square rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex flex-col items-center justify-center gap-1.5 shadow-md hover:brightness-105 active:scale-95 transition-all"
                  >
                    <Camera className="w-7 h-7" />
                    <span className="text-[11px] font-semibold">الكاميرا</span>
                  </button>

                  {/* Second Tile: Pick Photo / Video from Device */}
                  <button
                    type="button"
                    onClick={() => mediaInputRef.current?.click()}
                    className="aspect-square rounded-2xl bg-sky-500/12 border border-sky-500/30 text-sky-600 dark:text-sky-400 flex flex-col items-center justify-center gap-1.5 hover:bg-sky-500/20 active:scale-95 transition-all"
                  >
                    <ImageIcon className="w-6 h-6" />
                    <span className="text-[11px] font-semibold">من الجهاز</span>
                  </button>

                  {/* Third Tile: Dedicated Shared Media Gallery for Current Conversation */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowMediaGalleryDrawer(false);
                      setShowSharedGalleryModal(true);
                    }}
                    className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 flex flex-col items-center justify-center gap-1.5 hover:ring-2 hover:ring-sky-500 active:scale-95 transition-all"
                  >
                    {latestSharedMedia?.kind === "image" &&
                    latestSharedMedia.attachment?.url ? (
                      <>
                        <img
                          src={latestSharedMedia.attachment.url}
                          alt="الوسائط المشتركة"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30" />
                      </>
                    ) : null}
                    <Images
                      className={`relative z-10 w-6 h-6 ${
                        latestSharedMedia?.kind === "image"
                          ? "text-white"
                          : "text-sky-500"
                      }`}
                    />
                    <span
                      className={`relative z-10 text-[11px] font-semibold text-center px-1 leading-tight ${
                        latestSharedMedia?.kind === "image" ? "text-white" : ""
                      }`}
                    >
                      معرض المحادثة
                    </span>
                    <span
                      className={`relative z-10 text-[10px] font-mono-tabular ${
                        latestSharedMedia?.kind === "image"
                          ? "text-slate-200"
                          : "text-slate-400"
                      }`}
                    >
                      {sharedMediaMessages.length} ملف
                    </span>
                  </button>

                  {/* Quick Gallery Thumbnails */}
                  {APP_GALLERY_IMAGES.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => {
                        setShowMediaGalleryDrawer(false);
                        onOpenMediaEditor(img.url, img.title, "image");
                      }}
                      className="group relative aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:ring-2 hover:ring-sky-500 transition-all"
                    >
                      <img
                        src={img.url}
                        alt={img.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute inset-x-0 bottom-0 px-1.5 py-1 bg-black/55 text-[10px] text-white truncate text-center">
                        {img.title}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {showAttachDrawer && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-3.5 rounded-2xl bg-white/95 dark:bg-[#121824]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-3"
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 flex flex-col items-center justify-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 transition-colors"
                  >
                    <FileText className="w-5 h-5" />
                    <span>ملف / مستند</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => audioFileInputRef.current?.click()}
                    className="p-3 rounded-2xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 flex flex-col items-center justify-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 transition-colors"
                  >
                    <Music className="w-5 h-5" />
                    <span>ملف صوتي</span>
                  </button>

                  <button
                    type="button"
                    disabled={locationBusy}
                    onClick={handleShareLocation}
                    className="p-3 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 flex flex-col items-center justify-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 transition-colors disabled:opacity-60"
                  >
                    <MapPin className="w-5 h-5" />
                    <span>{locationBusy ? "جاري التحديد..." : "الموقع الجغرافي"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAttachDrawer(false);
                      setShowGiftTray(true);
                    }}
                    className="p-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 flex flex-col items-center justify-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 transition-colors"
                  >
                    <Gift className="w-5 h-5" />
                    <span>هدية تفاعلية</span>
                  </button>
                </div>

                {locationFeedback && (
                  <div className="text-[11px] text-rose-500 px-1">
                    {locationFeedback}
                  </div>
                )}

                {/* Self-Destruct & Full Scheduled Message Counter (sec, min, hr, day, month) */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Timer className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-slate-400">تدمير ذاتي:</span>
                    {[
                      { label: "إيقاف", val: 0 },
                      { label: "10 ث", val: 10 },
                      { label: "60 ث", val: 60 },
                      { label: "ساعة", val: 3600 },
                    ].map((t) => (
                      <button
                        key={t.val}
                        type="button"
                        onClick={() => setSelfDestructSec(t.val)}
                        className={`px-2 py-1 rounded-lg ${
                          selfDestructSec === t.val
                            ? "bg-amber-500 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setScheduleEnabled((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        scheduleEnabled
                          ? "bg-sky-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      جدولة الإرسال
                    </button>
                    {scheduleEnabled && (
                      <>
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={scheduleAmount}
                          onChange={(e) =>
                            setScheduleAmount(Math.max(1, Number(e.target.value)))
                          }
                          className="w-16 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono-tabular text-center"
                        />
                        <select
                          value={scheduleUnit}
                          onChange={(e) =>
                            setScheduleUnit(e.target.value as typeof scheduleUnit)
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800"
                        >
                          <option value="seconds">ثوانٍ</option>
                          <option value="minutes">دقائق</option>
                          <option value="hours">ساعات</option>
                          <option value="days">أيام</option>
                          <option value="months">أشهر</option>
                        </select>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Easy-Access Full Emoji + Animated GIF + Sticker Drawer */}
            {showExpressionDrawer && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-3 rounded-2xl bg-white/95 dark:bg-[#121824]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-1">
                    {[
                      { id: "emoji", label: "جميع الإيموجيات" },
                      { id: "gif", label: "GIF متحركة" },
                      { id: "sticker", label: "ملصقات" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setExpressionTab(t.id as typeof expressionTab)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium ${
                          expressionTab === t.id
                            ? "bg-sky-600 text-white"
                            : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowExpressionDrawer(false)}
                    className="p-1 text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {expressionTab !== "emoji" && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={webPackQuery}
                      onChange={(e) => setWebPackQuery(e.target.value)}
                      placeholder={
                        expressionTab === "gif"
                          ? "ابحث عن GIF متحركة من الويب (مثال: ضحك، قلب، حماس، rocket)..."
                          : "ابحث عن ملصقات من الويب..."
                      }
                      className="w-full pr-8 pl-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs focus:outline-none"
                    />
                  </div>
                )}

                {expressionTab === "emoji" && (
                  <div className="max-h-52 overflow-y-auto space-y-3 pr-1">
                    {EMOJI_CATEGORIES.map((cat) => (
                      <div key={cat.label} className="space-y-1">
                        <div className="text-[11px] text-slate-400 font-medium">
                          {cat.label}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {cat.emojis.map((em) => (
                            <button
                              key={em}
                              type="button"
                              onClick={() => setDraft((d) => d + em)}
                              className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-lg flex items-center justify-center"
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {expressionTab === "gif" && (
                  <div className="max-h-56 overflow-y-auto space-y-2.5">
                    {loadingWebPack && (
                      <div className="text-[11px] text-slate-400">
                        جاري جلب ملفات GIF من الويب...
                      </div>
                    )}
                    {webGifs.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {webGifs.map((wg) => (
                          <button
                            key={wg.id}
                            type="button"
                            onClick={() => {
                              onSendMessage({
                                kind: "gif",
                                text: "",
                                gifUrl: wg.url,
                                gifTitle: wg.title,
                                selfDestructSeconds: selfDestructSec || undefined,
                              });
                              setShowExpressionDrawer(false);
                            }}
                            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:ring-2 hover:ring-sky-500 flex flex-col items-center gap-1 transition-all"
                          >
                            <img
                              src={wg.url}
                              alt={wg.title}
                              loading="lazy"
                              className="w-14 h-14 object-contain rounded-lg"
                            />
                            <span className="text-[10px] text-slate-400 truncate w-full text-center">
                              {wg.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                      {ANIMATED_GIFS.map((gif) => (
                        <button
                          key={gif.id}
                          type="button"
                          onClick={() => {
                            onSendMessage({
                              kind: "gif",
                              text: "",
                              gifData: gif,
                              selfDestructSeconds: selfDestructSec || undefined,
                            });
                            setShowExpressionDrawer(false);
                          }}
                          className={`p-2.5 rounded-xl bg-gradient-to-br ${gif.palette} text-white flex flex-col items-center gap-1 hover:scale-[1.02] transition-transform`}
                        >
                          <span className="text-xl">{gif.symbol}</span>
                          <span className="text-[11px] font-medium">{gif.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {expressionTab === "sticker" && (
                  <div className="max-h-56 overflow-y-auto space-y-2.5">
                    {loadingWebPack && (
                      <div className="text-[11px] text-slate-400">
                        جاري جلب ملصقات الويب...
                      </div>
                    )}
                    {webStickers.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {webStickers.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              onSendMessage({
                                kind: "sticker",
                                text: st.title,
                                stickerUrl: st.url,
                                selfDestructSeconds: selfDestructSec || undefined,
                              });
                              setShowExpressionDrawer(false);
                            }}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-sky-500/15 flex flex-col items-center gap-1"
                          >
                            <img
                              src={st.url}
                              alt={st.title}
                              loading="lazy"
                              className="w-12 h-12 object-contain"
                            />
                            <span className="text-[10px] truncate w-full text-center">
                              {st.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                      {STICKER_PACK.map((stk) => (
                        <button
                          key={stk.id}
                          type="button"
                          onClick={() => {
                            onSendMessage({
                              kind: "sticker",
                              text: `${stk.symbol} ${stk.label}`,
                              selfDestructSeconds: selfDestructSec || undefined,
                            });
                            setShowExpressionDrawer(false);
                          }}
                          className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 text-xs font-medium flex flex-col items-center gap-1"
                        >
                          <span className="text-xl">{stk.symbol}</span>
                          <span>{stk.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {showGiftTray && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-3 rounded-2xl bg-white/95 dark:bg-[#121824]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-2xl flex items-center justify-between gap-2 flex-wrap"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  {INTERACTIVE_GIFTS.map((gift) => (
                    <button
                      key={gift.id}
                      type="button"
                      onClick={() => {
                        onSendMessage({
                          kind: "gift",
                          text: `أرسل لك هدية: ${gift.title}`,
                          giftType: gift,
                        });
                        setShowGiftTray(false);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 text-xs font-medium flex items-center gap-1.5"
                    >
                      <span className="text-base">{gift.symbol}</span>
                      <span>{gift.title}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowGiftTray(false)}
                  className="p-1.5 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Reply / Edit / Schedule Indicator */}
          {(replyTo || editingMsg || selfDestructSec > 0 || scheduleEnabled) && (
            <div className="px-3.5 py-1.5 rounded-xl bg-white/90 dark:bg-[#121824]/90 backdrop-blur-md border border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
              <div className="truncate text-slate-500 dark:text-slate-300">
                {editingMsg
                  ? `تعديل: ${editingMsg.text}`
                  : replyTo
                  ? `اقتباس: ${replyTo.text || "مرفق"}`
                  : scheduleEnabled
                  ? `مجدولة بعد ${scheduleAmount} ${
                      scheduleUnit === "seconds"
                        ? "ثانية"
                        : scheduleUnit === "minutes"
                        ? "دقيقة"
                        : scheduleUnit === "hours"
                        ? "ساعة"
                        : scheduleUnit === "days"
                        ? "يوم"
                        : "شهر"
                    }`
                  : `تدمير ذاتي (${selfDestructSec} ثانية)`}
              </div>
              <button
                type="button"
                onClick={() => {
                  setReplyTo(null);
                  setEditingMsg(null);
                  setSelfDestructSec(0);
                  setScheduleEnabled(false);
                }}
                className="text-slate-400 hover:text-rose-500 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Self-Chat Tag Composer Strip */}
          {contact.isSelfChat && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <Hash className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              {SELF_CHAT_TAGS.map((tag) => {
                const active = selectedSelfTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setSelectedSelfTags((prev) =>
                        prev.includes(tag)
                          ? prev.filter((x) => x !== tag)
                          : [...prev, tag]
                      )
                    }
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-sky-600 text-white"
                        : "bg-white/90 dark:bg-[#121824]/90 border border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}

          {/* Main Compact Floating Input Bubble (Dedicated Send Button, Completely Decoupled from Enter/Newline and Spacebar) */}
          {sendingRestricted && !editingMsg ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-[22px] bg-white/95 dark:bg-[#121824]/95 backdrop-blur-xl border border-amber-500/30 shadow-xl text-xs text-amber-500">
              <div className="flex items-center gap-2 font-medium">
                <Lock className="w-4 h-4 shrink-0" />
                <span>
                  {myGroupMember?.mutedSending
                    ? "تم تقييد إرسالك في هذه المجموعة من قِبل المشرف."
                    : "الإرسال متاح للمشرفين فقط حالياً."}
                </span>
              </div>
              {contact.isGroup && onUpdateContact && (
                <button
                  type="button"
                  onClick={onOpenContactProfile}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-[11px] font-semibold shrink-0"
                >
                  الصلاحيات
                </button>
              )}
            </div>
          ) : isRecording && isRecordingLocked ? (
            <div className="flex items-center justify-between gap-3 p-2 rounded-[28px] bg-white/95 dark:bg-[#121824]/95 backdrop-blur-xl border border-sky-500/40 shadow-2xl">
              <button
                type="button"
                onClick={() => finishVoiceRecording(true)}
                aria-label="حذف التسجيل الصوتي"
                className="min-h-[52px] px-5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 text-sm font-semibold flex items-center justify-center gap-2 transition-colors shrink-0"
              >
                <Trash2 className="w-5 h-5" />
                <span>حذف</span>
              </button>

              <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-slate-100 dark:bg-slate-900 text-rose-500 font-mono-tabular text-sm font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                <span>
                  {Math.floor(recordSeconds / 60)}:
                  {String(recordSeconds % 60).padStart(2, "0")}
                </span>
              </div>

              <button
                type="button"
                onClick={() => finishVoiceRecording(false)}
                aria-label="إرسال التسجيل الصوتي"
                className="min-h-[52px] px-6 rounded-full bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-sky-600/25 transition-colors shrink-0"
              >
                <Send className="w-5 h-5" />
                <span>إرسال</span>
              </button>
            </div>
          ) : (
            <div className="flex items-end gap-1.5 p-1.5 rounded-[28px] bg-white/95 dark:bg-[#121824]/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/70 shadow-2xl">
              {!isRecording && (
                <>
                  {/* Photos & Videos Gallery Button (First Tile = Camera) */}
                  <button
                    type="button"
                    disabled={mediaRestricted}
                    onClick={() => {
                      if (mediaRestricted) return;
                      setShowMediaGalleryDrawer((v) => !v);
                      setShowAttachDrawer(false);
                      setShowExpressionDrawer(false);
                      setShowGiftTray(false);
                    }}
                    aria-label="الصور والفيديوهات والكاميرا"
                    title={mediaRestricted ? "إرسال الوسائط مقيد من المشرف" : "الصور والفيديوهات"}
                    className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-sky-500 hover:bg-sky-500/10 disabled:opacity-35 shrink-0 transition-colors"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>

                  {/* Paperclip: Files, Audio, Location, Self-Destruct, Schedule */}
                  <button
                    type="button"
                    disabled={mediaRestricted}
                    onClick={() => {
                      if (mediaRestricted) return;
                      setShowAttachDrawer((v) => !v);
                      setShowMediaGalleryDrawer(false);
                      setShowExpressionDrawer(false);
                      setShowGiftTray(false);
                    }}
                    aria-label="المرفقات والملفات والموقع"
                    title={mediaRestricted ? "إرسال الوسائط مقيد من المشرف" : "ملفات، صوتيات، موقع"}
                    className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 shrink-0 transition-colors"
                  >
                    {mediaRestricted ? <ImageOff className="w-5 h-5 text-amber-500" /> : <Paperclip className="w-5 h-5" />}
                  </button>

                  {/* Emoji / GIF / Stickers */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowExpressionDrawer((v) => !v);
                      setShowMediaGalleryDrawer(false);
                      setShowAttachDrawer(false);
                      setShowGiftTray(false);
                    }}
                    aria-label="إيموجي وGIF وملصقات"
                    className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
                  >
                    <Smile className="w-5 h-5" />
                  </button>
                </>
              )}

              {isRecording ? (
                <div
                  className={`flex-1 flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium ${
                    willCancelRecording ? "text-rose-500" : "text-slate-600 dark:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono-tabular">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span className="text-sm font-semibold">
                      {Math.floor(recordSeconds / 60)}:
                      {String(recordSeconds % 60).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-[11px] truncate">
                    {willCancelRecording
                      ? "اترك للإلغاء..."
                      : "← اسحب للإلغاء · ارفع للأعلى للقفل ↑"}
                  </span>
                </div>
              ) : (
                <textarea
                  ref={composerInputRef}
                  rows={1}
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    e.currentTarget.style.height = "auto";
                    e.currentTarget.style.height = `${Math.min(
                      e.currentTarget.scrollHeight,
                      112
                    )}px`;
                  }}
                  onKeyDown={(e) => {
                    // Enter inserts a new line naturally and NEVER sends; Space inserts a space naturally
                    if (e.key === " " || e.key === "Enter") {
                      e.stopPropagation();
                    }
                  }}
                  placeholder={
                    editingMsg
                      ? "تعديل نص الرسالة..."
                      : contact.isSelfChat
                      ? "دوّن ملاحظتك أو احفظ رابطاً هنا..."
                      : "اكتب رسالتك هنا (السطر التالي بالضغط على Enter)..."
                  }
                  className="flex-1 bg-transparent px-2 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none resize-none max-h-28 leading-5"
                />
              )}

              {/* Large Hold-to-Record / Slide-Up-to-Lock Microphone Button */}
              {(!draft.trim() || isRecording) && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {}
                    voiceStartPointRef.current = { x: e.clientX, y: e.clientY };
                    void startVoiceRecording();
                  }}
                  onPointerMove={(e) => {
                    if (!isRecording || isRecordingLocked || !voiceStartPointRef.current) return;
                    const dx = e.clientX - voiceStartPointRef.current.x;
                    const dy = e.clientY - voiceStartPointRef.current.y;
                    if (dy < -52) {
                      setIsRecordingLocked(true);
                      setWillCancelRecording(false);
                      setDragVoiceDelta({ x: 0, y: 0 });
                    } else {
                      setDragVoiceDelta({
                        x: Math.max(-100, Math.min(100, dx)),
                        y: Math.max(-52, Math.min(12, dy)),
                      });
                      setWillCancelRecording(Math.abs(dx) > 82);
                    }
                  }}
                  onPointerUp={() => {
                    if (isRecording && !isRecordingLocked) {
                      finishVoiceRecording(willCancelRecording);
                    }
                  }}
                  onPointerCancel={() => {
                    if (isRecording && !isRecordingLocked) {
                      finishVoiceRecording(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !isRecording) {
                      e.preventDefault();
                      void startVoiceRecording().then(() => setIsRecordingLocked(true));
                    }
                  }}
                  style={
                    isRecording && !isRecordingLocked
                      ? {
                          transform: `translate(${dragVoiceDelta.x * 0.45}px, ${
                            dragVoiceDelta.y * 0.55
                          }px) scale(1.16)`,
                        }
                      : undefined
                  }
                  aria-label="اضغط مطولاً للتسجيل الصوتي، اترك للإرسال، ارفع للأعلى للقفل"
                  title="اضغط مطولاً للتسجيل · اترك للإرسال · ارفع للأعلى للقفل"
                  className={`w-12 h-12 min-h-[48px] min-w-[48px] rounded-full flex items-center justify-center shrink-0 select-none touch-none transition-colors shadow-md ${
                    isRecording
                      ? willCancelRecording
                        ? "bg-rose-600 text-white"
                        : "bg-sky-600 text-white"
                      : "bg-sky-500/15 text-sky-600 dark:text-sky-400 hover:bg-sky-500/25"
                  }`}
                >
                  <Mic className="w-6 h-6" />
                </button>
              )}

              {/* Explicit Send Button (Shown cleanly when text draft has content or editing) */}
              {!isRecording && (draft.trim() || editingMsg) && (
                <button
                  type="button"
                  onClick={() => handleSendText()}
                  disabled={!draft.trim()}
                  aria-label="إرسال الرسالة"
                  className="min-h-[46px] px-4 rounded-full bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 shadow-md shadow-sky-600/20"
                >
                  <Send className="w-4 h-4" />
                  <span>{editingMsg ? "حفظ" : "إرسال"}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>

      <input
        ref={mediaInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={handleMediaFilePick}
      />
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleGenericFilePick}
      />
      <input
        ref={audioFileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleAudioFilePick}
      />

      {simulateKeyboard && (
        <div className="absolute inset-x-0 bottom-0 h-[210px] z-20 bg-slate-200/95 dark:bg-[#0E131C]/95 border-t border-slate-300 dark:border-slate-800 p-4 flex flex-col items-center justify-center text-xs text-slate-500 dark:text-slate-400">
          <span>منطقة لوحة المفاتيح الافتراضية</span>
          <button
            type="button"
            onClick={() => setSimulateKeyboard(false)}
            className="mt-2 px-3 py-1 rounded-lg bg-slate-300 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            إغلاق لوحة المفاتيح
          </button>
        </div>
      )}

      {/* Clear Entire Chat Confirmation Modal */}
      {showClearChatModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#121722] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="font-display text-base font-semibold">مسح المحادثة</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              هل تريد مسح جميع الرسائل في هذه المحادثة؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onClearChat("everyone");
                  setShowClearChatModal(false);
                }}
                className="w-full min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium"
              >
                مسح المحادثة لدى الطرفين
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearChat("me");
                  setShowClearChatModal(false);
                }}
                className="w-full min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium"
              >
                مسح من جهازي فقط
              </button>
              <button
                type="button"
                onClick={() => setShowClearChatModal(false)}
                className="w-full min-h-[38px] rounded-xl text-xs text-slate-400"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3-Option Delete Message Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#121722] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="font-display text-base font-semibold">خيارات حذف الرسالة</h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteMessage(deleteTarget.id, "everyone");
                  setDeleteTarget(null);
                }}
                className="w-full min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium"
              >
                {contact.isGroup && isGroupAdmin && deleteTarget.sender !== "me"
                  ? "حذف الرسالة بواسطة المشرف (من الكل)"
                  : "حذف من الكل (الطرفين)"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteMessage(deleteTarget.id, "recipient");
                  setDeleteTarget(null);
                }}
                className="w-full min-h-[42px] rounded-xl bg-amber-500/15 text-amber-500 hover:bg-amber-500/25 text-xs font-medium"
              >
                حذف من الطرف الآخر فقط
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteMessage(deleteTarget.id, "me");
                  setDeleteTarget(null);
                }}
                className="w-full min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium"
              >
                حذف من عندي فقط
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-full min-h-[38px] rounded-xl text-xs text-slate-400"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forward Modal */}
      {forwardTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#121722] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold">إعادة توجيه إلى</h3>
              <button type="button" onClick={() => setForwardTarget(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {allContacts
                .filter((c) => c.id !== contact.id)
                .map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onForwardMessage(forwardTarget.id, c.id);
                      setForwardTarget(null);
                    }}
                    className="w-full p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-3 text-right"
                  >
                    <img
                      src={c.avatar}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-sm font-medium">{c.name}</div>
                      <div className="text-xs text-slate-400 font-mono-tabular">
                        {c.username}
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {showSharedGalleryModal && (
        <SharedMediaGalleryModal
          contact={contact}
          messages={visibleMessages}
          onClose={() => setShowSharedGalleryModal(false)}
          onJumpToMessage={(messageId) => jumpToQuoted(messageId)}
          onForwardMessage={(msg) => setForwardTarget(msg)}
          onPickDeviceMedia={() => mediaInputRef.current?.click()}
          onOpenCamera={() => onOpenCamera()}
        />
      )}

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6 cursor-pointer"
        >
          <img
            src={lightboxUrl}
            alt="عرض الصورة"
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full rounded-2xl object-contain"
          />
        </div>
      )}

      {/* Compact Floating Reactions (Above) + Floating Actions Menu (No Screen Blur, No Preview Card, No Close Button) */}
      {centeredMsgTarget && (() => {
        const targetMember =
          contact.isGroup && centeredMsgTarget.sender === "them"
            ? groupMembers.find(
                (m) => m.id !== "me" && m.name === centeredMsgTarget.senderName
              ) ?? groupMembers.find((m) => m.id !== "me")
            : undefined;
        const canEditThisMsg =
          centeredMsgTarget.kind === "text" &&
          (centeredMsgTarget.sender === "me" || (contact.isGroup && isGroupAdmin));

        const vw = typeof window !== "undefined" ? window.innerWidth : 390;
        const vh = typeof window !== "undefined" ? window.innerHeight : 844;
        const menuW = Math.min(264, vw - 24);
        const rawLeft = msgAnchorRect
          ? centeredMsgTarget.sender === "me"
            ? msgAnchorRect.right - menuW
            : msgAnchorRect.left
          : (vw - menuW) / 2;
        const clampedLeft = Math.max(12, Math.min(vw - menuW - 12, rawLeft));
        const anchorTop = msgAnchorRect ? msgAnchorRect.top : vh * 0.42;
        const estimatedHeight = showMoreEmojisInOverlay ? 410 : 310;
        const clampedTop = Math.max(
          16,
          Math.min(vh - estimatedHeight - 16, anchorTop - 58)
        );

        return (
          <div
            onClick={() => setCenteredMsgTarget(null)}
            className="fixed inset-0 z-50 bg-black/15"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.14 }}
              onClick={(e) => e.stopPropagation()}
              style={{ top: `${clampedTop}px`, left: `${clampedLeft}px`, width: `${menuW}px` }}
              className="fixed z-50 space-y-2"
            >
              {/* Floating Reactions Pill Directly Above */}
              {reactionsRestricted ? (
                <div className="py-2 px-3 rounded-2xl bg-white dark:bg-[#141B29] border border-amber-500/30 text-amber-500 text-[11px] text-center flex items-center justify-center gap-1.5 shadow-xl">
                  <Lock className="w-3.5 h-3.5" />
                  <span>التفاعلات مقيدة</span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-0.5 py-1.5 px-2 rounded-full bg-white dark:bg-[#141B29] border border-slate-200 dark:border-slate-700 shadow-xl">
                  {QUICK_REACTION_EMOJIS.slice(0, 6).map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        onToggleReaction(centeredMsgTarget.id, em);
                        setCenteredMsgTarget(null);
                      }}
                      className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-xl flex items-center justify-center transition-transform hover:scale-125"
                    >
                      {em}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowMoreEmojisInOverlay((v) => !v)}
                    aria-label="المزيد من الإيموجيات"
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-sky-500 flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              {showMoreEmojisInOverlay && !reactionsRestricted && (
                <div className="max-h-40 overflow-y-auto space-y-2 p-2.5 rounded-2xl bg-white dark:bg-[#141B29] border border-slate-200 dark:border-slate-700 shadow-xl">
                  {EMOJI_CATEGORIES.map((cat) => (
                    <div key={cat.label} className="space-y-1">
                      <div className="text-[10px] text-slate-400 font-medium">
                        {cat.label}
                      </div>
                      <div className="grid grid-cols-6 gap-1">
                        {cat.emojis.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => {
                              onToggleReaction(centeredMsgTarget.id, em);
                              setCenteredMsgTarget(null);
                            }}
                            className="h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-lg flex items-center justify-center"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Compact Floating Actions List */}
              <div className="rounded-2xl bg-white dark:bg-[#141B29] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo(centeredMsgTarget);
                    setCenteredMsgTarget(null);
                  }}
                  className="w-full min-h-[40px] px-3.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between"
                >
                  <span>اقتباس / رد</span>
                  <Reply className="w-4 h-4 text-sky-500" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(centeredMsgTarget.text || "");
                    setCopiedId(centeredMsgTarget.id);
                    setTimeout(() => setCopiedId(null), 1200);
                    setCenteredMsgTarget(null);
                  }}
                  className="w-full min-h-[40px] px-3.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between"
                >
                  <span>نسخ</span>
                  {copiedId === centeredMsgTarget.id ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {canEditThisMsg && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMsg(centeredMsgTarget);
                      setDraft(centeredMsgTarget.text);
                      setCenteredMsgTarget(null);
                    }}
                    className="w-full min-h-[40px] px-3.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between"
                  >
                    <span>
                      {centeredMsgTarget.sender !== "me" && isGroupAdmin
                        ? "تعديل (مشرف)"
                        : "تعديل"}
                    </span>
                    <Edit3 className="w-4 h-4 text-slate-400" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onToggleStarMessage(centeredMsgTarget.id);
                    setCenteredMsgTarget(null);
                  }}
                  className="w-full min-h-[40px] px-3.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between"
                >
                  <span>
                    {centeredMsgTarget.starred ? "إلغاء التثبيت" : "تثبيت / حفظ"}
                  </span>
                  <Bookmark
                    className={`w-4 h-4 ${
                      centeredMsgTarget.starred ? "text-amber-500" : "text-slate-400"
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForwardTarget(centeredMsgTarget);
                    setCenteredMsgTarget(null);
                  }}
                  className="w-full min-h-[40px] px-3.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center justify-between"
                >
                  <span>إعادة توجيه</span>
                  <Forward className="w-4 h-4 text-slate-400" />
                </button>

                {contact.isGroup && isGroupAdmin && onUpdateContact && targetMember && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateContact({
                          ...contact,
                          groupMembers: groupMembers.map((m) =>
                            m.id === targetMember.id
                              ? { ...m, restrictedReactions: !m.restrictedReactions }
                              : m
                          ),
                        });
                        setCenteredMsgTarget(null);
                      }}
                      className="w-full min-h-[40px] px-3.5 hover:bg-amber-500/10 text-amber-500 flex items-center justify-between"
                    >
                      <span>
                        {targetMember.restrictedReactions
                          ? "فك تقييد التفاعل"
                          : "تقييد تفاعله"}
                      </span>
                      <Smile className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onUpdateContact({
                          ...contact,
                          groupMembers: groupMembers.filter((m) => m.id !== targetMember.id),
                        });
                        setCenteredMsgTarget(null);
                      }}
                      className="w-full min-h-[40px] px-3.5 hover:bg-rose-500/10 text-rose-500 flex items-center justify-between"
                    >
                      <span>طرد العضو</span>
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDeleteTarget(centeredMsgTarget);
                    setCenteredMsgTarget(null);
                  }}
                  className="w-full min-h-[40px] px-3.5 hover:bg-rose-500/10 text-rose-500 flex items-center justify-between"
                >
                  <span>
                    {centeredMsgTarget.sender !== "me" && isGroupAdmin
                      ? "حذف (مشرف)"
                      : "حذف"}
                  </span>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}

      {/* Pinned / Starred Messages Panel Modal */}
      {showPinnedPanel && (
        <div
          onClick={() => setShowPinnedPanel(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#121722] border border-slate-200 dark:border-slate-800 p-5 space-y-4 max-h-[80dvh] flex flex-col"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pin className="w-4 h-4 text-amber-500" />
                <h3 className="font-display text-sm font-semibold">
                  الرسائل المثبتة ({pinnedMessages.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPinnedPanel(false)}
                className="p-1 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {pinnedMessages.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  لا توجد رسائل مثبتة في هذه المحادثة بعد. اضغط على أيقونة الحفظ أسفل أي رسالة لتثبيتها هنا.
                </div>
              ) : (
                pinnedMessages.map((pm) => (
                  <div
                    key={pm.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-tabular">
                      <span>{pm.sender === "me" ? "أنت" : contact.nickname || contact.name}</span>
                      <span>
                        {new Date(pm.timestamp).toLocaleTimeString("ar-SA", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed">
                      {pm.text || pm.attachment?.name || "مرفق"}
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onToggleStarMessage(pm.id)}
                        className="text-[11px] text-amber-500 hover:underline"
                      >
                        إلغاء التثبيت
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowPinnedPanel(false);
                          jumpToQuoted(pm.id);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-[11px] font-medium"
                      >
                        الانتقال للرسالة
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Games Modal */}
      {activeGameModal && (
        <ChatGamesModal
          contactName={contact.nickname || contact.name}
          initialGame={activeGameModal}
          onSendGameMessage={(text) =>
            onSendMessage({
              kind: "text",
              text,
            })
          }
          onClose={() => setActiveGameModal(null)}
        />
      )}

      {/* Live Preview Modal from Quick Theme Switcher */}
      {onUpdateContact && (
        <ThemeLivePreviewModal
          theme={previewTheme}
          initialOverrides={
            previewTheme && contact.customChatThemeId === previewTheme.id
              ? contact.customThemeOverrides
              : undefined
          }
          defaultBubbleStyle={contact.customBubbleStyle ?? appearance.bubbleStyle}
          isFavorite={previewTheme ? effectiveFavorites.includes(previewTheme.id) : false}
          onToggleFavorite={handleToggleFav}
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
      )}
    </div>
  );
};
