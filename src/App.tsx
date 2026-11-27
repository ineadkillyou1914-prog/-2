/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Lock, ShieldAlert, X } from "lucide-react";
import {
  AppearanceConfig,
  CallRecord,
  ChatMessage,
  Contact,
  ContactRequest,
  GroupInvite,
  LockoutDuration,
  ManonScanReport,
  MentionNotification,
  NoteAudienceType,
  StealthConfig,
  StoryItem,
  TempNote,
  UserProfile,
} from "./types/app";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_STEALTH_CONFIG,
  INITIAL_CALLS,
  INITIAL_CONTACTS,
  INITIAL_CONTACT_REQUESTS,
  INITIAL_GROUP_INVITES,
  INITIAL_MESSAGES,
  INITIAL_STORIES,
  INITIAL_TEMP_NOTES,
  INITIAL_USER_PROFILE,
} from "./data/seedData";
import { StealthShell } from "./components/stealth/StealthShell";
import { InitialSetupScreen } from "./components/stealth/InitialSetupScreen";
import { BannedScreen } from "./components/stealth/BannedScreen";
import { MessengerShell } from "./components/messenger/MessengerShell";
import { OfflineIndicator } from "./components/pwa/PWAInstallButton";
import { applyDeviceDisguiseIdentity } from "./hooks/usePWAInstall";
import { useManonDefender } from "./hooks/useManonDefender";
import { useManonImmuneSystem } from "./hooks/useManonImmuneSystem";
import { useAppReleaseControl } from "./hooks/useAppReleaseControl";
import { cleanRoomFetch } from "./utils/memorySandbox";
import { isFourDigitUnlockCandidate, normalizeStealthDigits } from "./utils/stealthUnlock";
import { DisguiseMode } from "./types/app";
import { DownloadCloud, Megaphone, RefreshCw } from "lucide-react";

const STORAGE_STEALTH_KEY = "zill_stealth_v3";
const STORAGE_APPEARANCE_KEY = "zill_appearance_v2";
const STORAGE_PROFILE_KEY = "zill_profile_v1";
const STORAGE_NOTES_KEY = "zill_temp_notes_v1";
const STORAGE_CONTACTS_KEY = "zill_contacts_v2";
const STORAGE_MESSAGES_KEY = "zill_messages_v2";
const STORAGE_STORIES_KEY = "zill_stories_v2";
const STORAGE_CALLS_KEY = "zill_calls_v2";

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function getLockoutMs(duration: LockoutDuration): number {
  switch (duration) {
    case "4h":
      return 4 * 60 * 60 * 1000;
    case "6h":
      return 6 * 60 * 60 * 1000;
    case "12h":
      return 12 * 60 * 60 * 1000;
    case "24h":
      return 24 * 60 * 60 * 1000;
    case "permanent":
      return -1;
  }
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [previewBanned, setPreviewBanned] = useState(false);

  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    loadStored(STORAGE_PROFILE_KEY, INITIAL_USER_PROFILE)
  );
  const [stealthConfig, setStealthConfig] = useState<StealthConfig>(() =>
    loadStored(STORAGE_STEALTH_KEY, DEFAULT_STEALTH_CONFIG)
  );
  const [appearance, setAppearance] = useState<AppearanceConfig>(() =>
    loadStored(STORAGE_APPEARANCE_KEY, DEFAULT_APPEARANCE)
  );

  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CONTACTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Contact[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasSelf = parsed.some((c) => c.id === "c-self" || c.isSelfChat);
          return hasSelf ? parsed : [INITIAL_CONTACTS[0], ...parsed];
        }
      }
    } catch {}
    return INITIAL_CONTACTS;
  });
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>(
    INITIAL_CONTACT_REQUESTS
  );
  const [groupInvites, setGroupInvites] = useState<GroupInvite[]>(
    INITIAL_GROUP_INVITES
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INITIAL_MESSAGES;
  });
  const [stories, setStories] = useState<StoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STORIES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoryItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INITIAL_STORIES;
  });
  const [calls, setCalls] = useState<CallRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CALLS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CallRecord[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INITIAL_CALLS;
  });
  const [tempNotes, setTempNotes] = useState<TempNote[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TempNote[];
        const nowTs = Date.now();
        return parsed.filter((n) => n.expiresAt > nowTs);
      }
    } catch {}
    return INITIAL_TEMP_NOTES;
  });
  const [mentionNotifications, setMentionNotifications] = useState<MentionNotification[]>([]);

  const [latestScan, setLatestScan] = useState<ManonScanReport | null>(null);
  const [nextAutoScanAt, setNextAutoScanAt] = useState<number>(
    Date.now() + 30 * 60 * 1000
  );
  const {
    defender,
    runDeepDomSweep,
    validateOutgoingMessageHash,
    simulateDomInjectionDrill,
    simulateHashTamperDrill,
    triggerProactiveObfuscation,
    toggleMonitoring,
    resetObfuscationShield,
  } = useManonDefender();
  const [adminBypassDisabled, setAdminBypassDisabled] = useState(false);
  const [isDeveloperMode, setIsDeveloperMode] = useState(false);
  const [openManonOnUnlock, setOpenManonOnUnlock] = useState(false);
  const [showAdminUnlockModal, setShowAdminUnlockModal] = useState(false);
  const [adminUnlockCode, setAdminUnlockCode] = useState("");
  const [adminUnlockError, setAdminUnlockError] = useState(false);

  const {
    voiceConfig,
    setVoiceConfig,
    inputChannels,
    setInputChannels,
    immuneState,
    developerControl,
    pushTelemetryTick,
    grantReward,
    recordAttackerSignature,
    syncWeeklyThreatIntel,
    logDefensiveDecision,
    runContinuousAutoPatchWorker,
    recordPenTestAudit,
    toggleAppTemporarilyDisabled,
    recordStoriesClearedAudit,
  } = useManonImmuneSystem();

  const {
    release: liveRelease,
    clientBuild,
    hasUpdate,
    isForceUpdate,
    applyingUpdate,
    activeAnnouncement,
    dismissUpdate,
    dismissAnnouncement,
    applyUpdate,
    publishReleaseUpdate,
    verifyAssetLinks,
  } = useAppReleaseControl();

  const prevTelemetryRef = useRef({
    blocked: defender.blockedInjectionsCount,
    tamper: defender.tamperAttemptsCount,
    sandbox: defender.sandboxProxiedCount,
  });

  useEffect(() => {
    const prev = prevTelemetryRef.current;
    const blockedDelta = Math.max(0, defender.blockedInjectionsCount - prev.blocked);
    const tamperDelta = Math.max(0, defender.tamperAttemptsCount - prev.tamper);
    const sandboxDelta = Math.max(0, defender.sandboxProxiedCount - prev.sandbox);

    if (blockedDelta > 0 || tamperDelta > 0 || sandboxDelta > 0) {
      prevTelemetryRef.current = {
        blocked: defender.blockedInjectionsCount,
        tamper: defender.tamperAttemptsCount,
        sandbox: defender.sandboxProxiedCount,
      };
      pushTelemetryTick({
        networkDelta: 14 + sandboxDelta * 8 + (blockedDelta + tamperDelta) * 10,
        threatDelta: blockedDelta + tamperDelta,
        blockedDelta: blockedDelta + tamperDelta,
      });
    }
  }, [
    defender.blockedInjectionsCount,
    defender.tamperAttemptsCount,
    defender.sandboxProxiedCount,
    pushTelemetryTick,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(userProfile));
    } catch {}
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STEALTH_KEY, JSON.stringify(stealthConfig));
    } catch {}
  }, [stealthConfig]);

  useEffect(() => {
    try {
      const safeAppearance: AppearanceConfig =
        appearance.customBackgroundMedia?.url.startsWith("blob:")
          ? {
              ...appearance,
              chatBackground:
                appearance.chatBackground === "custom-media"
                  ? "default"
                  : appearance.chatBackground,
              customBackgroundMedia: null,
            }
          : appearance;
      localStorage.setItem(STORAGE_APPEARANCE_KEY, JSON.stringify(safeAppearance));
    } catch {}
  }, [appearance]);

  // Persist Temporary 24h Notes & Real Chats locally
  useEffect(() => {
    try {
      const active = tempNotes.filter((n) => n.expiresAt > Date.now());
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(active));
    } catch {}
  }, [tempNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONTACTS_KEY, JSON.stringify(contacts));
    } catch {}
  }, [contacts]);

  useEffect(() => {
    try {
      const safeMsgs = messages.filter(
        (m) => !m.attachment?.url?.startsWith("blob:")
      );
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(safeMsgs));
    } catch {}
  }, [messages]);

  useEffect(() => {
    try {
      const safeStories = stories.filter(
        (s) => !s.mediaUrl?.startsWith("blob:")
      );
      localStorage.setItem(STORAGE_STORIES_KEY, JSON.stringify(safeStories));
    } catch {}
  }, [stories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CALLS_KEY, JSON.stringify(calls));
    } catch {}
  }, [calls]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/notes")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { notes?: TempNote[] } | null) => {
        if (cancelled || !data?.notes?.length) return;
        const nowTs = Date.now();
        const serverActive = data.notes.filter((n) => n.expiresAt > nowTs);
        setTempNotes((prev) => {
          const map = new Map<string, TempNote>();
          for (const n of prev) {
            if (n.expiresAt > nowTs) map.set(n.userId, n);
          }
          for (const sn of serverActive) {
            const existing = map.get(sn.userId);
            if (!existing || sn.updatedAt >= existing.updatedAt) {
              map.set(sn.userId, sn);
            }
          }
          return Array.from(map.values());
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-prune expired notes every 15 seconds
  useEffect(() => {
    const id = setInterval(() => {
      const nowTs = Date.now();
      setTempNotes((prev) => {
        const filtered = prev.filter((n) => n.expiresAt > nowTs);
        return filtered.length === prev.length ? prev : filtered;
      });
    }, 15000);
    return () => clearInterval(id);
  }, []);

  // Apply dynamic phone/browser identity (name + icon + manifest) matching selected disguise tool & user customization
  useEffect(() => {
    applyDeviceDisguiseIdentity(
      stealthConfig.disguise,
      isUnlocked,
      stealthConfig.customAppName,
      stealthConfig.customAppIconId
    );
  }, [
    stealthConfig.disguise,
    isUnlocked,
    stealthConfig.customAppName,
    stealthConfig.customAppIconId,
  ]);

  // Sync ?tool=... query parameter when launched from an installed home-screen shortcut
  useEffect(() => {
    const toolParam = new URLSearchParams(window.location.search).get("tool");
    if (
      toolParam &&
      ["calculator", "notes", "converter", "pdf"].includes(toolParam) &&
      toolParam !== stealthConfig.disguise
    ) {
      setStealthConfig((prev) => ({
        ...prev,
        disguise: toolParam as DisguiseMode,
      }));
    }
  }, []);

  // Apply Dark / Light / Expanded Themes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const darkThemes = new Set([
        "dark",
        "midnight",
        "charcoal",
        "emerald-night",
        "violet-dusk",
        "amber-obsidian",
        "rosewood",
      ]);
      const lightThemes = new Set(["light", "arctic-mist", "sepia-paper"]);

      if (darkThemes.has(appearance.theme)) {
        root.classList.add("dark");
      } else if (lightThemes.has(appearance.theme)) {
        root.classList.remove("dark");
      } else {
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        root.classList.toggle("dark", prefersDark);
      }
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [appearance.theme]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel("zill_secure_sync");
    channel.onmessage = (event) => {
      if (event.data?.type === "LOCK_ALL") {
        setIsUnlocked(false);
      }
    };
    return () => channel.close();
  }, []);

  const runManonScan = useCallback(
    async (scanType: "manual" | "periodic_30m"): Promise<ManonScanReport | null> => {
      const suspiciousItems = messages
        .filter((m) => /<script|eval\(|javascript:/i.test(m.text))
        .map((m) => ({ id: m.id, summary: m.text.slice(0, 60) }));

      const snapshot = {
        secretCodeStrength: stealthConfig.secretCode.length < 4 ? "weak" : "strong",
        failedAttempts: stealthConfig.failedAttempts,
        isLockedOut:
          stealthConfig.lockedUntil === -1 ||
          (stealthConfig.lockedUntil !== null && Date.now() < stealthConfig.lockedUntil),
        lockoutDuration: stealthConfig.lockoutDuration,
        contactsCount: contacts.length,
        bannedCount: contacts.filter((c) => c.isBanned).length,
        messagesCount: messages.length,
        suspiciousItems,
      };

      const { ok, data } = await cleanRoomFetch<ManonScanReport & { error?: string }>(
        "/api/manon/scan",
        { snapshot, scanType },
        appearance.memoryIsolation
      );

      if (!ok) {
        throw new Error(data.error || "تعذّر إتمام فحص منون");
      }

      setLatestScan(data as ManonScanReport);
      setNextAutoScanAt(Date.now() + 30 * 60 * 1000);
      return data as ManonScanReport;
    },
    [contacts, messages, stealthConfig, appearance.memoryIsolation]
  );

  useEffect(() => {
    const id = setInterval(() => {
      runManonScan("periodic_30m").catch(() => {});
    }, 30 * 60 * 1000);
    return () => clearInterval(id);
  }, [runManonScan]);

  const handleAttemptUnlock = (rawInput: string, isRepeatEval = false): boolean => {
    if (isRepeatEval) {
      return false;
    }

    // Never evaluate or count normal app operations unless the user explicitly submitted 4 digits (or 4 digits + :LucidAbyss)
    if (!isFourDigitUnlockCandidate(rawInput)) {
      return false;
    }

    const input = normalizeStealthDigits(rawInput);
    const targetCode = normalizeStealthDigits(stealthConfig.secretCode);
    const isFourDigitsOnly = /^\d{4}$/.test(input);
    const now = Date.now();
    const isCurrentlyLocked =
      stealthConfig.lockedUntil === -1 ||
      (stealthConfig.lockedUntil !== null && now < stealthConfig.lockedUntil);

    if (isCurrentlyLocked) {
      if (input === targetCode) {
        setStealthConfig((prev) => ({
          ...prev,
          intrusionLogs: [
            {
              id: `log-${now}`,
              timestamp: now,
              enteredHint: "•••• (أثناء القفل)",
              disguise: prev.disguise,
              result: "blocked_silent",
            },
            ...prev.intrusionLogs,
          ],
        }));
      }
      return false;
    }

    const isDevUnlock = input === `${targetCode}:LucidAbyss`;
    if (input === targetCode || isDevUnlock) {
      setStealthConfig((prev) => ({
        ...prev,
        failedAttempts: 0,
        lockedUntil: null,
        intrusionLogs: [
          {
            id: `log-${now}`,
            timestamp: now,
            enteredHint: isDevUnlock ? "وضع المطور" : "رمز صحيح",
            disguise: prev.disguise,
            result: "unlocked",
          },
          ...prev.intrusionLogs,
        ],
      }));
      setIsDeveloperMode(isDevUnlock);
      setIsUnlocked(true);
      return true;
    }

    // Only count as a failed code-discovery attempt if user entered exactly 4 digits
    if (isFourDigitsOnly) {
      const nextAttempts = stealthConfig.failedAttempts + 1;
      const reachedLimit = nextAttempts >= stealthConfig.maxAttempts;
      const lockDelta = getLockoutMs(stealthConfig.lockoutDuration);
      const nextLockedUntil = reachedLimit
        ? lockDelta === -1
          ? -1
          : now + lockDelta
        : null;

      setStealthConfig((prev) => ({
        ...prev,
        failedAttempts: nextAttempts,
        lockedUntil: nextLockedUntil,
        intrusionLogs: [
          {
            id: `log-${now}`,
            timestamp: now,
            enteredHint: input.slice(0, 2) + "••",
            disguise: prev.disguise,
            result: reachedLimit ? "lockout_triggered" : "blocked_silent",
          },
          ...prev.intrusionLogs,
        ],
      }));

      if (reachedLimit) {
        recordAttackerSignature({
          signatureKey: `BRUTEFORCE_${stealthConfig.disguise.toUpperCase()}`,
          vectorName: "محاولات تخمين متكررة للبوابة السرية",
          sampleSnippet: `محاولات: ${nextAttempts}/${stealthConfig.maxAttempts} (${stealthConfig.disguise})`,
          countermeasureTitle: "تفعيل القفل الصامت المتخفي وحجب الاستجابة",
          countermeasureCode: `lockoutDuration=${stealthConfig.lockoutDuration}; silentDecoy=true;`,
          severity: "high",
        });
      }
    }

    return false;
  };

  if (previewBanned) {
    return <BannedScreen onExitPreview={() => setPreviewBanned(false)} />;
  }

  const isEffectiveMaintenance = Boolean(
    developerControl.isAppTemporarilyDisabled || liveRelease?.maintenanceMode
  );

  if (isEffectiveMaintenance && !adminBypassDisabled) {
    const verifyAdminCode = (mode: "restore" | "console") => {
      const cleaned = adminUnlockCode.trim();
      const valid =
        cleaned === "LucidAbyss" ||
        (stealthConfig.secretCode && cleaned === `${stealthConfig.secretCode}:LucidAbyss`);
      if (!valid) {
        setAdminUnlockError(true);
        return;
      }
      setAdminUnlockError(false);
      setAdminUnlockCode("");
      setShowAdminUnlockModal(false);
      if (mode === "restore") {
        toggleAppTemporarilyDisabled(false);
        if (liveRelease?.maintenanceMode) {
          void publishReleaseUpdate({ maintenanceMode: false }, cleaned);
        }
      } else {
        setAdminBypassDisabled(true);
        setIsDeveloperMode(true);
        setOpenManonOnUnlock(true);
        setIsUnlocked(true);
      }
    };

    const effectiveReason = liveRelease?.maintenanceMode
      ? liveRelease.maintenanceMessage
      : developerControl.disabledReason;

    return (
      <div
        dir="rtl"
        className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 relative"
      >
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#0D1119] p-7 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-lg font-semibold">
            التطبيق متوقف مؤقتاً للصيانة
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {effectiveReason}
          </p>
          {developerControl.disabledAt && (
            <div className="text-[11px] font-mono-tabular text-slate-500">
              تاريخ الإيقاف:{" "}
              {new Date(developerControl.disabledAt).toLocaleString("ar-SA")}
              {developerControl.autoRecoveryAt && (
                <div className="text-sky-400 mt-1">
                  استرداد تلقائي مجدول:{" "}
                  {new Date(developerControl.autoRecoveryAt).toLocaleTimeString("ar-SA")}
                </div>
              )}
            </div>
          )}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-center">
            <button
              type="button"
              onClick={() => setShowAdminUnlockModal(true)}
              className="text-[11px] text-slate-500 hover:text-sky-400 flex items-center gap-1.5 transition-colors py-1.5 px-3 rounded-xl"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>دخول الإدارة والمطور الحصري</span>
            </button>
          </div>
        </div>

        {showAdminUnlockModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#121722] border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold">تحقق الإدارة الحصري</h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminUnlockModal(false);
                    setAdminUnlockError(false);
                  }}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-400">
                أدخل رمز المطور الحصري لإعادة تفعيل التطبيق أو فتح وحدة منون الإدارية.
              </p>
              <input
                type="password"
                dir="ltr"
                value={adminUnlockCode}
                onChange={(e) => {
                  setAdminUnlockCode(e.target.value);
                  setAdminUnlockError(false);
                }}
                placeholder="Developer Secret Key..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
              />
              {adminUnlockError && (
                <div className="text-[11px] text-rose-400">
                  رمز المطور غير صحيح. الوصول مقيد بالإدارة فقط.
                </div>
              )}
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => verifyAdminCode("restore")}
                  className="min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                >
                  إلغاء الإيقاف وتفعيل التطبيق
                </button>
                <button
                  type="button"
                  onClick={() => verifyAdminCode("console")}
                  className="min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
                >
                  الدخول لوحدة تحكم منون (وضع الصيانة)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (isForceUpdate && !isDeveloperMode && liveRelease) {
    return (
      <div
        dir="rtl"
        className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6"
      >
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#0D1119] p-7 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-400 flex items-center justify-center mx-auto">
            <DownloadCloud className="w-6 h-6" />
          </div>
          <h1 className="font-display text-lg font-semibold">
            يتوفر تحديث إلزامي جديد (v{liveRelease.version})
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {liveRelease.releaseNotes || "يرجى تحديث التطبيق للحصول على أحدث التحسينات والأمان."}
          </p>
          <button
            type="button"
            disabled={applyingUpdate}
            onClick={() => void applyUpdate()}
            className="w-full min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${applyingUpdate ? "animate-spin" : ""}`} />
            <span>{applyingUpdate ? "جاري تطبيق التحديث..." : "تحديث التطبيق الآن"}</span>
          </button>
        </div>
      </div>
    );
  }

  if (!stealthConfig.isSecretConfigured || !stealthConfig.secretCode) {
    return (
      <InitialSetupScreen
        initialDisguise={stealthConfig.disguise}
        onCompleteSetup={({ secretCode, disguise, enterDirectly }) => {
          setStealthConfig((prev) => ({
            ...prev,
            isSecretConfigured: true,
            secretCode,
            disguise,
            failedAttempts: 0,
            lockedUntil: null,
          }));
          if (enterDirectly) {
            setIsUnlocked(true);
          }
        }}
      />
    );
  }

  if (!isUnlocked) {
    return (
      <>
        <StealthShell
          stealthConfig={stealthConfig}
          onAttemptUnlock={handleAttemptUnlock}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <MessengerShell
        userProfile={userProfile}
        stealthConfig={stealthConfig}
        appearance={appearance}
        contacts={contacts}
        contactRequests={contactRequests}
        groupInvites={groupInvites}
        messages={messages}
        stories={stories}
        calls={calls}
        tempNotes={tempNotes}
        mentionNotifications={mentionNotifications}
        onCreateOrReplaceNote={async (payload: {
          content: string;
          mentions: string[];
          audienceType: NoteAudienceType;
          allowedUserIds: string[];
        }) => {
          const nowTs = Date.now();
          const newNote: TempNote = {
            noteId: `note-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
            userId: "me",
            content: payload.content,
            mentions: payload.mentions,
            audienceType: payload.audienceType,
            allowedUserIds: payload.allowedUserIds,
            createdAt: nowTs,
            updatedAt: nowTs,
            expiresAt: nowTs + 24 * 60 * 60 * 1000,
          };
          setTempNotes((prev) => [newNote, ...prev.filter((n) => n.userId !== "me")]);
          try {
            await fetch("/api/notes", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(newNote),
            });
          } catch {}
          if (payload.mentions.length > 0) {
            const notifs: MentionNotification[] = payload.mentions.map((toId) => ({
              id: `mn-${nowTs}-${toId}`,
              sourceType: "note",
              sourceId: newNote.noteId,
              fromUserId: "me",
              fromName: userProfile.name,
              fromUsername: userProfile.username,
              fromAvatar: userProfile.avatar,
              toUserId: toId,
              preview: payload.content.slice(0, 70),
              createdAt: nowTs,
              read: false,
            }));
            setMentionNotifications((prev) => [...notifs, ...prev].slice(0, 20));
          }
        }}
        onEditNote={async (
          noteId: string,
          payload: {
            content: string;
            mentions: string[];
            audienceType: NoteAudienceType;
            allowedUserIds: string[];
          }
        ) => {
          const nowTs = Date.now();
          setTempNotes((prev) =>
            prev.map((n) =>
              n.noteId === noteId
                ? {
                    ...n,
                    content: payload.content,
                    mentions: payload.mentions,
                    audienceType: payload.audienceType,
                    allowedUserIds: payload.allowedUserIds,
                    updatedAt: nowTs,
                  }
                : n
            )
          );
          try {
            await fetch(`/api/notes/${encodeURIComponent(noteId)}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
          } catch {}
        }}
        onDeleteNote={async (noteId: string) => {
          setTempNotes((prev) => prev.filter((n) => n.noteId !== noteId));
          try {
            await fetch(`/api/notes/${encodeURIComponent(noteId)}`, {
              method: "DELETE",
            });
          } catch {}
        }}
        onNotifyMentions={(notifs: MentionNotification[]) => {
          setMentionNotifications((prev) => [...notifs, ...prev].slice(0, 20));
        }}
        onMarkMentionsRead={() =>
          setMentionNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        latestScan={latestScan}
        nextAutoScanAt={nextAutoScanAt}
        defenderState={defender}
        voiceConfig={voiceConfig}
        inputChannels={inputChannels}
        immuneState={immuneState}
        developerControl={developerControl}
        isDeveloperMode={isDeveloperMode}
        onSetDeveloperMode={setIsDeveloperMode}
        openManonInitially={openManonOnUnlock}
        onClearOpenManonInitially={() => setOpenManonOnUnlock(false)}
        onUpdateVoiceConfig={setVoiceConfig}
        onUpdateInputChannels={setInputChannels}
        onGrantReward={grantReward}
        onRecordAttackerSignature={recordAttackerSignature}
        onSyncWeeklyIntel={syncWeeklyThreatIntel}
        onLogDefensiveDecision={logDefensiveDecision}
        onRunAutoPatchWorker={runContinuousAutoPatchWorker}
        onRecordPenTestAudit={recordPenTestAudit}
        onToggleAppDisabled={(disable, reason, recoveryMinutes) => {
          toggleAppTemporarilyDisabled(disable, reason, recoveryMinutes);
          if (!disable) setAdminBypassDisabled(false);
        }}
        onClearAllStoriesWithAudit={() => {
          const count = stories.length;
          setStories([]);
          recordStoriesClearedAudit(count);
        }}
        onValidateOutgoingHash={validateOutgoingMessageHash}
        onRunDeepDomSweep={runDeepDomSweep}
        onSimulateDomInjectionDrill={simulateDomInjectionDrill}
        onSimulateHashTamperDrill={simulateHashTamperDrill}
        onTriggerProactiveObfuscation={triggerProactiveObfuscation}
        onToggleDefenderMonitoring={toggleMonitoring}
        onResetObfuscationShield={resetObfuscationShield}
        onUpdateProfile={setUserProfile}
        onUpdateStealth={setStealthConfig}
        onUpdateAppearance={setAppearance}
        onSetContacts={setContacts}
        onSetRequests={setContactRequests}
        onSetGroupInvites={setGroupInvites}
        onSetMessages={setMessages}
        onSetStories={setStories}
        onSetCalls={setCalls}
        onRunManonScan={runManonScan}
        onResetLockout={() =>
          setStealthConfig((prev) => ({
            ...prev,
            failedAttempts: 0,
            lockedUntil: null,
          }))
        }
        onPreviewBannedScreen={() => setPreviewBanned(true)}
        releaseConfig={liveRelease}
        clientBuild={clientBuild}
        onPublishRelease={publishReleaseUpdate}
        onVerifyAssetLinks={verifyAssetLinks}
        onApplyUpdate={applyUpdate}
        onLockVault={() => {
          setAdminBypassDisabled(false);
          setIsDeveloperMode(false);
          setIsUnlocked(false);
        }}
      />

      {/* Non-intrusive Live Update & Announcement Overlay */}
      {((hasUpdate && !isForceUpdate) || activeAnnouncement) && (
        <div
          dir="rtl"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,440px)] rounded-2xl bg-slate-900/95 text-slate-100 border border-slate-700 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {hasUpdate ? (
              <DownloadCloud className="w-4 h-4 text-sky-400 shrink-0" />
            ) : (
              <Megaphone className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">
                {hasUpdate
                  ? `تحديث جديد متوفر${liveRelease ? ` (v${liveRelease.version})` : ""}`
                  : activeAnnouncement}
              </div>
              {hasUpdate && liveRelease?.releaseNotes && (
                <div className="text-[11px] text-slate-400 truncate">
                  {liveRelease.releaseNotes}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasUpdate && (
              <button
                type="button"
                disabled={applyingUpdate}
                onClick={() => void applyUpdate()}
                className="min-h-[34px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold whitespace-nowrap"
              >
                {applyingUpdate ? "جاري..." : "تحديث"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (hasUpdate) dismissUpdate();
                else dismissAnnouncement();
              }}
              aria-label="إغلاق الإشعار"
              className="min-h-[34px] min-w-[34px] rounded-xl flex items-center justify-center text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
