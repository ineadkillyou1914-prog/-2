import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  Bookmark,
  Clock,
  Lock,
  MessageSquarePlus,
  Pencil,
  Pin,
  Radio,
  Search,
  Settings,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  AppReleaseConfig,
  AppearanceConfig,
  CallRecord,
  ChatMessage,
  Contact,
  ContactRequest,
  DefenderHashRecord,
  DeveloperControlState,
  GifCardData,
  GroupInvite,
  ManonAutoPatchRecord,
  ManonDefenderState,
  ManonDefensiveDecision,
  ManonImmuneState,
  ManonInputChannelsConfig,
  ManonPenTestSimResult,
  ManonRewardEntry,
  ManonScanReport,
  ManonVoiceConfig,
  MentionNotification,
  NoteAudienceType,
  StealthConfig,
  StoryItem,
  TempNote,
  UserProfile,
} from "../../types/app";
import { APP_GALLERY_IMAGES } from "../../data/appGallery";
import { GalleryAvatarPicker } from "./BackgroundAndGalleryPicker";
import {
  computeOutgoingIntegrityHash,
  encryptMessagePayload,
  fuzzyMatchScore,
} from "../../utils/crypto";
import { cleanRoomFetch } from "../../utils/memorySandbox";
import { ChatViewport } from "./ChatViewport";
import { ProfileSettingsModal } from "./ProfileSettingsModal";
import { ContactProfileModal } from "./ContactProfileModal";
import { EditedMediaResult, MediaEditorModal } from "../media/MediaEditorModal";
import { CameraModal } from "../media/CameraModal";
import { CallOverlay } from "../calls/CallOverlay";
import { ManonConsole } from "../manon/ManonConsole";
import {
  MentionRichText,
  NoteComposerModal,
  NoteViewerModal,
  TempNotesStrip,
} from "./NotesBarAndModals";
import { StoryEditorModal } from "./StoryEditorModal";
import { ChatLongPressPeekModal } from "./ChatLongPressPeekModal";
import type { AssetLinksCheckResult } from "../../hooks/useAppReleaseControl";

interface MessengerShellProps {
  userProfile: UserProfile;
  stealthConfig: StealthConfig;
  appearance: AppearanceConfig;
  contacts: Contact[];
  contactRequests: ContactRequest[];
  groupInvites: GroupInvite[];
  messages: ChatMessage[];
  stories: StoryItem[];
  calls: CallRecord[];
  tempNotes: TempNote[];
  mentionNotifications: MentionNotification[];
  onCreateOrReplaceNote: (payload: {
    content: string;
    mentions: string[];
    audienceType: NoteAudienceType;
    allowedUserIds: string[];
  }) => Promise<void> | void;
  onEditNote: (
    noteId: string,
    payload: {
      content: string;
      mentions: string[];
      audienceType: NoteAudienceType;
      allowedUserIds: string[];
    }
  ) => Promise<void> | void;
  onDeleteNote: (noteId: string) => Promise<void> | void;
  onNotifyMentions: (notifs: MentionNotification[]) => void;
  onMarkMentionsRead: () => void;
  latestScan: ManonScanReport | null;
  nextAutoScanAt: number;
  defenderState: ManonDefenderState;
  voiceConfig: ManonVoiceConfig;
  inputChannels: ManonInputChannelsConfig;
  immuneState: ManonImmuneState;
  developerControl: DeveloperControlState;
  isDeveloperMode?: boolean;
  onSetDeveloperMode?: (enabled: boolean) => void;
  openManonInitially?: boolean;
  onClearOpenManonInitially?: () => void;
  onUpdateVoiceConfig: React.Dispatch<React.SetStateAction<ManonVoiceConfig>>;
  onUpdateInputChannels: React.Dispatch<React.SetStateAction<ManonInputChannelsConfig>>;
  onGrantReward: (
    reason: string,
    points: number,
    category: ManonRewardEntry["category"]
  ) => void;
  onRecordAttackerSignature: (params: {
    signatureKey: string;
    vectorName: string;
    sampleSnippet: string;
    countermeasureTitle: string;
    countermeasureCode: string;
    severity: "critical" | "high" | "medium";
  }) => { recognized: boolean; pointsAwarded: number };
  onSyncWeeklyIntel: (
    memoryIsolation: boolean,
    focusTopic?: string
  ) => Promise<{ briefing: string; itemsCount: number; pointsAwarded: number }>;
  onLogDefensiveDecision: (
    decision: Omit<ManonDefensiveDecision, "id" | "timestamp">
  ) => void;
  onRunAutoPatchWorker: (params?: {
    targetFile?: string;
    codeSnippet?: string;
    comparisonMode?: "weekly_github" | "side_task" | "manual";
    memoryIsolation?: boolean;
  }) => Promise<{ patch: ManonAutoPatchRecord; githubComparisonSummary: string }>;
  onRecordPenTestAudit: (result: ManonPenTestSimResult) => void;
  onToggleAppDisabled: (
    disable: boolean,
    customReason?: string,
    recoveryMinutes?: number
  ) => void;
  onClearAllStoriesWithAudit: () => void;
  onValidateOutgoingHash: (params: {
    messageId: string;
    contactId: string;
    kind: string;
    text: string;
    mediaHint?: string;
    nonce: string;
    expectedHash: string;
    actualOutboundText?: string;
  }) => Promise<{ valid: boolean; record: DefenderHashRecord }>;
  onRunDeepDomSweep: () => number;
  onSimulateDomInjectionDrill: () => void;
  onSimulateHashTamperDrill: () => Promise<{ valid: boolean; record: DefenderHashRecord }>;
  onTriggerProactiveObfuscation: (reason: string) => void;
  onToggleDefenderMonitoring: () => void;
  onResetObfuscationShield: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  onUpdateStealth: (next: StealthConfig) => void;
  onUpdateAppearance: (next: AppearanceConfig) => void;
  onSetContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
  onSetRequests: React.Dispatch<React.SetStateAction<ContactRequest[]>>;
  onSetGroupInvites: React.Dispatch<React.SetStateAction<GroupInvite[]>>;
  onSetMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onSetStories: React.Dispatch<React.SetStateAction<StoryItem[]>>;
  onSetCalls: React.Dispatch<React.SetStateAction<CallRecord[]>>;
  onRunManonScan: (scanType: "manual" | "periodic_30m") => Promise<ManonScanReport | null>;
  onResetLockout: () => void;
  onPreviewBannedScreen: () => void;
  onLockVault: () => void;
  releaseConfig?: AppReleaseConfig | null;
  clientBuild?: number;
  onPublishRelease?: (
    nextConfig: Partial<AppReleaseConfig>,
    devKey?: string
  ) => Promise<{ ok: boolean; release?: AppReleaseConfig; error?: string }>;
  onVerifyAssetLinks?: () => Promise<AssetLinksCheckResult>;
  onApplyUpdate?: () => Promise<void>;
}

export const MessengerShell: React.FC<MessengerShellProps> = ({
  userProfile,
  stealthConfig,
  appearance,
  contacts,
  contactRequests,
  groupInvites,
  messages,
  stories,
  calls,
  tempNotes,
  mentionNotifications,
  onCreateOrReplaceNote,
  onEditNote,
  onDeleteNote,
  onNotifyMentions,
  onMarkMentionsRead,
  latestScan,
  nextAutoScanAt,
  defenderState,
  voiceConfig,
  inputChannels,
  immuneState,
  developerControl,
  isDeveloperMode = false,
  onSetDeveloperMode,
  openManonInitially,
  onClearOpenManonInitially,
  onUpdateVoiceConfig,
  onUpdateInputChannels,
  onGrantReward,
  onRecordAttackerSignature,
  onSyncWeeklyIntel,
  onLogDefensiveDecision,
  onRunAutoPatchWorker,
  onRecordPenTestAudit,
  onToggleAppDisabled,
  onClearAllStoriesWithAudit,
  onValidateOutgoingHash,
  onRunDeepDomSweep,
  onSimulateDomInjectionDrill,
  onSimulateHashTamperDrill,
  onTriggerProactiveObfuscation,
  onToggleDefenderMonitoring,
  onResetObfuscationShield,
  onUpdateProfile,
  onUpdateStealth,
  onUpdateAppearance,
  onSetContacts,
  onSetRequests,
  onSetGroupInvites,
  onSetMessages,
  onSetStories,
  onSetCalls,
  onRunManonScan,
  onResetLockout,
  onPreviewBannedScreen,
  onLockVault,
  releaseConfig,
  clientBuild,
  onPublishRelease,
  onVerifyAssetLinks,
  onApplyUpdate,
}) => {
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    contacts.find((c) => c.isSelfChat)?.id ??
      contacts.find((c) => !c.isHidden)?.id ??
      null
  );
  const [secondaryContactId, setSecondaryContactId] = useState<string | null>(null);
  const [isSplitView, setIsSplitView] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [showManonConsole, setShowManonConsole] = useState(
    Boolean(openManonInitially && isDeveloperMode)
  );
  const [deleteChatTarget, setDeleteChatTarget] = useState<Contact | null>(null);
  const [settingsModalSection, setSettingsModalSection] = useState<
    "profile" | "privacy" | "chats" | "story" | "data" | "fonts" | "manon" | "app" | null
  >(null);
  const [inspectContactId, setInspectContactId] = useState<string | null>(null);

  // Create Group / Channel modal state
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [newGroupType, setNewGroupType] = useState<"group" | "channel">("group");
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupUsername, setNewGroupUsername] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [newGroupAvatar, setNewGroupAvatar] = useState(APP_GALLERY_IMAGES[0].url);
  const [newGroupMemberIds, setNewGroupMemberIds] = useState<string[]>([]);

  // Floating Pencil Menu & Quick Start Chat modal
  const [showPencilMenu, setShowPencilMenu] = useState(false);
  const [showStartChatModal, setShowStartChatModal] = useState(false);

  const handleToggleFavoriteTheme = (themeId: string) => {
    const current = appearance.favoriteThemeIds ?? [];
    const next = current.includes(themeId)
      ? current.filter((id) => id !== themeId)
      : [themeId, ...current];
    onUpdateAppearance({ ...appearance, favoriteThemeIds: next });
  };
  const [startChatName, setStartChatName] = useState("");
  const [startChatHandle, setStartChatHandle] = useState("");

  // Quick Add Real Contact modal state
  const [showAddRealChatModal, setShowAddRealChatModal] = useState(false);
  const [realChatMethod, setRealChatMethod] = useState<
    "username" | "invite_link" | "qr" | "barcode"
  >("username");
  const [realChatName, setRealChatName] = useState("");
  const [realChatToken, setRealChatToken] = useState("");

  useEffect(() => {
    if (openManonInitially) {
      if (isDeveloperMode) {
        setShowManonConsole(true);
      }
      onClearOpenManonInitially?.();
    }
  }, [openManonInitially, isDeveloperMode, onClearOpenManonInitially]);

  useEffect(() => {
    if (!isDeveloperMode && showManonConsole) {
      setShowManonConsole(false);
    }
  }, [isDeveloperMode, showManonConsole]);

  // Story Editor & Story Viewer
  const [storyEditorKind, setStoryEditorKind] = useState<"text" | "image" | "video" | null>(null);
  const [viewingStory, setViewingStory] = useState<StoryItem | null>(null);
  const [storyReplyText, setStoryReplyText] = useState("");

  // Temporary Notes & Mention Notifications
  const [showNoteComposer, setShowNoteComposer] = useState(false);
  const [viewingFriendNote, setViewingFriendNote] = useState<TempNote | null>(null);
  const [showMentionsPopover, setShowMentionsPopover] = useState(false);

  // Long-Press Chat Peek + Bottom Action Sheet
  const [longPressPeekContactId, setLongPressPeekContactId] = useState<string | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);

  // Media Editor & Camera state
  const [editorPayload, setEditorPayload] = useState<{
    url: string;
    name: string;
    kind: "image" | "video";
    target: "chat" | "story";
  } | null>(null);
  const [showCameraModal, setShowCameraModal] = useState(false);

  // Active Call state
  const [activeCall, setActiveCall] = useState<{
    contact: Contact;
    type: "voice" | "video";
    sasCode: string;
  } | null>(null);

  // Secret developer trigger (LucidAbyss) OR per-contact hidden chat secret code
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;

    const matchesDevCode =
      q === "LucidAbyss" ||
      (stealthConfig.secretCode && q === `${stealthConfig.secretCode}:LucidAbyss`);
    if (matchesDevCode) {
      setSearchQuery("");
      onSetDeveloperMode?.(true);
      setShowManonConsole(true);
      return;
    }

    const hiddenMatch = contacts.find(
      (c) => c.isHidden && c.hiddenPasscode && c.hiddenPasscode === q
    );
    if (hiddenMatch) {
      setSearchQuery("");
      setSelectedContactId(hiddenMatch.id);
      setMobileShowChat(true);
    }
  }, [searchQuery, contacts, stealthConfig.secretCode, onSetDeveloperMode]);

  // Ephemeral Room Expiry cleanup
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      onSetContacts((prev) =>
        prev.filter(
          (c) =>
            !c.isEphemeralRoom ||
            !c.ephemeralExpiresAt ||
            c.ephemeralExpiresAt > now
        )
      );
    }, 5000);
    return () => clearInterval(id);
  }, [onSetContacts]);

  const now = Date.now();
  const activeStoriesByContact = useMemo(() => {
    const map = new Map<string, StoryItem>();
    for (const s of stories) {
      if (!s.archived && s.expiresAt > now) {
        if (!map.has(s.contactId)) map.set(s.contactId, s);
      }
    }
    return map;
  }, [stories, now]);

  // Only non-hidden contacts appear in the visible chat list, with Self-Chat pinned permanently first
  const visibleContacts = useMemo(() => {
    return contacts
      .filter((c) => !c.isHidden)
      .sort((a, b) => {
        if (a.isSelfChat && !b.isSelfChat) return -1;
        if (!a.isSelfChat && b.isSelfChat) return 1;
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return 0;
      });
  }, [contacts]);

  const activeContact =
    contacts.find((c) => c.id === selectedContactId) ??
    visibleContacts[0] ??
    null;

  const secondaryContact =
    visibleContacts.find((c) => c.id === secondaryContactId) ??
    visibleContacts.find((c) => c.id !== activeContact?.id) ??
    null;

  const inspectedContact =
    contacts.find((c) => c.id === inspectContactId) ?? null;

  // Smart Fuzzy Search: completely excludes hidden contacts and their messages!
  const fuzzySearchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return null;

    const hiddenIds = new Set(contacts.filter((c) => c.isHidden).map((c) => c.id));

    const matchedContacts = visibleContacts
      .map((c) => ({
        contact: c,
        score: Math.max(
          fuzzyMatchScore(q, c.name),
          fuzzyMatchScore(q, c.nickname),
          fuzzyMatchScore(q, c.username)
        ),
      }))
      .filter((x) => x.score >= 0.45)
      .sort((a, b) => b.score - a.score);

    const matchedMessages = messages
      .filter(
        (m) =>
          !hiddenIds.has(m.contactId) &&
          (appearance.showDeletedMessages ||
            (m.deletedScope !== "me" && m.deletedScope !== "everyone"))
      )
      .map((m) => ({
        message: m,
        score: Math.max(
          fuzzyMatchScore(q, m.text),
          fuzzyMatchScore(q, m.attachment?.name ?? "")
        ),
      }))
      .filter((x) => x.score >= 0.45)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    return { matchedContacts, matchedMessages };
  }, [searchQuery, contacts, visibleContacts, messages, appearance.showDeletedMessages]);

  const handleSendMessageForContact = async (
    targetContactId: string,
    payload: {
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
    }
  ) => {
    const mediaHint =
      payload.attachment?.name ||
      payload.location?.label ||
      payload.gifTitle ||
      payload.gifData?.title ||
      payload.stickerUrl ||
      "";
    const ts = Date.now();
    const msgId = `m-${ts}-${Math.random().toString(36).slice(2, 6)}`;
    const integrityNonce = `${msgId}-${ts}`;

    const cryptoMeta = await encryptMessagePayload(
      payload.text || mediaHint || "media",
      {
        contactId: targetContactId,
        kind: payload.kind,
        text: payload.text,
        mediaHint,
        nonce: integrityNonce,
      }
    );

    const dispatch = async () => {
      let outboundText = payload.text;
      let outboundHash = cryptoMeta.hash;

      if (appearance.memoryIsolation) {
        try {
          const sandboxRes = await cleanRoomFetch<{
            dispatched: boolean;
            sanitizedText?: string;
          }>(
            "/api/zill/message-dispatch",
            {
              messageId: msgId,
              contactId: targetContactId,
              kind: payload.kind,
              text: payload.text,
              e2eeHash: cryptoMeta.hash,
            },
            true
          );
          if (!sandboxRes.ok) {
            return;
          }
          if (typeof sandboxRes.data?.sanitizedText === "string") {
            outboundText = sandboxRes.data.sanitizedText;
          }
        } catch {
          return;
        }
      }

      const finalExpectedHash =
        outboundText !== payload.text
          ? await computeOutgoingIntegrityHash({
              contactId: targetContactId,
              kind: payload.kind,
              text: outboundText,
              mediaHint,
              nonce: integrityNonce,
            })
          : outboundHash;

      const check = await onValidateOutgoingHash({
        messageId: msgId,
        contactId: targetContactId,
        kind: payload.kind,
        text: outboundText,
        mediaHint,
        nonce: integrityNonce,
        expectedHash: finalExpectedHash,
      });

      if (!check.valid) {
        return; // Tampered outgoing payload blocked automatically by Manon Defender
      }

      const dispatchTs = Date.now();
      const newMsg: ChatMessage = {
        id: msgId,
        contactId: targetContactId,
        sender: "me",
        kind: payload.kind,
        text: outboundText,
        timestamp: dispatchTs,
        replyToId: payload.replyToId,
        attachment: payload.attachment,
        location: payload.location,
        giftType: payload.giftType,
        gifData: payload.gifData,
        gifUrl: payload.gifUrl,
        gifTitle: payload.gifTitle,
        stickerUrl: payload.stickerUrl,
        tags: payload.tags,
        selfDestructSeconds: payload.selfDestructSeconds,
        selfDestructAt: payload.selfDestructSeconds
          ? dispatchTs + payload.selfDestructSeconds * 1000
          : undefined,
        e2eeCiphertext: cryptoMeta.ciphertext,
        e2eeIv: cryptoMeta.iv,
        e2eeHash: finalExpectedHash,
      };
      onSetMessages((prev) => [...prev, newMsg]);
    };

    if (payload.scheduleDelayMs && payload.scheduleDelayMs > 0) {
      // Cap JS setTimeout to max 24.8 days to avoid 32-bit overflow while supporting scheduling
      const safeDelay = Math.min(payload.scheduleDelayMs, 2147483000);
      setTimeout(() => {
        void dispatch();
      }, safeDelay);
    } else {
      await dispatch();
    }
  };

  const handleEditMessage = async (
    messageId: string,
    newText: string,
    editedByAdmin?: boolean
  ) => {
    const existing = messages.find((m) => m.id === messageId);
    if (!existing) return;
    const nonce = `${messageId}-edit-${Date.now()}`;
    const expectedHash = await computeOutgoingIntegrityHash({
      contactId: existing.contactId,
      kind: existing.kind,
      text: newText,
      mediaHint: existing.attachment?.name || existing.gifTitle || "",
      nonce,
    });
    const check = await onValidateOutgoingHash({
      messageId: `${messageId}-edit`,
      contactId: existing.contactId,
      kind: existing.kind,
      text: newText,
      mediaHint: existing.attachment?.name || existing.gifTitle || "",
      nonce,
      expectedHash,
    });
    if (!check.valid) return;

    onSetMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
              ...m,
              text: newText,
              editedAt: Date.now(),
              editedByAdmin: editedByAdmin ?? m.editedByAdmin,
              e2eeHash: expectedHash,
            }
          : m
      )
    );
  };

  const handleDeleteMessage = (
    messageId: string,
    scope: "me" | "recipient" | "everyone"
  ) => {
    onSetMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, deletedScope: scope } : m
      )
    );
  };

  const handleClearChat = (
    targetContactId: string,
    scope: "me" | "everyone"
  ) => {
    onSetMessages((prev) =>
      prev.map((m) =>
        m.contactId === targetContactId ? { ...m, deletedScope: scope } : m
      )
    );
  };

  const handleToggleStar = (messageId: string) => {
    onSetMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, starred: !m.starred } : m))
    );
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    onSetMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const current = m.reactions ?? [];
        const existing = current.find((r) => r.emoji === emoji);
        if (existing) {
          if (existing.byMe) {
            const next =
              existing.count <= 1
                ? current.filter((r) => r.emoji !== emoji)
                : current.map((r) =>
                    r.emoji === emoji
                      ? { ...r, byMe: false, count: r.count - 1 }
                      : r
                  );
            return { ...m, reactions: next };
          }
          return {
            ...m,
            reactions: current.map((r) =>
              r.emoji === emoji ? { ...r, byMe: true, count: r.count + 1 } : r
            ),
          };
        }
        return {
          ...m,
          reactions: [...current, { emoji, count: 1, byMe: true }],
        };
      })
    );
  };

  const handleForwardMessage = async (messageId: string, targetContactId: string) => {
    const original = messages.find((m) => m.id === messageId);
    if (!original) return;
    const senderName =
      contacts.find((c) => c.id === original.contactId)?.name ?? userProfile.name;
    const cryptoMeta = await encryptMessagePayload(original.text || "forwarded");
    onSetMessages((prev) => [
      ...prev,
      {
        ...original,
        id: `m-fwd-${Date.now()}`,
        contactId: targetContactId,
        sender: "me",
        timestamp: Date.now(),
        forwardedFrom: senderName,
        e2eeCiphertext: cryptoMeta.ciphertext,
        e2eeIv: cryptoMeta.iv,
        e2eeHash: cryptoMeta.hash,
      },
    ]);
  };

  const handleMediaEditorConfirm = (result: EditedMediaResult) => {
    if (!editorPayload) return;
    if (editorPayload.target === "story") {
      const ts = Date.now();
      onSetStories((prev) => [
        {
          id: `st-${ts}`,
          contactId: "me",
          authorName: userProfile.name,
          authorUsername: userProfile.username,
          authorAvatar: userProfile.avatar,
          kind: "image",
          mediaUrl: result.url,
          caption: result.caption || "قصة جديدة",
          textColor: "#FFFFFF",
          overlayPosition: "bottom",
          createdAt: ts,
          expiresAt: ts + 24 * 60 * 60 * 1000,
          archived: false,
          viewsCount: 0,
        },
        ...prev,
      ]);
      setEditorPayload(null);
      return;
    }

    if (activeContact) {
      handleSendMessageForContact(activeContact.id, {
        kind: result.kind,
        text: result.caption,
        attachment: {
          name: result.name,
          sizeBytes: result.sizeBytes,
          mimeType: result.mimeType,
          url: result.url,
          qualityLabel: result.qualityLabel,
          isEditedCopy: result.isEditedCopy,
          trimStartSec: result.trimStartSec,
          trimEndSec: result.trimEndSec,
        },
      });
    }
    setEditorPayload(null);
  };

  const handleApproveRequest = (reqId: string) => {
    const req = contactRequests.find((r) => r.id === reqId);
    if (!req) return;
    const newContact: Contact = {
      id: `c-${Date.now()}`,
      name: req.name,
      nickname: req.name,
      username: req.username,
      avatar: req.avatar,
      bio: "جهة اتصال موثقة بموافقة الطرفين",
      status: "online",
      lastSeen: Date.now(),
      verifiedFingerprint: "6A10 F82D 3C94 71E0 2B55 8D12",
      inviteCode: `ZILL-${Math.floor(1000 + Math.random() * 9000)}`,
      presenceVisibility: "allow",
      isUserCreated: true,
    };
    onSetContacts((prev) => [newContact, ...prev]);
    onSetRequests((prev) => prev.filter((r) => r.id !== reqId));
  };

  const handleAddByTokenOrUsername = (
    method: "qr" | "barcode" | "invite_link" | "username",
    value: string
  ): string => {
    const normalized =
      value.startsWith("@") || method !== "username" ? value : `@${value}`;
    const newContact: Contact = {
      id: `c-${Date.now()}`,
      name: method === "username" ? normalized.replace("@", "") : "جهة اتصال مشفرة",
      nickname: normalized.replace("@", ""),
      username:
        method === "username" ? normalized : `@node.${Date.now().toString().slice(-4)}`,
      avatar: APP_GALLERY_IMAGES[2].url,
      bio: "اتصال مباشر بموافقة متبادلة",
      status: "online",
      lastSeen: Date.now(),
      verifiedFingerprint: "9F12 34A8 7C01 8B29 E410 5D33",
      inviteCode: value,
      presenceVisibility: "allow",
      isUserCreated: true,
    };
    onSetContacts((prev) => [newContact, ...prev]);
    setSelectedContactId(newContact.id);
    return `تمت إضافة (${normalized}) إلى قائمة المحادثات المشفرة.`;
  };

  const handleCreateEphemeralRoom = (title: string, minutes: number) => {
    const id = `room-${Date.now()}`;
    const room: Contact = {
      id,
      name: title,
      nickname: title,
      username: `@room.${id.slice(-4)}`,
      avatar: "/src/assets/images/media_story_architecture_1795383944924.jpg",
      bio: "غرفة دردشة مؤقتة تُدمر بياناتها تلقائياً عند انتهاء المدة",
      status: "online",
      lastSeen: Date.now(),
      verifiedFingerprint: "EPHEMERAL-SESSION-KEY",
      inviteCode: `ROOM-${id.slice(-4)}`,
      presenceVisibility: "allow",
      isEphemeralRoom: true,
      isUserCreated: true,
      ephemeralExpiresAt: Date.now() + minutes * 60 * 1000,
    };
    onSetContacts((prev) => [room, ...prev]);
    setSelectedContactId(id);
    setMobileShowChat(true);
  };

  const handleDeleteChat = (targetContactId: string) => {
    const target = contacts.find((c) => c.id === targetContactId);
    if (!target || target.isSelfChat) return; // Self-Chat is permanently protected

    const remaining = contacts.filter((c) => c.id !== targetContactId);
    onSetContacts(remaining);
    onSetMessages((prev) => prev.filter((m) => m.contactId !== targetContactId));

    if (selectedContactId === targetContactId) {
      const next =
        remaining.find((c) => c.isSelfChat)?.id ??
        remaining.find((c) => !c.isHidden)?.id ??
        null;
      setSelectedContactId(next);
      setMobileShowChat(false);
    }
    if (secondaryContactId === targetContactId) {
      setSecondaryContactId(null);
    }
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newGroupName.trim();
    if (!title) return;
    const gid = `g-${Date.now()}`;
    const isChannel = newGroupType === "channel";
    const chosenMembers = contacts.filter((c) => newGroupMemberIds.includes(c.id));
    const groupMembers = [
      {
        id: "me",
        name: userProfile.name,
        username: userProfile.username,
        avatar: userProfile.avatar,
        role: "admin" as const,
      },
      ...chosenMembers.map((m) => ({
        id: m.id,
        name: m.name,
        username: m.username,
        avatar: m.avatar,
        role: "member" as const,
      })),
    ];
    const rawHandle = newGroupUsername.trim().replace(/\s+/g, ".");
    const normalizedGroupUsername = rawHandle
      ? rawHandle.startsWith("@")
        ? rawHandle
        : `@${rawHandle}`
      : isChannel
      ? `@chn.${gid.slice(-4)}`
      : `@grp.${gid.slice(-4)}`;

    const newGroup: Contact = {
      id: gid,
      name: title,
      nickname: title,
      username: normalizedGroupUsername,
      avatar: newGroupAvatar,
      bio: newGroupDesc.trim() || (isChannel ? "قناة بث خاصة" : "مجموعة خاصة"),
      status: "online",
      lastSeen: Date.now(),
      verifiedFingerprint: "GROUP-CHANNEL",
      inviteCode: `${isChannel ? "CHN" : "GRP"}-${gid.slice(-4)}`,
      presenceVisibility: "allow",
      isGroup: true,
      groupType: newGroupType,
      groupAdminOnlyMessages: isChannel,
      isUserCreated: true,
      groupDescription:
        newGroupDesc.trim() || (isChannel ? "قناة نشر وإعلانات" : "مجموعة تواصل خاصة"),
      groupMembers,
    };
    onSetContacts((prev) => [newGroup, ...prev]);
    onSetMessages((prev) => [
      ...prev,
      {
        id: `m-ginit-${Date.now()}`,
        contactId: gid,
        sender: "me",
        kind: "text",
        text: `تم إنشاء ${isChannel ? "قناة" : "مجموعة"} "${title}" (${normalizedGroupUsername}) · ${groupMembers.length} أعضاء.`,
        timestamp: Date.now(),
      },
    ]);
    setNewGroupName("");
    setNewGroupUsername("");
    setNewGroupDesc("");
    setNewGroupMemberIds([]);
    setNewGroupType("group");
    setShowCreateGroupModal(false);
    setSelectedContactId(gid);
    setMobileShowChat(true);
  };

  const handleApproveGroupInvite = (inviteId: string) => {
    const inv = groupInvites.find((g) => g.id === inviteId);
    if (!inv) return;
    const gid = `g-inv-${Date.now()}`;
    const joinedGroup: Contact = {
      id: gid,
      name: inv.groupName,
      nickname: inv.groupName,
      username: `@grp.${gid.slice(-4)}`,
      avatar: inv.groupAvatar,
      bio: inv.groupDescription,
      status: "online",
      lastSeen: Date.now(),
      verifiedFingerprint: "GROUP-CHANNEL",
      inviteCode: `GRP-${gid.slice(-4)}`,
      presenceVisibility: "allow",
      isGroup: true,
      isUserCreated: true,
      groupDescription: inv.groupDescription,
      groupMembers: [
        {
          id: "me",
          name: userProfile.name,
          username: userProfile.username,
          avatar: userProfile.avatar,
          role: "member",
        },
        {
          id: `inviter-${inv.id}`,
          name: inv.invitedByName,
          username: inv.invitedByUsername,
          avatar: inv.groupAvatar,
          role: "admin",
        },
      ],
    };
    onSetContacts((prev) => [joinedGroup, ...prev]);
    onSetGroupInvites((prev) => prev.filter((g) => g.id !== inviteId));
    setSelectedContactId(gid);
    setMobileShowChat(true);
  };

  const FONT_CLASS_MAP: Record<AppearanceConfig["font"], string> = {
    "ibm-plex": "",
    readex: "font-display",
    cairo: "font-cairo",
    tajawal: "font-tajawal",
    almarai: "font-almarai",
    amiri: "font-amiri",
    kufi: "font-kufi",
    changa: "font-changa",
    messiri: "font-messiri",
    mada: "font-mada",
    naskh: "font-naskh",
    rubik: "font-rubik",
    vazirmatn: "font-vazirmatn",
    jakarta: "font-jakarta",
    outfit: "font-outfit",
    dmsans: "font-dmsans",
    manrope: "font-manrope",
    playfair: "font-playfair",
    cormorant: "font-cormorant",
    sora: "font-sora",
    firacode: "font-firacode",
  };
  const fontClass = FONT_CLASS_MAP[appearance.font] ?? "";

  const themeBgClass =
    appearance.theme === "midnight"
      ? "bg-[#060B16] text-slate-100"
      : appearance.theme === "charcoal"
      ? "bg-[#14161A] text-slate-100"
      : appearance.theme === "emerald-night"
      ? "bg-[#051410] text-emerald-50"
      : appearance.theme === "violet-dusk"
      ? "bg-[#100A1C] text-violet-50"
      : appearance.theme === "amber-obsidian"
      ? "bg-[#140F09] text-amber-50"
      : appearance.theme === "rosewood"
      ? "bg-[#170B11] text-rose-50"
      : appearance.theme === "arctic-mist"
      ? "bg-[#F0F7FC] text-slate-900"
      : appearance.theme === "sepia-paper"
      ? "bg-[#F7F1E3] text-stone-900"
      : "bg-slate-50 dark:bg-[#090C12] text-slate-900 dark:text-slate-100";

  const getLastMessageFor = (cid: string) => {
    const list = messages.filter(
      (m) =>
        m.contactId === cid &&
        (appearance.showDeletedMessages ||
          (m.deletedScope !== "me" && m.deletedScope !== "everyone"))
    );
    return list[list.length - 1];
  };

  const myActiveStory = activeStoriesByContact.get("me");
  const myActiveNote = tempNotes.find(
    (n) => n.userId === "me" && n.expiresAt > now
  ) ?? null;
  const unreadMentionsCount = mentionNotifications.filter((m) => !m.read).length;

  const cancelLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const startLongPress = (contactId: string) => {
    cancelLongPress();
    longPressTriggeredRef.current = false;
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setLongPressPeekContactId(contactId);
    }, 420);
  };

  const longPressPeekContact =
    contacts.find((c) => c.id === longPressPeekContactId) ?? null;
  const viewingNoteAuthor = viewingFriendNote
    ? contacts.find((c) => c.id === viewingFriendNote.userId) ?? null
    : null;

  const fabAccentClass =
    appearance.accent === "emerald"
      ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/35"
      : appearance.accent === "amber"
      ? "bg-amber-600 hover:bg-amber-500 shadow-amber-600/35"
      : appearance.accent === "crimson"
      ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/35"
      : appearance.accent === "indigo"
      ? "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/35"
      : appearance.accent === "teal"
      ? "bg-teal-600 hover:bg-teal-500 shadow-teal-600/35"
      : appearance.accent === "violet"
      ? "bg-violet-600 hover:bg-violet-500 shadow-violet-600/35"
      : appearance.accent === "rose"
      ? "bg-pink-600 hover:bg-pink-500 shadow-pink-600/35"
      : appearance.accent === "cyan"
      ? "bg-cyan-600 hover:bg-cyan-500 shadow-cyan-600/35"
      : appearance.accent === "slate"
      ? "bg-slate-700 hover:bg-slate-600 shadow-slate-700/35"
      : "bg-sky-600 hover:bg-sky-500 shadow-sky-600/35";

  const sidebarSurfaceClass =
    appearance.theme === "midnight"
      ? "bg-[#080F1E]"
      : appearance.theme === "charcoal"
      ? "bg-[#17191E]"
      : appearance.theme === "emerald-night"
      ? "bg-[#071A15]"
      : appearance.theme === "violet-dusk"
      ? "bg-[#130D22]"
      : appearance.theme === "amber-obsidian"
      ? "bg-[#19130B]"
      : appearance.theme === "rosewood"
      ? "bg-[#1C0E15]"
      : appearance.theme === "arctic-mist"
      ? "bg-[#E6F1FA]"
      : appearance.theme === "sepia-paper"
      ? "bg-[#EFE7D4]"
      : "bg-white dark:bg-[#0D1119]";

  const hasPeerChatOrGroup = contacts.some((c) => !c.isSelfChat);

  return (
    <div className={`h-[100dvh] w-full flex overflow-hidden ${themeBgClass} ${fontClass}`}>
      {/* Clean Main Sidebar (Chats + Search + Temporary Notes Strip + Settings) */}
      <aside
        className={`relative ${
          mobileShowChat ? "hidden md:flex" : "flex"
        } w-full md:w-[340px] lg:w-[360px] flex-col border-l border-slate-200/80 dark:border-slate-800/80 ${sidebarSurfaceClass} shrink-0`}
      >
        {/* Top Profile Header */}
        <div className="px-4 h-16 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 relative">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (myActiveStory) setViewingStory(myActiveStory);
                else setSettingsModalSection("profile");
              }}
              className={`rounded-full shrink-0 ${
                myActiveStory
                  ? "p-[2px] bg-gradient-to-tr from-sky-500 via-cyan-400 to-emerald-400"
                  : ""
              }`}
              title={myActiveStory ? "عرض قصتي" : "ملفي الشخصي"}
            >
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-[#0D1119]"
              />
            </button>
            <button
              type="button"
              onClick={() => setSettingsModalSection("profile")}
              className="min-w-0 text-right hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm font-semibold truncate">
                  {userProfile.name}
                </span>
                <span className="text-[10px] font-semibold text-sky-500">· نذير</span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                {userProfile.username}
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowMentionsPopover((v) => !v);
                onMarkMentionsRead();
              }}
              title="إشعارات المنشن"
              className="relative min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Bell className="w-4 h-4" />
              {unreadMentionsCount > 0 && (
                <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-sky-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSettingsModalSection("privacy")}
              title="الإعدادات والخصوصية والقصة"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLockVault}
              title="العودة للتخفي فوراً"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-rose-500 hover:bg-rose-500/10"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>

          {showMentionsPopover && (
            <div className="absolute top-16 left-3 right-3 z-30 rounded-2xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 shadow-2xl p-3 space-y-2 max-h-64 overflow-y-auto">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>إشعارات المنشن (@)</span>
                <button
                  type="button"
                  onClick={() => setShowMentionsPopover(false)}
                  className="text-slate-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {mentionNotifications.length === 0 ? (
                <div className="text-[11px] text-slate-400 py-3 text-center">
                  لا توجد إشعارات منشن جديدة
                </div>
              ) : (
                mentionNotifications.map((mn) => (
                  <div
                    key={mn.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 text-xs space-y-0.5"
                  >
                    <div className="font-medium text-sky-500">
                      تم ذكر مستخدم في {mn.sourceType === "note" ? "ملاحظة" : "قصة"}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {mn.preview}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Search & Create Group */}
        <div className="p-3 border-b border-slate-100 dark:border-slate-800/80 space-y-2.5">
          {isDeveloperMode && defenderState.obfuscationActive && (
            <button
              type="button"
              onClick={() => setShowManonConsole(true)}
              className="w-full px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[11px] flex items-center justify-between gap-2 text-right"
            >
              <span className="truncate font-medium">
                التمويه الاستباقي مفعّل · مفتاح {defenderState.obfuscationKeyId}
              </span>
              <span className="font-mono-tabular shrink-0 underline">مراقب منون</span>
            </button>
          )}
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث..."
                className="w-full pr-9 pl-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-transparent focus:border-sky-500/50 text-xs focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAddRealChatModal(true)}
              title="إضافة محادثة حقيقية"
              className="min-h-[38px] px-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCreateGroupModal(true)}
              title="إنشاء مجموعة جديدة"
              className="min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 hover:text-sky-500 text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
            >
              <Users className="w-3.5 h-3.5" />
              <span>مجموعة</span>
            </button>
          </div>
        </div>

        {/* Instagram-Style Temporary Text Notes Strip (Directly above DM chats) */}
        {!fuzzySearchResults && (
          <TempNotesStrip
            notes={tempNotes}
            contacts={contacts}
            userProfile={userProfile}
            onOpenMyNoteComposer={() => setShowNoteComposer(true)}
            onOpenFriendNote={(note) => setViewingFriendNote(note)}
          />
        )}

        {/* Chat List with Circular Story Rings + Long-Press Stealth Peek */}
        <div className="flex-1 overflow-y-auto">
          {fuzzySearchResults ? (
            <div className="p-3 space-y-3">
              <div className="text-[11px] text-slate-400">
                نتائج البحث
              </div>
              {fuzzySearchResults.matchedContacts.length === 0 &&
              fuzzySearchResults.matchedMessages.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-8">
                  لا توجد نتائج مطابقة لبحثك
                </div>
              ) : (
                <>
                  {fuzzySearchResults.matchedContacts.map(({ contact, score }) => (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => {
                        setSelectedContactId(contact.id);
                        setMobileShowChat(true);
                        setSearchQuery("");
                      }}
                      className="w-full p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2 text-right"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={contact.avatar}
                          alt={contact.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">
                            {contact.nickname || contact.name}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono-tabular">
                            {contact.username}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono-tabular text-sky-500">
                        {Math.round(score * 100)}%
                      </span>
                    </button>
                  ))}

                  {fuzzySearchResults.matchedMessages.map(({ message, score }) => {
                    const c = contacts.find((x) => x.id === message.contactId);
                    return (
                      <button
                        key={message.id}
                        type="button"
                        onClick={() => {
                          setSelectedContactId(message.contactId);
                          setMobileShowChat(true);
                          setSearchQuery("");
                        }}
                        className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:border-sky-500/40 border border-transparent text-right space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>{c?.nickname || c?.name || "محادثة"}</span>
                          <span className="font-mono-tabular text-sky-500">
                            {Math.round(score * 100)}%
                          </span>
                        </div>
                        <div className="text-xs truncate">
                          {message.attachment?.name || message.text}
                        </div>
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {visibleContacts.map((c) => {
                const last = getLastMessageFor(c.id);
                const isSelected = activeContact?.id === c.id;
                const contactStory = activeStoriesByContact.get(c.id);

                return (
                  <div
                    key={c.id}
                    onPointerDown={() => startLongPress(c.id)}
                    onPointerUp={cancelLongPress}
                    onPointerLeave={cancelLongPress}
                    onPointerCancel={cancelLongPress}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      cancelLongPress();
                      setLongPressPeekContactId(c.id);
                    }}
                    className={`group w-full p-3.5 flex items-center gap-3 transition-colors select-none ${
                      isSelected
                        ? "bg-sky-500/10"
                        : "hover:bg-slate-50 dark:hover:bg-slate-900/50"
                    }`}
                  >
                    {/* Avatar with Circular Story Ring when contact has an active story */}
                    <button
                      type="button"
                      onClick={() => {
                        if (longPressTriggeredRef.current) {
                          longPressTriggeredRef.current = false;
                          return;
                        }
                        if (contactStory) setViewingStory(contactStory);
                        else {
                          setSelectedContactId(c.id);
                          setMobileShowChat(true);
                        }
                      }}
                      title={contactStory ? "عرض قصة الصديق" : c.name}
                      className={`relative rounded-full shrink-0 ${
                        contactStory
                          ? "p-[2.5px] bg-gradient-to-tr from-sky-500 via-cyan-400 to-emerald-400"
                          : c.isSelfChat
                          ? "p-[2px] bg-sky-500/30"
                          : ""
                      }`}
                    >
                      <img
                        src={c.isSelfChat ? userProfile.avatar : c.avatar}
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border-2 border-white dark:border-[#0D1119]"
                      />
                      {c.isSelfChat && (
                        <span className="absolute -bottom-0.5 -left-0.5 w-4 h-4 rounded-full bg-sky-600 text-white flex items-center justify-center border border-white dark:border-[#0D1119]">
                          <Bookmark className="w-2.5 h-2.5" />
                        </span>
                      )}
                      {c.isGroup && !c.isSelfChat && (
                        <span className="absolute -bottom-0.5 -left-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center border border-white dark:border-[#0D1119]">
                          <Users className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (longPressTriggeredRef.current) {
                          longPressTriggeredRef.current = false;
                          return;
                        }
                        setSelectedContactId(c.id);
                        setMobileShowChat(true);
                      }}
                      className="flex-1 min-w-0 text-right"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm font-medium truncate">
                            {c.isSelfChat
                              ? "النفس / الرسائل المحفوظة"
                              : c.isGroup
                              ? c.name
                              : c.nickname || c.name}
                          </span>
                          {c.isPinned && !c.isSelfChat && (
                            <Pin className="w-3 h-3 text-sky-500 shrink-0" />
                          )}
                          {c.isMuted && (
                            <BellOff className="w-3 h-3 text-slate-400 shrink-0" />
                          )}
                        </div>
                        {last && (
                          <span className="text-[10px] text-slate-400 font-mono-tabular shrink-0">
                            {new Date(last.timestamp).toLocaleTimeString("ar-SA", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate mt-0.5">
                        {c.isSelfChat
                          ? last
                            ? `محفوظاتك: ${last.text || last.attachment?.name || "ملاحظة"}`
                            : "مساحة خاصة للملاحظات والروابط والملفات"
                          : last
                          ? (c.isGroup && last.senderName ? `${last.senderName}: ` : "") +
                            (last.text ||
                              last.gifData?.title ||
                              last.attachment?.name ||
                              "مرفق")
                          : c.bio}
                      </div>
                    </button>

                    {!c.isSelfChat && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteChatTarget(c);
                        }}
                        title="حذف المحادثة"
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-opacity shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}

              {!hasPeerChatOrGroup && (
                <div className="p-3.5 m-3 rounded-2xl bg-slate-50/90 dark:bg-[#111723]/90 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddRealChatModal(true)}
                    className={`flex-1 py-2.5 px-3 rounded-xl ${fabAccentClass} text-white text-xs font-medium flex items-center justify-center gap-1.5 shadow-sm transition-colors`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>إضافة أصدقاء</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewGroupType("channel");
                      setShowCreateGroupModal(true);
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300/70 dark:hover:bg-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Radio className="w-3.5 h-3.5 text-sky-500" />
                    <span>إنشاء قنوات</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Floating Bottom-Left Theme-Adaptive Pencil Button & Quick Actions Menu */}
        <div className="absolute bottom-5 left-5 z-30 flex flex-col items-start gap-2.5">
          {showPencilMenu && (
            <>
              <div
                onClick={() => setShowPencilMenu(false)}
                className="fixed inset-0 z-20"
              />
              <div
                className={`relative z-30 w-52 rounded-2xl ${sidebarSurfaceClass} border border-slate-200 dark:border-slate-700/80 shadow-2xl p-1.5 space-y-1 text-xs`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowPencilMenu(false);
                    setShowAddRealChatModal(true);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-right font-medium"
                >
                  <UserPlus className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>إضافة أصدقاء</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPencilMenu(false);
                    setNewGroupType("group");
                    setShowCreateGroupModal(true);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-right font-medium"
                >
                  <Users className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>إنشاء جروب / قناة</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPencilMenu(false);
                    setShowStartChatModal(true);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-right font-medium"
                >
                  <MessageSquarePlus className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>إنشاء محادثة</span>
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowPencilMenu((v) => !v)}
            aria-label="إجراءات المحادثة السريعة"
            title="إضافة أصدقاء أو إنشاء جروب أو محادثة"
            className={`relative z-30 w-13 h-13 rounded-2xl ${fabAccentClass} text-white shadow-xl flex items-center justify-center transition-transform active:scale-95 ring-2 ring-white/20`}
          >
            <Pencil className={`w-5 h-5 transition-transform ${showPencilMenu ? "rotate-12" : ""}`} />
          </button>
        </div>
      </aside>

      {/* Main Content Stage */}
      <main
        className={`${
          !mobileShowChat ? "hidden md:flex" : "flex"
        } flex-1 min-w-0 h-full overflow-hidden`}
      >
        {activeContact ? (
          <div className="flex-1 flex h-full overflow-hidden">
            <div className="flex-1 min-w-0 h-full">
              <ChatViewport
                contact={activeContact}
                allContacts={contacts}
                messages={messages}
                appearance={appearance}
                hasActiveStory={activeStoriesByContact.has(activeContact.id)}
                isSplitView={isSplitView}
                onToggleSplitView={() => setIsSplitView((v) => !v)}
                onBackMobile={() => setMobileShowChat(false)}
                onOpenContactProfile={() => setInspectContactId(activeContact.id)}
                onOpenContactStory={() => {
                  const st = activeStoriesByContact.get(activeContact.id);
                  if (st) setViewingStory(st);
                }}
                onSendMessage={(payload) =>
                  handleSendMessageForContact(activeContact.id, payload)
                }
                onEditMessage={handleEditMessage}
                onDeleteMessage={handleDeleteMessage}
                onUpdateContact={(updated) =>
                  onSetContacts((prev) =>
                    prev.map((c) => (c.id === updated.id ? updated : c))
                  )
                }
                onClearChat={(scope) => handleClearChat(activeContact.id, scope)}
                onToggleStarMessage={handleToggleStar}
                onToggleReaction={handleToggleReaction}
                onForwardMessage={handleForwardMessage}
                onOpenMediaEditor={(url, name, kind) =>
                  setEditorPayload({ url, name, kind, target: "chat" })
                }
                onOpenCamera={() => setShowCameraModal(true)}
                onStartCall={(type) =>
                  setActiveCall({
                    contact: activeContact,
                    type,
                    sasCode: "8F · 2A · C9 · 14",
                  })
                }
                onToggleBanContact={
                  activeContact.isSelfChat
                    ? undefined
                    : () =>
                        onSetContacts((prev) =>
                          prev.map((c) =>
                            c.id === activeContact.id
                              ? { ...c, isBanned: !c.isBanned }
                              : c
                          )
                        )
                }
                onDeleteChat={
                  activeContact.isSelfChat
                    ? undefined
                    : () => setDeleteChatTarget(activeContact)
                }
                favoriteThemeIds={appearance.favoriteThemeIds}
                onToggleFavoriteTheme={handleToggleFavoriteTheme}
              />
            </div>

            {isSplitView && secondaryContact && (
              <div className="hidden lg:block w-1/2 border-r border-slate-200 dark:border-slate-800 h-full">
                <ChatViewport
                  contact={secondaryContact}
                  allContacts={contacts}
                  messages={messages}
                  appearance={appearance}
                  hasActiveStory={activeStoriesByContact.has(secondaryContact.id)}
                  onOpenContactProfile={() =>
                    setInspectContactId(secondaryContact.id)
                  }
                  onOpenContactStory={() => {
                    const st = activeStoriesByContact.get(secondaryContact.id);
                    if (st) setViewingStory(st);
                  }}
                  onSendMessage={(payload) =>
                    handleSendMessageForContact(secondaryContact.id, payload)
                  }
                  onEditMessage={handleEditMessage}
                  onDeleteMessage={handleDeleteMessage}
                  onUpdateContact={(updated) =>
                    onSetContacts((prev) =>
                      prev.map((c) => (c.id === updated.id ? updated : c))
                    )
                  }
                  onClearChat={(scope) => handleClearChat(secondaryContact.id, scope)}
                  onToggleStarMessage={handleToggleStar}
                  onToggleReaction={handleToggleReaction}
                  onForwardMessage={handleForwardMessage}
                  onOpenMediaEditor={(url, name, kind) =>
                    setEditorPayload({ url, name, kind, target: "chat" })
                  }
                  onOpenCamera={() => setShowCameraModal(true)}
                  onStartCall={(type) =>
                    setActiveCall({
                      contact: secondaryContact,
                      type,
                      sasCode: "3D · 71 · B0 · E2",
                    })
                  }
                  onToggleBanContact={
                    secondaryContact.isSelfChat
                      ? undefined
                      : () =>
                          onSetContacts((prev) =>
                            prev.map((c) =>
                              c.id === secondaryContact.id
                                ? { ...c, isBanned: !c.isBanned }
                                : c
                            )
                          )
                  }
                  onDeleteChat={
                    secondaryContact.isSelfChat
                      ? undefined
                      : () => setDeleteChatTarget(secondaryContact)
                  }
                  favoriteThemeIds={appearance.favoriteThemeIds}
                  onToggleFavoriteTheme={handleToggleFavoriteTheme}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
            <Shield className="w-10 h-10 mb-3 text-sky-500" />
            <p className="text-sm">اختر محادثة للبدء</p>
          </div>
        )}
      </main>

      {/* Full-Screen Story Viewer triggered from circular avatar rings */}
      {viewingStory && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <div className="w-full max-w-md h-[84dvh] rounded-3xl overflow-hidden bg-slate-900 border border-white/10 relative flex flex-col justify-between">
            <div
              className={`absolute inset-0 bg-gradient-to-br ${
                viewingStory.bgGradient ??
                "from-slate-900 via-sky-950 to-slate-900"
              }`}
            />
            {viewingStory.kind === "image" && viewingStory.mediaUrl ? (
              <div className="absolute inset-0 p-2.5">
                <img
                  src={viewingStory.mediaUrl}
                  alt={viewingStory.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-2xl shadow-xl"
                />
              </div>
            ) : viewingStory.kind === "video" && viewingStory.mediaUrl ? (
              <div className="absolute inset-0 p-2.5">
                <video
                  src={viewingStory.mediaUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain rounded-2xl bg-black/80"
                />
              </div>
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/75 pointer-events-none" />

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
                  <div className="text-[11px] text-slate-300 font-mono-tabular flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      تنتهي خلال{" "}
                      {Math.max(
                        1,
                        Math.ceil((viewingStory.expiresAt - now) / (1000 * 60 * 60))
                      )}{" "}
                      ساعة
                    </span>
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

            {viewingStory.caption && (
              <div
                className={`relative z-10 flex-1 px-6 flex flex-col items-center pointer-events-auto ${
                  viewingStory.overlayPosition === "top"
                    ? "justify-start pt-4"
                    : viewingStory.overlayPosition === "bottom"
                    ? "justify-end pb-4"
                    : "justify-center"
                }`}
              >
                <div
                  style={{ color: viewingStory.textColor || "#FFFFFF" }}
                  className={`px-4 py-3 rounded-2xl text-center leading-relaxed max-w-full ${
                    viewingStory.kind === "text"
                      ? "text-lg font-medium"
                      : "text-sm bg-black/45 backdrop-blur-sm"
                  }`}
                >
                  <MentionRichText
                    text={viewingStory.caption}
                    contacts={contacts}
                    userProfile={userProfile}
                    onClickMention={(targetId) => {
                      setViewingStory(null);
                      if (targetId !== "me") {
                        setInspectContactId(targetId);
                      } else {
                        setSettingsModalSection("profile");
                      }
                    }}
                  />
                </div>
              </div>
            )}

            <div className="relative z-10 p-4 space-y-3">
              {viewingStory.contactId !== "me" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!storyReplyText.trim()) return;
                    handleSendMessageForContact(viewingStory.contactId, {
                      kind: "text",
                      text: `رد على القصة: ${storyReplyText.trim()}`,
                    });
                    setStoryReplyText("");
                    setSelectedContactId(viewingStory.contactId);
                    setViewingStory(null);
                    setMobileShowChat(true);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={storyReplyText}
                    onChange={(e) => setStoryReplyText(e.target.value)}
                    placeholder="رد مشفر على القصة..."
                    className="flex-1 px-4 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white placeholder:text-slate-300 text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 rounded-full bg-sky-600 text-white text-xs font-medium"
                  >
                    إرسال
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {editorPayload && (
        <MediaEditorModal
          fileUrl={editorPayload.url}
          fileName={editorPayload.name}
          mediaKind={editorPayload.kind}
          onClose={() => setEditorPayload(null)}
          onSendEditedMedia={handleMediaEditorConfirm}
        />
      )}

      {showCameraModal && (
        <CameraModal
          onClose={() => setShowCameraModal(false)}
          onCapture={(dataUrl, fileName) => {
            setShowCameraModal(false);
            setEditorPayload({
              url: dataUrl,
              name: fileName,
              kind: "image",
              target: "chat",
            });
          }}
        />
      )}

      {activeCall && (
        <CallOverlay
          contact={activeCall.contact}
          callType={activeCall.type}
          sasCode={activeCall.sasCode}
          onEndCall={(durationSec) => {
            onSetCalls((prev) => [
              {
                id: `call-${Date.now()}`,
                contactId: activeCall.contact.id,
                contactName: activeCall.contact.name,
                contactUsername: activeCall.contact.username,
                contactAvatar: activeCall.contact.avatar,
                type: activeCall.type,
                direction: "outgoing",
                durationSec,
                timestamp: Date.now(),
                sasCode: activeCall.sasCode,
              },
              ...prev,
            ]);
            setActiveCall(null);
          }}
        />
      )}

      {settingsModalSection && (
        <ProfileSettingsModal
          initialSection={settingsModalSection}
          userProfile={userProfile}
          appearance={appearance}
          stealthConfig={stealthConfig}
          contacts={contacts}
          contactRequests={contactRequests}
          groupInvites={groupInvites}
          messages={messages}
          stories={stories}
          calls={calls}
          voiceConfig={voiceConfig}
          onUpdateVoiceConfig={onUpdateVoiceConfig}
          inputChannels={inputChannels}
          onUpdateInputChannels={onUpdateInputChannels}
          immuneState={immuneState}
          isDeveloperMode={isDeveloperMode}
          onSetDeveloperMode={onSetDeveloperMode}
          onRunAutoPatchWorker={onRunAutoPatchWorker}
          onLogDefensiveDecision={onLogDefensiveDecision}
          onOpenFullManonConsole={() => {
            if (isDeveloperMode) setShowManonConsole(true);
          }}
          onUpdateProfile={onUpdateProfile}
          onUpdateAppearance={onUpdateAppearance}
          onUpdateStealth={onUpdateStealth}
          onApproveRequest={handleApproveRequest}
          onDeclineRequest={(id) =>
            onSetRequests((prev) => prev.filter((r) => r.id !== id))
          }
          onApproveGroupInvite={handleApproveGroupInvite}
          onDeclineGroupInvite={(id) =>
            onSetGroupInvites((prev) => prev.filter((g) => g.id !== id))
          }
          onAddByTokenOrUsername={handleAddByTokenOrUsername}
          onCreateEphemeralRoom={handleCreateEphemeralRoom}
          onJumpToChat={(cid) => {
            setSelectedContactId(cid);
            setMobileShowChat(true);
          }}
          onSimulate24hExpiry={() =>
            onSetStories((prev) =>
              prev.map((s) =>
                !s.archived
                  ? { ...s, archived: true, expiresAt: Date.now() - 1000 }
                  : s
              )
            )
          }
          onCreateTextStory={(caption) => {
            const ts = Date.now();
            onSetStories((prev) => [
              {
                id: `st-${ts}`,
                contactId: "me",
                authorName: userProfile.name,
                authorUsername: userProfile.username,
                authorAvatar: userProfile.avatar,
                kind: "text",
                caption,
                bgGradient: "from-slate-900 via-sky-950 to-slate-900",
                createdAt: ts,
                expiresAt: ts + 24 * 60 * 60 * 1000,
                archived: false,
                viewsCount: 0,
              },
              ...prev,
            ]);
          }}
          onCreateImageStoryClick={() => {
            setSettingsModalSection(null);
            setStoryEditorKind("image");
          }}
          onOpenStoryEditor={(k) => {
            setSettingsModalSection(null);
            setStoryEditorKind(k ?? "text");
          }}
          onDeleteStory={(storyId) =>
            onSetStories((prev) => prev.filter((s) => s.id !== storyId))
          }
          onReplyToStory={(cid, cap, rep) => {
            handleSendMessageForContact(cid, {
              kind: "text",
              text: `رد على القصة ("${cap.slice(0, 24)}..."): ${rep}`,
            });
            setSelectedContactId(cid);
            setMobileShowChat(true);
          }}
          onUpdateContact={(updated) =>
            onSetContacts((prev) =>
              prev.map((c) => (c.id === updated.id ? updated : c))
            )
          }
          onLockVaultNow={() => {
            setSettingsModalSection(null);
            onLockVault();
          }}
          onClose={() => setSettingsModalSection(null)}
        />
      )}

      {/* Pre-Publish Story Editor Modal */}
      {storyEditorKind && (
        <StoryEditorModal
          userProfile={userProfile}
          contacts={contacts}
          initialKind={storyEditorKind}
          onPublishStory={(story) => {
            onSetStories((prev) => [story, ...prev]);
            if (story.mentions && story.mentions.length > 0) {
              const notifs: MentionNotification[] = story.mentions.map((toId) => ({
                id: `ms-${Date.now()}-${toId}`,
                sourceType: "story",
                sourceId: story.id,
                fromUserId: "me",
                fromName: userProfile.name,
                fromUsername: userProfile.username,
                fromAvatar: userProfile.avatar,
                toUserId: toId,
                preview: story.caption || "قصة جديدة",
                createdAt: Date.now(),
                read: false,
              }));
              onNotifyMentions(notifs);
            }
          }}
          onClose={() => setStoryEditorKind(null)}
        />
      )}

      {/* My Temporary Note Composer & Editor */}
      {showNoteComposer && (
        <NoteComposerModal
          existingNote={myActiveNote}
          contacts={contacts}
          userProfile={userProfile}
          onPublishNew={onCreateOrReplaceNote}
          onEditExisting={onEditNote}
          onDeleteNote={onDeleteNote}
          onToggleCloseFriend={(cid) =>
            onSetContacts((prev) =>
              prev.map((c) =>
                c.id === cid ? { ...c, isCloseFriend: !c.isCloseFriend } : c
              )
            )
          }
          onClose={() => setShowNoteComposer(false)}
        />
      )}

      {/* Friend Note Viewer with Clickable Mentions & Direct DM Reply */}
      {viewingFriendNote && viewingNoteAuthor && (
        <NoteViewerModal
          note={viewingFriendNote}
          author={viewingNoteAuthor}
          contacts={contacts}
          userProfile={userProfile}
          onReplyDM={(cid, replyText, notePreview) => {
            handleSendMessageForContact(cid, {
              kind: "text",
              text: `رد على ملاحظتك ("${notePreview.slice(0, 28)}..."): ${replyText}`,
            });
            setSelectedContactId(cid);
            setMobileShowChat(true);
          }}
          onOpenContactProfile={(cid) => setInspectContactId(cid)}
          onClose={() => setViewingFriendNote(null)}
        />
      )}

      {/* Long-Press Silent Chat Peek + Bottom Action Sheet */}
      {longPressPeekContact && (
        <ChatLongPressPeekModal
          contact={longPressPeekContact}
          messages={messages}
          onTogglePin={(cid) =>
            onSetContacts((prev) =>
              prev.map((c) =>
                c.id === cid ? { ...c, isPinned: !c.isPinned } : c
              )
            )
          }
          onHideChat={(cid, passcode) => {
            onSetContacts((prev) =>
              prev.map((c) =>
                c.id === cid
                  ? { ...c, isHidden: true, hiddenPasscode: passcode }
                  : c
              )
            );
            if (selectedContactId === cid) {
              const next =
                contacts.find((c) => c.isSelfChat && c.id !== cid)?.id ??
                contacts.find((c) => !c.isHidden && c.id !== cid)?.id ??
                null;
              setSelectedContactId(next);
              setMobileShowChat(false);
            }
          }}
          onToggleBan={(cid) =>
            onSetContacts((prev) =>
              prev.map((c) =>
                c.id === cid ? { ...c, isBanned: !c.isBanned } : c
              )
            )
          }
          onClearChat={handleClearChat}
          onToggleMute={(cid) =>
            onSetContacts((prev) =>
              prev.map((c) =>
                c.id === cid ? { ...c, isMuted: !c.isMuted } : c
              )
            )
          }
          onClose={() => setLongPressPeekContactId(null)}
        />
      )}

      {inspectedContact && (
        <ContactProfileModal
          contact={inspectedContact}
          allContacts={contacts}
          messages={messages}
          calls={calls}
          favoriteThemeIds={appearance.favoriteThemeIds}
          onToggleFavoriteTheme={handleToggleFavoriteTheme}
          defaultBubbleStyle={appearance.bubbleStyle}
          onUpdateContact={(updated) =>
            onSetContacts((prev) =>
              prev.map((c) => (c.id === updated.id ? updated : c))
            )
          }
          onStartCall={(type) =>
            setActiveCall({
              contact: inspectedContact,
              type,
              sasCode: "8F · 2A · C9 · 14",
            })
          }
          onClose={() => setInspectContactId(null)}
        />
      )}

      {/* Create Group / Channel Modal */}
      {showCreateGroupModal && (
        <div
          onClick={() => setShowCreateGroupModal(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateGroup}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-white dark:bg-[#111724] border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {newGroupType === "channel" ? (
                  <Radio className="w-5 h-5 text-sky-500" />
                ) : (
                  <Users className="w-5 h-5 text-sky-500" />
                )}
                <h3 className="font-display text-base font-semibold">
                  {newGroupType === "channel" ? "إنشاء قناة جديدة" : "إنشاء مجموعة جديدة"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateGroupModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Type Toggle: Group vs Channel */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setNewGroupType("group")}
                className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  newGroupType === "group"
                    ? "bg-white dark:bg-slate-800 text-sky-500 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>مجموعة (جروب)</span>
              </button>
              <button
                type="button"
                onClick={() => setNewGroupType("channel")}
                className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  newGroupType === "channel"
                    ? "bg-white dark:bg-slate-800 text-sky-500 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>قناة بث</span>
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img
                src={newGroupAvatar}
                alt="صورة المجموعة"
                className="w-16 h-16 rounded-full object-cover border-2 border-sky-500/40 shrink-0"
              />
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  required
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder={newGroupType === "channel" ? "اسم القناة..." : "اسم المجموعة..."}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={newGroupUsername}
                  onChange={(e) => setNewGroupUsername(e.target.value)}
                  placeholder={
                    newGroupType === "channel"
                      ? "معرف القناة (مثال: @news.vault)"
                      : "معرف الجروب (مثال: @team.vault)"
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder={
                    newGroupType === "channel"
                      ? "وصف القناة (اختياري)..."
                      : "وصف مختصر للمجموعة (اختياري)..."
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <GalleryAvatarPicker
              selectedUrl={newGroupAvatar}
              onSelectUrl={setNewGroupAvatar}
              title={`صورة ${newGroupType === "channel" ? "القناة" : "المجموعة"} (${APP_GALLERY_IMAGES.length} صورة أو الاستوديو)`}
            />

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">
                اختر الأعضاء ({newGroupMemberIds.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {contacts
                  .filter((c) => !c.isSelfChat && !c.isGroup)
                  .map((c) => {
                    const selected = newGroupMemberIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setNewGroupMemberIds((prev) =>
                            prev.includes(c.id)
                              ? prev.filter((id) => id !== c.id)
                              : [...prev, c.id]
                          )
                        }
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-right transition-colors ${
                          selected
                            ? "border-sky-500 bg-sky-500/10 text-sky-500"
                            : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900"
                        }`}
                      >
                        <img
                          src={c.avatar}
                          alt={c.name}
                          className="w-8 h-8 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">
                            {c.nickname || c.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono-tabular truncate">
                            {c.username}
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            <button
              type="submit"
              disabled={!newGroupName.trim()}
              className="w-full min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold"
            >
              {newGroupType === "channel" ? "إنشاء القناة الآن" : "إنشاء المجموعة الآن"}
            </button>
          </form>
        </div>
      )}

      {/* Start New Chat Modal (from Floating Pencil Menu) */}
      {showStartChatModal && (
        <div
          onClick={() => setShowStartChatModal(false)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const cleanName = startChatName.trim();
              const rawHandle = startChatHandle.trim() || cleanName;
              if (!rawHandle) return;
              const newId = handleAddByTokenOrUsername("username", rawHandle);
              if (cleanName) {
                onSetContacts((prev) =>
                  prev.map((c) =>
                    c.id === newId ? { ...c, name: cleanName, nickname: cleanName } : c
                  )
                );
              }
              setSelectedContactId(newId);
              setMobileShowChat(true);
              setStartChatName("");
              setStartChatHandle("");
              setShowStartChatModal(false);
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101520] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4 text-sky-500" />
                <span>إنشاء محادثة جديدة</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowStartChatModal(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {contacts.filter((c) => !c.isSelfChat).length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] text-slate-400">فتح محادثة حالية:</div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {contacts
                    .filter((c) => !c.isSelfChat)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedContactId(c.id);
                          setMobileShowChat(true);
                          setShowStartChatModal(false);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 hover:text-sky-500 text-xs flex items-center gap-1.5"
                      >
                        <img
                          src={c.avatar}
                          alt={c.name}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span>{c.nickname || c.name}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <input
                type="text"
                required
                value={startChatName}
                onChange={(e) => setStartChatName(e.target.value)}
                placeholder="اسم المحادثة أو الصديق..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
              />
              <input
                type="text"
                value={startChatHandle}
                onChange={(e) => setStartChatHandle(e.target.value)}
                placeholder="المعرّف @username (اختياري)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="submit"
              disabled={!startChatName.trim()}
              className={`w-full min-h-[42px] rounded-xl ${fabAccentClass} disabled:opacity-40 text-white text-xs font-semibold`}
            >
              فتح المحادثة الآن
            </button>
          </form>
        </div>
      )}

      {showAddRealChatModal && (
        <div
          onClick={() => setShowAddRealChatModal(false)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const rawToken = realChatToken.trim();
              if (!rawToken) return;
              const newId = handleAddByTokenOrUsername(realChatMethod, rawToken);
              const cleanName = realChatName.trim();
              if (cleanName) {
                onSetContacts((prev) =>
                  prev.map((c) =>
                    c.id === newId ? { ...c, name: cleanName, nickname: cleanName } : c
                  )
                );
              }
              setSelectedContactId(newId);
              setMobileShowChat(true);
              setRealChatName("");
              setRealChatToken("");
              setShowAddRealChatModal(false);
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101520] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-sky-500" />
                <span>إضافة محادثة حقيقية</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddRealChatModal(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: "username", label: "المعرّف @" },
                  { id: "invite_link", label: "رابط دعوة" },
                  { id: "qr", label: "رمز QR" },
                  { id: "barcode", label: "الباركود" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRealChatMethod(m.id)}
                  className={`py-2 rounded-xl text-[11px] font-medium border transition-colors ${
                    realChatMethod === m.id
                      ? "border-sky-500 bg-sky-500/10 text-sky-500"
                      : "border-slate-200 dark:border-slate-800 text-slate-500"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                value={realChatName}
                onChange={(e) => setRealChatName(e.target.value)}
                placeholder="اسم جهة الاتصال (اختياري)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
              />
              <input
                type="text"
                required
                value={realChatToken}
                onChange={(e) => setRealChatToken(e.target.value)}
                placeholder={
                  realChatMethod === "username"
                    ? "مثال: @ahmad.vault"
                    : realChatMethod === "invite_link"
                    ? "https://zill.vault/inv/..."
                    : realChatMethod === "qr"
                    ? "ZILL:KEY:..."
                    : "ZILL-7392-..."
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="submit"
              disabled={!realChatToken.trim()}
              className="w-full min-h-[42px] rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold"
            >
              بدء المحادثة المشفرة
            </button>
          </form>
        </div>
      )}

      {isDeveloperMode && showManonConsole && (
        <ManonConsole
          contacts={contacts}
          messages={messages}
          storiesCount={stories.length}
          stealthConfig={stealthConfig}
          latestScan={latestScan}
          nextAutoScanAt={nextAutoScanAt}
          defenderState={defenderState}
          memoryIsolationEnabled={appearance.memoryIsolation}
          voiceConfig={voiceConfig}
          inputChannels={inputChannels}
          immuneState={immuneState}
          developerControl={developerControl}
          onUpdateVoiceConfig={onUpdateVoiceConfig}
          onGrantReward={onGrantReward}
          onRecordAttackerSignature={onRecordAttackerSignature}
          onSyncWeeklyIntel={onSyncWeeklyIntel}
          onRunAutoPatchWorker={onRunAutoPatchWorker}
          onRecordPenTestAudit={onRecordPenTestAudit}
          onToggleAppDisabled={onToggleAppDisabled}
          onClearAllStoriesWithAudit={onClearAllStoriesWithAudit}
          onToggleMemoryIsolation={() =>
            onUpdateAppearance({
              ...appearance,
              memoryIsolation: !appearance.memoryIsolation,
            })
          }
          onRunScan={onRunManonScan}
          onRunDeepDomSweep={onRunDeepDomSweep}
          onSimulateDomInjectionDrill={onSimulateDomInjectionDrill}
          onSimulateHashTamperDrill={onSimulateHashTamperDrill}
          onTriggerProactiveObfuscation={onTriggerProactiveObfuscation}
          onToggleDefenderMonitoring={onToggleDefenderMonitoring}
          onResetObfuscationShield={onResetObfuscationShield}
          onToggleBanContact={(cid) =>
            onSetContacts((prev) =>
              prev.map((c) =>
                c.id === cid ? { ...c, isBanned: !c.isBanned } : c
              )
            )
          }
          onResetLockout={onResetLockout}
          onPreviewBannedScreen={() => {
            setShowManonConsole(false);
            onPreviewBannedScreen();
          }}
          releaseConfig={releaseConfig}
          clientBuild={clientBuild}
          onPublishRelease={onPublishRelease}
          onVerifyAssetLinks={onVerifyAssetLinks}
          onApplyUpdate={onApplyUpdate}
          onClose={() => setShowManonConsole(false)}
        />
      )}

      {deleteChatTarget && !deleteChatTarget.isSelfChat && (
        <div
          onClick={() => setDeleteChatTarget(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#121722] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <h3 className="font-display text-base font-semibold">
              حذف المحادثة نهائياً
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              هل تريد حذف محادثة ({deleteChatTarget.nickname || deleteChatTarget.name}) وإزالة رسائلها من جهازك؟ تظل دردشة النفس محمية ومتاحة دائماً.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  handleDeleteChat(deleteChatTarget.id);
                  setDeleteChatTarget(null);
                }}
                className="w-full min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium"
              >
                تأكيد حذف المحادثة
              </button>
              <button
                type="button"
                onClick={() => setDeleteChatTarget(null)}
                className="w-full min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Manon Immunity Index Status Indicator (Developer Mode Only via Search Code) */}
      {isDeveloperMode && (
        <button
          type="button"
          onClick={() => setShowManonConsole(true)}
          aria-label={`مؤشر مناعة منون ${immuneState.immunityIndex}%`}
          title={
            defenderState.isMonitoring
              ? "منون في وضع المراقبة النشطة — اضغط لفتح وحدة التحكم"
              : "مراقبة منون متوقفة مؤقتاً — اضغط لفتح وحدة التحكم"
          }
          className={`fixed z-30 ${
            mobileShowChat
              ? "top-[72px] left-3 md:top-auto md:left-auto md:bottom-5 md:right-5"
              : "bottom-5 right-4 md:right-5"
          } min-h-[44px] px-3 py-2 rounded-2xl backdrop-blur-xl border shadow-xl flex items-center gap-2.5 transition-all hover:scale-[1.03] active:scale-95 ${
            defenderState.isMonitoring
              ? "bg-slate-950/88 border-emerald-500/45 text-slate-100 shadow-emerald-950/40"
              : "bg-slate-900/85 border-slate-700/70 text-slate-300"
          }`}
        >
          {defenderState.isMonitoring && (
            <span className="absolute -inset-0.5 rounded-2xl border border-emerald-400/30 animate-pulse pointer-events-none" />
          )}
          <span className="relative flex items-center justify-center w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-400/30 shrink-0">
            {defenderState.isMonitoring && (
              <span className="absolute -inset-1 rounded-xl border border-emerald-400/45 animate-pulse pointer-events-none" />
            )}
            <Shield
              className={`w-4 h-4 ${
                defenderState.isMonitoring ? "text-emerald-400" : "text-slate-400"
              }`}
            />
            <span
              className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${
                defenderState.isMonitoring
                  ? "bg-emerald-400 animate-pulse"
                  : "bg-amber-400"
              }`}
            />
          </span>

          <div className="flex flex-col items-start leading-tight text-right">
            <span className="text-[10px] text-slate-400 whitespace-nowrap">
              {defenderState.isMonitoring ? "مراقبة منون" : "مراقبة متوقفة"}
            </span>
            <span
              className={`text-xs font-bold font-mono-tabular whitespace-nowrap ${
                immuneState.immunityIndex >= 85
                  ? "text-emerald-400"
                  : immuneState.immunityIndex >= 65
                  ? "text-amber-400"
                  : "text-rose-400"
              }`}
            >
              {immuneState.immunityIndex}% مناعة
            </span>
          </div>
        </button>
      )}
    </div>
  );
};
