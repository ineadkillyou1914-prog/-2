import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  Award,
  Ban,
  Check,
  CheckCircle2,
  ClipboardList,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  Globe,
  KeyRound,
  LockOpen,
  Mic,
  Paperclip,
  Play,
  Power,
  Radio,
  RefreshCw,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Sliders,
  Sparkles,
  Square,
  Swords,
  Terminal,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AppReleaseConfig,
  ChatMessage,
  Contact,
  DefenderHashRecord,
  DeveloperControlState,
  ManonAttackerMemory,
  ManonAutoPatchRecord,
  ManonChatEntry,
  ManonDefenderState,
  ManonImmuneState,
  ManonInputChannelsConfig,
  ManonPenTestSimResult,
  ManonRewardEntry,
  ManonScanReport,
  ManonVoiceConfig,
  ManonVoiceName,
  ManonVoicePersonaId,
  ManonVoiceStyle,
  ManonVoiceTone,
  StealthConfig,
} from "../../types/app";
import { cleanRoomFetch } from "../../utils/memorySandbox";
import { MANON_VOICE_PERSONAS, ManonVoicePersonaSpec } from "../../data/manonPersonas";
import { ManonPenTestSimulator } from "./ManonPenTestSimulator";
import { PlayPublishAndUpdatesTab } from "./PlayPublishAndUpdatesTab";
import { AssetLinksCheckResult } from "../../hooks/useAppReleaseControl";

interface ManonConsoleProps {
  contacts: Contact[];
  messages: ChatMessage[];
  storiesCount: number;
  stealthConfig: StealthConfig;
  latestScan: ManonScanReport | null;
  nextAutoScanAt: number;
  defenderState: ManonDefenderState;
  memoryIsolationEnabled: boolean;
  voiceConfig: ManonVoiceConfig;
  inputChannels?: ManonInputChannelsConfig;
  immuneState: ManonImmuneState;
  developerControl: DeveloperControlState;
  onUpdateVoiceConfig: React.Dispatch<React.SetStateAction<ManonVoiceConfig>>;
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
  onRunAutoPatchWorker?: (params?: {
    targetFile?: string;
    codeSnippet?: string;
    comparisonMode?: "weekly_github" | "side_task" | "manual";
    memoryIsolation?: boolean;
  }) => Promise<{ patch: ManonAutoPatchRecord; githubComparisonSummary: string }>;
  onRecordPenTestAudit?: (result: ManonPenTestSimResult) => void;
  onToggleAppDisabled: (
    disable: boolean,
    customReason?: string,
    recoveryMinutes?: number
  ) => void;
  onClearAllStoriesWithAudit: () => void;
  onToggleMemoryIsolation: () => void;
  onRunScan: (scanType: "manual" | "periodic_30m") => Promise<ManonScanReport | null>;
  onRunDeepDomSweep: () => number;
  onSimulateDomInjectionDrill: () => void;
  onSimulateHashTamperDrill: () => Promise<{ valid: boolean; record: DefenderHashRecord }>;
  onTriggerProactiveObfuscation: (reason: string) => void;
  onToggleDefenderMonitoring: () => void;
  onResetObfuscationShield: () => void;
  onToggleBanContact: (contactId: string) => void;
  onResetLockout: () => void;
  onPreviewBannedScreen: () => void;
  onClose: () => void;
  releaseConfig?: AppReleaseConfig | null;
  clientBuild?: number;
  onPublishRelease?: (
    nextConfig: Partial<AppReleaseConfig>,
    devKey?: string
  ) => Promise<{ ok: boolean; release?: AppReleaseConfig; error?: string }>;
  onVerifyAssetLinks?: () => Promise<AssetLinksCheckResult>;
  onApplyUpdate?: () => Promise<void>;
}

type CodeLabMode = "analyze" | "generate" | "defend" | "pentest";
type PentestToolType =
  | "headers_csp"
  | "payload_probe"
  | "port_surface"
  | "countermeasure_builder";

interface CodeLabFinding {
  title: string;
  severity: string;
  detail: string;
}

interface CodeLabResult {
  riskLevel: string;
  summary: string;
  findings: CodeLabFinding[];
  codeBlock: string;
  recommendations: string[];
  mode: CodeLabMode;
  language: string;
  timestamp: number;
}

interface PentestToolResult {
  ethicsVerdict: string;
  riskScore: number;
  findings: string[];
  countermeasureTitle: string;
  countermeasureCode: string;
  defensiveChecklist: string[];
  toolType: PentestToolType;
  timestamp: number;
}

const CODE_LAB_PRESETS: Array<{
  label: string;
  mode: CodeLabMode;
  language: string;
  content: string;
}> = [
  {
    label: "فحص كود مصادقة و SQL",
    mode: "analyze",
    language: "TypeScript / JavaScript",
    content: `app.post("/login", async (req, res) => {
  const { user, pass } = req.body;
  const rows = await db.query("SELECT * FROM users WHERE username = '" + user + "' AND password = '" + pass + "'");
  if (rows.length) {
    res.json({ token: Buffer.from(user).toString("base64") });
  }
});`,
  },
  {
    label: "توليد دالة تشفير AES-256-GCM",
    mode: "generate",
    language: "TypeScript / JavaScript",
    content:
      "اكتب وحدة تشفير وفك تشفير محلية بـ WebCrypto AES-256-GCM مع اشتقاق مفتاح PBKDF2-SHA256 وملح عشوائي وIV فريد لكل رسالة.",
  },
  {
    label: "تحصين خادم Nginx + WAF + CSP",
    mode: "defend",
    language: "Bash / Linux",
    content:
      "أنشئ إعدادات Nginx محصّنة لتطبيق مراسلة مشفر تشمل ترويسات CSP الصارمة، HSTS، منع XSS/Clickjacking، وتقييد معدل الطلبات (Rate Limiting).",
  },
  {
    label: "اختبار متجهات XSS و SSRF",
    mode: "pentest",
    language: "Python",
    content:
      "حلل متجهات هجوم SSRF و XSS في نقطة نهاية تجلب روابط خارجية، وقدم أداة فحص آمنة للتحقق وإصلاحها برمجياً.",
  },
];

const renderFormattedMessage = (
  text: string,
  copiedId: string | null,
  onCopyCode: (id: string, code: string) => void,
  msgId: string
) => {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const raw = part.slice(3, -3).replace(/^[a-zA-Z0-9_+-]+\n/, "");
      const blockId = `${msgId}-${i}`;
      return (
        <div
          key={blockId}
          dir="ltr"
          className="my-2 rounded-xl overflow-hidden border border-slate-700/70 bg-[#070A10] text-slate-100"
        >
          <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-mono-tabular">Code</span>
            <button
              type="button"
              onClick={() => onCopyCode(blockId, raw)}
              className="flex items-center gap-1 hover:text-sky-400 transition-colors"
            >
              {copiedId === blockId ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-3 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
            <code>{raw.trim()}</code>
          </pre>
        </div>
      );
    }
    return (
      <span key={`${msgId}-t-${i}`} className="whitespace-pre-wrap">
        {part}
      </span>
    );
  });
};

export const ManonConsole: React.FC<ManonConsoleProps> = ({
  contacts,
  storiesCount,
  stealthConfig,
  latestScan,
  nextAutoScanAt,
  defenderState,
  memoryIsolationEnabled,
  voiceConfig,
  inputChannels,
  immuneState,
  developerControl,
  onUpdateVoiceConfig,
  onGrantReward,
  onRecordAttackerSignature,
  onSyncWeeklyIntel,
  onRunAutoPatchWorker,
  onRecordPenTestAudit,
  onToggleAppDisabled,
  onClearAllStoriesWithAudit,
  onToggleMemoryIsolation,
  onRunScan,
  onRunDeepDomSweep,
  onSimulateDomInjectionDrill,
  onSimulateHashTamperDrill,
  onTriggerProactiveObfuscation,
  onToggleDefenderMonitoring,
  onResetObfuscationShield,
  onToggleBanContact,
  onResetLockout,
  onPreviewBannedScreen,
  onClose,
  releaseConfig = null,
  clientBuild = 1,
  onPublishRelease,
  onVerifyAssetLinks,
  onApplyUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<
    "defender" | "chat" | "pentest" | "intel" | "codelab" | "audit" | "bans" | "dev" | "play"
  >("defender");
  const [defenderFeedback, setDefenderFeedback] = useState<string | null>(null);
  const [selectedAttack, setSelectedAttack] = useState<ManonAttackerMemory | null>(
    null
  );
  const [sandboxTesting, setSandboxTesting] = useState(false);
  const [sandboxTestResult, setSandboxTestResult] = useState<{
    passed: boolean;
    blockedCases: number;
    totalCases: number;
    strippedPatterns: string[];
    latencyMs: number;
    verdict: string;
    results: Array<{ probe: string; blocked: boolean; neutralizedSample: string }>;
  } | null>(null);
  const [disableReasonDraft, setDisableReasonDraft] = useState(
    developerControl.disabledReason
  );
  const [disableRecoveryMinutes, setDisableRecoveryMinutes] = useState<number>(
    developerControl.autoRecoveryMinutes ?? 30
  );
  const [confirmDisableStep, setConfirmDisableStep] = useState(false);
  const [confirmStoryWipeStep, setConfirmStoryWipeStep] = useState(false);
  const [devActionFeedback, setDevActionFeedback] = useState<string | null>(null);
  const [personaDraftId, setPersonaDraftId] = useState<ManonVoicePersonaId>(
    voiceConfig.personaId ?? "sage"
  );
  const [previewingPersonaId, setPreviewingPersonaId] =
    useState<ManonVoicePersonaId | null>(null);
  const [autoPatchLoading, setAutoPatchLoading] = useState(false);
  const [autoPatchNote, setAutoPatchNote] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ManonChatEntry[]>([
    {
      id: "mn-welcome",
      role: "model",
      text: "مرحباً بك في بوابة منون المناعية داخل نذير (LucidAbyss). أستلم منك المستندات والرسائل الصوتية والمحادثة المباشرة، وألتزم بالأخلاقيات العامة، وأتذكر كل مهاجم لأبني ضده أداة مضادة تلقائياً.",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [countdownText, setCountdownText] = useState("30:00");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Multimodal developer attachments & voice recording
  const [pendingDoc, setPendingDoc] = useState<{
    name: string;
    mimeType: string;
    sizeBytes: number;
    base64?: string;
    textContent?: string;
  } | null>(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [showVoicePanel, setShowVoicePanel] = useState(false);
  const [isSynthesizingId, setIsSynthesizingId] = useState<string | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const voiceTimerRef = useRef<number | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Weekly Intel Sync state
  const [intelTopic, setIntelTopic] = useState("");
  const [intelSyncing, setIntelSyncing] = useState(false);
  const [intelBriefing, setIntelBriefing] = useState<string | null>(null);

  // Ethical Pentest Lab state
  const [pentestTool, setPentestTool] = useState<PentestToolType>("headers_csp");
  const [pentestInput, setPentestInput] = useState("");
  const [ethicsConfirmed, setEthicsConfirmed] = useState(true);
  const [pentestLoading, setPentestLoading] = useState(false);
  const [pentestResult, setPentestResult] = useState<PentestToolResult | null>(null);

  // Code & Security Lab state
  const [labMode, setLabMode] = useState<CodeLabMode>("analyze");
  const [labLanguage, setLabLanguage] = useState("TypeScript / JavaScript");
  const [labInput, setLabInput] = useState("");
  const [labLoading, setLabLoading] = useState(false);
  const [labResult, setLabResult] = useState<CodeLabResult | null>(null);

  // Auto-run weekly update if 7 days have elapsed
  useEffect(() => {
    if (Date.now() >= immuneState.nextWeeklySyncAt && !intelSyncing) {
      setIntelSyncing(true);
      onSyncWeeklyIntel(memoryIsolationEnabled)
        .then((res) => {
          setIntelBriefing(
            `تحديث أسبوعي تلقائي: تمت إضافة ${res.itemsCount} مهارة وأداة مضادة (+${res.pointsAwarded} نقطة).`
          );
        })
        .catch(() => {})
        .finally(() => setIntelSyncing(false));
    }
  }, []);

  useEffect(() => {
    const updateTimer = () => {
      const diffSec = Math.max(0, Math.floor((nextAutoScanAt - Date.now()) / 1000));
      const m = Math.floor(diffSec / 60)
        .toString()
        .padStart(2, "0");
      const s = (diffSec % 60).toString().padStart(2, "0");
      setCountdownText(`${m}:${s}`);
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [nextAutoScanAt]);

  const handleCopyText = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const getRankLabel = (pts: number) => {
    if (pts >= 1000) return "جهاز مناعي فائق · الرتبة الرابعة";
    if (pts >= 500) return "درع تكيفي متقدم · الرتبة الثالثة";
    if (pts >= 250) return "حارس سيبراني · الرتبة الثانية";
    return "نواة دفاعية · الرتبة الأولى";
  };

  const runSandboxCountermeasureTest = async (attack: ManonAttackerMemory) => {
    setSandboxTesting(true);
    setSandboxTestResult(null);
    try {
      const { ok, data } = await cleanRoomFetch<{
        passed?: boolean;
        blockedCases?: number;
        totalCases?: number;
        strippedPatterns?: string[];
        latencyMs?: number;
        verdict?: string;
        results?: Array<{ probe: string; blocked: boolean; neutralizedSample: string }>;
        error?: string;
      }>(
        "/api/manon/sandbox-test",
        {
          attackVector: attack.vectorName,
          sampleSnippet: attack.sampleSnippet,
          countermeasureCode: attack.countermeasureCode,
        },
        true
      );
      if (!ok || !data.verdict) {
        throw new Error(data.error || "تعذر تشغيل اختبار البيئة المعزولة.");
      }
      setSandboxTestResult({
        passed: Boolean(data.passed),
        blockedCases: data.blockedCases ?? 0,
        totalCases: data.totalCases ?? 3,
        strippedPatterns: data.strippedPatterns ?? [],
        latencyMs: data.latencyMs ?? 12,
        verdict: data.verdict,
        results: data.results ?? [],
      });
      onGrantReward(
        `اختبار نجاح المضاد (${attack.countermeasureTitle}) في الغرفة النظيفة`,
        30,
        "task"
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "فشل اختبار المضاد في البيئة المعزولة."
      );
    } finally {
      setSandboxTesting(false);
    }
  };

  const speakManonText = async (msgId: string, text: string) => {
    setIsSynthesizingId(msgId);
    try {
      const { ok, data } = await cleanRoomFetch<{
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      }>(
        "/api/manon/tts",
        {
          text,
          voiceName: voiceConfig.voiceName,
          model: voiceConfig.model,
          tone: voiceConfig.tone,
          style: voiceConfig.style,
          pitch: voiceConfig.voicePitch,
        },
        memoryIsolationEnabled
      );
      if (!ok || !data.audioBase64) {
        throw new Error(data.error || "تعذر تشغيل الصوت.");
      }
      const dataUrl = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
      setChatHistory((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, audioReplyUrl: dataUrl } : m))
      );
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      const audio = new Audio(dataUrl);
      audio.playbackRate = voiceConfig.speechRate;
      audioPlayerRef.current = audio;
      await audio.play();
    } catch (err) {
      // Browser SpeechSynthesis fallback if Gemini audio unavailable
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(
          text.replace(/```[\s\S]*?```/g, "").slice(0, 400)
        );
        utter.lang = "ar-SA";
        utter.rate = voiceConfig.speechRate;
        utter.pitch = voiceConfig.voicePitch;
        window.speechSynthesis.speak(utter);
      } else {
        setErrorMsg(err instanceof Error ? err.message : "تعذر تشغيل صوت منون.");
      }
    } finally {
      setIsSynthesizingId(null);
    }
  };

  const previewConsolePersona = async (persona: ManonVoicePersonaSpec) => {
    setPersonaDraftId(persona.id);
    setPreviewingPersonaId(persona.id);
    try {
      const { ok, data } = await cleanRoomFetch<{
        audioBase64?: string;
        mimeType?: string;
      }>(
        "/api/manon/tts",
        {
          text: persona.sampleLine,
          voiceName: persona.voiceName,
          model: persona.model,
          tone: persona.tone,
          style: persona.style,
        },
        memoryIsolationEnabled
      );
      if (ok && data.audioBase64) {
        const audio = new Audio(
          `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`
        );
        audio.playbackRate = persona.speechRate;
        if (audioPlayerRef.current) audioPlayerRef.current.pause();
        audioPlayerRef.current = audio;
        await audio.play();
        return;
      }
      throw new Error("fallback");
    } catch {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(persona.sampleLine);
        utter.lang = "ar-SA";
        utter.rate = persona.speechRate;
        utter.pitch = persona.voicePitch;
        window.speechSynthesis.speak(utter);
      }
    } finally {
      setPreviewingPersonaId(null);
    }
  };

  const applyConsolePersona = (persona: ManonVoicePersonaSpec) => {
    setPersonaDraftId(persona.id);
    onUpdateVoiceConfig((v) => ({
      ...v,
      personaId: persona.id,
      voiceName: persona.voiceName,
      tone: persona.tone,
      style: persona.style,
      voicePitch: persona.voicePitch,
      speechRate: persona.speechRate,
      model: persona.model,
    }));
  };

  const handleDeveloperDocPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isTextReadable =
      file.type.startsWith("text/") ||
      /\.(txt|md|json|ts|tsx|js|jsx|py|sql|yml|yaml|xml|csv|env|sh)$/i.test(
        file.name
      );

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      if (isTextReadable) {
        setPendingDoc({
          name: file.name,
          mimeType: file.type || "text/plain",
          sizeBytes: file.size,
          textContent: reader.result,
        });
      } else {
        const base64 = reader.result.includes(",")
          ? reader.result.split(",")[1]
          : reader.result;
        setPendingDoc({
          name: file.name,
          mimeType: file.type || "application/pdf",
          sizeBytes: file.size,
          base64,
        });
      }
    };
    if (isTextReadable) reader.readAsText(file);
    else reader.readAsDataURL(file);
    e.target.value = "";
  };

  const sendMessageToManon = async (
    customText?: string,
    voicePayload?: { mimeType: string; base64: string; audioUrl: string; durationSec: number }
  ) => {
    const textToSend = (customText ?? input).trim();
    if (!textToSend && !pendingDoc && !voicePayload) return;
    if (isSending) return;

    setErrorMsg(null);
    const attachedDoc = pendingDoc;
    const userEntry: ManonChatEntry = {
      id: `u-${Date.now()}`,
      role: "user",
      text:
        textToSend ||
        (voicePayload
          ? `رسالة صوتية مباشرة (${voicePayload.durationSec} ثانية)`
          : `مستند مرفق للمراجعة: ${attachedDoc?.name}`),
      timestamp: Date.now(),
      attachment: voicePayload
        ? {
            name: `voice_${Date.now()}.webm`,
            mimeType: voicePayload.mimeType,
            sizeBytes: voicePayload.base64.length,
            kind: "audio",
            audioUrl: voicePayload.audioUrl,
            durationSec: voicePayload.durationSec,
          }
        : attachedDoc
        ? {
            name: attachedDoc.name,
            mimeType: attachedDoc.mimeType,
            sizeBytes: attachedDoc.sizeBytes,
            kind: "doc",
          }
        : undefined,
    };

    const nextHistory = [...chatHistory, userEntry];
    setChatHistory(nextHistory);
    if (!customText) setInput("");
    setPendingDoc(null);
    setIsSending(true);

    try {
      const telemetrySnapshot = {
        appName: "نذير (Nadhir)",
        disguiseMode: stealthConfig.disguise,
        rewardPoints: immuneState.rewardPoints,
        thwartedAttacks: immuneState.thwartedAttacksCount,
        rememberedAttackersCount: immuneState.attackerMemory.length,
        latestScanSummary: latestScan?.aiSummary ?? "لم يكتمل فحص يدوي بعد",
      };

      const stylePrompt = `نبرة ${voiceConfig.tone}، أسلوب ${voiceConfig.style}`;
      const isSimpleTextOnly = !attachedDoc && !voicePayload;

      if (isSimpleTextOnly) {
        const { ok, data } = await cleanRoomFetch<{
          reply?: string;
          timestamp?: number;
          error?: string;
        }>(
          "/api/manon/chat",
          {
            messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
            telemetrySnapshot,
          },
          memoryIsolationEnabled
        );
        if (!ok || !data.reply) {
          throw new Error(data.error || "تعذّر الاتصال بمحرك منون.");
        }
        const replyId = `m-${Date.now()}`;
        setChatHistory((prev) => [
          ...prev,
          {
            id: replyId,
            role: "model",
            text: data.reply!,
            timestamp: data.timestamp ?? Date.now(),
            ethicsApproved: true,
          },
        ]);
        onGrantReward("إنجاز استشارة وتحليل أمني للمطور", 25, "task");
        if (voiceConfig.autoSpeak || voiceConfig.liveConversation) {
          void speakManonText(replyId, data.reply!);
        }
      } else {
        const { ok, data } = await cleanRoomFetch<{
          reply?: string;
          transcript?: string;
          ethicsApproved?: boolean;
          timestamp?: number;
          error?: string;
        }>(
          "/api/manon/multimodal",
          {
            prompt: textToSend,
            history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            documentData: attachedDoc
              ? {
                  name: attachedDoc.name,
                  mimeType: attachedDoc.mimeType,
                  base64: attachedDoc.base64,
                  textContent: attachedDoc.textContent,
                }
              : undefined,
            audioData: voicePayload
              ? {
                  mimeType: voicePayload.mimeType,
                  base64: voicePayload.base64,
                  durationSec: voicePayload.durationSec,
                }
              : undefined,
            voiceStylePrompt: stylePrompt,
            telemetrySnapshot,
          },
          memoryIsolationEnabled
        );
        if (!ok || !data.reply) {
          throw new Error(data.error || "تعذرت معالجة المستند أو الرسالة الصوتية.");
        }
        const replyId = `m-${Date.now()}`;
        const combinedText = data.transcript
          ? `🎙️ (تفريغ صوتك: "${data.transcript}")\n\n${data.reply}`
          : data.reply;
        setChatHistory((prev) => [
          ...prev,
          {
            id: replyId,
            role: "model",
            text: combinedText,
            timestamp: data.timestamp ?? Date.now(),
            ethicsApproved: data.ethicsApproved ?? true,
          },
        ]);
        onGrantReward(
          attachedDoc
            ? `فحص وتحليل مستند المطور (${attachedDoc.name})`
            : "محادثة صوتية مباشرة وتفريغ أمني للمطور",
          30,
          "task"
        );
        if (voiceConfig.autoSpeak || voiceConfig.liveConversation || voicePayload) {
          void speakManonText(replyId, data.reply);
        }
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء الاتصال بمنون.");
    } finally {
      setIsSending(false);
    }
  };

  const startDeveloperVoiceCapture = async () => {
    setErrorMsg(null);
    setVoiceSeconds(0);
    setIsRecordingVoice(true);
    voiceChunksRef.current = [];
    voiceTimerRef.current = window.setInterval(() => {
      setVoiceSeconds((s) => s + 1);
    }, 1000);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("المتصفح لا يدعم التقاط الميكروفون.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) voiceChunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(voiceChunksRef.current, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(blob);
        const dur = Math.max(1, voiceSeconds);
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            const base64 = reader.result.split(",")[1] || "";
            void sendMessageToManon(input.trim() || undefined, {
              mimeType: "audio/webm",
              base64,
              audioUrl,
              durationSec: dur,
            });
          }
        };
        reader.readAsDataURL(blob);
      };
      rec.start();
    } catch (err) {
      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
      setIsRecordingVoice(false);
      setErrorMsg(
        err instanceof Error ? err.message : "تعذر تشغيل الميكروفون للتسجيل الصوتي."
      );
    }
  };

  const stopDeveloperVoiceCapture = () => {
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    setIsRecordingVoice(false);
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
      recorderRef.current = null;
    }
  };

  const handleRunEthicalPentest = async () => {
    if (!pentestInput.trim() || pentestLoading) return;
    setErrorMsg(null);
    setPentestLoading(true);
    try {
      const { ok, data } = await cleanRoomFetch<
        PentestToolResult & { error?: string; ethicsBlocked?: boolean }
      >(
        "/api/manon/pentest-tool",
        {
          toolType: pentestTool,
          targetInput: pentestInput,
          ethicsConfirmed,
        },
        memoryIsolationEnabled
      );

      if (!ok) {
        throw new Error(data.error || "تعذر إتمام الفحص الأخلاقي.");
      }

      setPentestResult(data as PentestToolResult);
      onGrantReward(
        `تشغيل أداة فحص أخلاقي وبناء مضاد (${data.countermeasureTitle})`,
        45,
        "skill"
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "فشل الفحص الأخلاقي.");
    } finally {
      setPentestLoading(false);
    }
  };

  const handleRunCodeLab = async () => {
    if (!labInput.trim() || labLoading) return;
    setErrorMsg(null);
    setLabLoading(true);
    try {
      const { ok, data } = await cleanRoomFetch<CodeLabResult & { error?: string }>(
        "/api/manon/code-lab",
        {
          mode: labMode,
          language: labLanguage,
          codeOrPrompt: labInput,
        },
        memoryIsolationEnabled
      );
      if (!ok) {
        throw new Error(data.error || "تعذر تنفيذ التحليل في مختبر منون.");
      }
      setLabResult(data as CodeLabResult);
      onGrantReward(`إتمام تحليل/توليد كود آمن (${labMode})`, 25, "task");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "فشل تشغيل المختبر.");
    } finally {
      setLabLoading(false);
    }
  };

  const handleManualScan = async () => {
    setErrorMsg(null);
    setIsScanning(true);
    try {
      await onRunScan("manual");
      onGrantReward("إتمام فحص أمني شامل للمنصة", 25, "task");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "فشل الفحص اليدوي.");
    } finally {
      setIsScanning(false);
    }
  };

  const riskBadgeStyle = (risk: string) => {
    const r = (risk || "").toLowerCase();
    if (r === "critical" || r === "high")
      return "bg-rose-500/15 text-rose-500 border-rose-500/30";
    if (r === "medium")
      return "bg-amber-500/15 text-amber-500 border-amber-500/30";
    if (r === "hardened" || r === "low")
      return "bg-emerald-500/15 text-emerald-500 border-emerald-500/30";
    return "bg-sky-500/15 text-sky-500 border-sky-500/30";
  };

  const daysUntilWeekly = Math.max(
    0,
    Math.ceil((immuneState.nextWeeklySyncAt - Date.now()) / (24 * 60 * 60 * 1000))
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-0 sm:p-5">
      <div className="w-full max-w-6xl h-[100dvh] sm:h-[90vh] sm:rounded-3xl bg-white dark:bg-[#0D1119] text-slate-900 dark:text-slate-100 border-0 sm:border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar with Immune Points & Rank */}
        <header className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-semibold">
                منون · الجهاز المناعي والذكاء السيبراني
              </h2>
              <p className="text-[11px] text-slate-400 font-mono-tabular">
                {getRankLabel(immuneState.rewardPoints)} · الفحص الدوري {countdownText} · تحديث الويب بعد{" "}
                {daysUntilWeekly} أيام
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-500 text-xs font-mono-tabular flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>{immuneState.rewardPoints} نقطة</span>
            </div>
            <div className="hidden sm:flex px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-xs font-medium items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>الأخلاقيات العامة {immuneState.ethicsComplianceScore}%</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5"
            >
              <X className="w-4 h-4" />
              <span>إغلاق</span>
            </button>
          </div>
        </header>

        {/* Sub-navigation Tabs */}
        <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: "defender", label: "المناعة والحارس (Defender)" },
            { id: "chat", label: "محادثة مباشرة · صوت ومستندات" },
            { id: "pentest", label: "محاكي الاختراق والأدوات الأخلاقية" },
            { id: "intel", label: "التحديث الأسبوعي و Auto-Patch" },
            { id: "codelab", label: "مختبر الكود والأمن" },
            { id: "audit", label: "فحص الاختراق" },
            { id: "bans", label: "إدارة الحظر" },
            { id: "dev", label: "تحكم المطور والتدقيق" },
            { id: "play", label: "جوجل بلاي والتحديثات" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? "bg-sky-600 text-white"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="mx-5 mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* TAB 1: REAL-TIME DEFENDER + IMMUNE MEMORY */}
        {activeTab === "defender" && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-1">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>مراقب DOM المستمر</span>
                  <Activity className="w-4 h-4 text-sky-500" />
                </div>
                <div className="text-sm font-semibold">
                  {defenderState.isMonitoring ? (
                    <span className="text-emerald-500 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4" />
                      نشط في الوقت الفعلي
                    </span>
                  ) : (
                    <span className="text-amber-500 flex items-center gap-1">
                      <ShieldAlert className="w-4 h-4" />
                      متوقف مؤقتاً
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  {defenderState.totalMutationsScanned} فحص عقدة DOM
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-1">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>التمويه الاستباقي</span>
                  <EyeOff className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-sm font-semibold">
                  {defenderState.obfuscationActive ? (
                    <span className="text-amber-500 flex items-center gap-1">
                      <KeyRound className="w-4 h-4" />
                      درع التمويه مفعّل
                    </span>
                  ) : (
                    <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <Shield className="w-4 h-4 text-sky-500" />
                      وضع الاستعداد الآمن
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  مفتاح الجلسة: {defenderState.obfuscationKeyId}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-1">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>ذاكرة المهاجمين المناعية</span>
                  <Award className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-lg font-semibold font-mono-tabular">
                  {immuneState.attackerMemory.length} بصمة محفوظة
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  {immuneState.thwartedAttacksCount} هجوم محبط بأدوات مضادة
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-1.5">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>مؤشر المناعة المكتسبة</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-lg font-semibold font-mono-tabular text-emerald-500">
                  {immuneState.immunityIndex}%
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${immuneState.immunityIndex}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  {defenderState.verifiedHashesCount} هاش موثق ·{" "}
                  {defenderState.blockedInjectionsCount + defenderState.tamperAttemptsCount} اعتراض
                </div>
              </div>
            </div>

            {/* Real-Time Immune Network Telemetry Chart (Recharts) */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121722] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold">
                    شاشة الرصد اللحظي لنشاط الشبكة والتصدي الذاتي
                  </h4>
                  <p className="text-xs text-slate-400">
                    متابعة لحظية لحزم الشبكة المفحوصة، التهديدات المرصودة، والهجمات المصدودة آلياً.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
                    نشاط الشبكة
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                    تهديدات مكتشفة
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    هجمات مصدودة
                  </span>
                </div>
              </div>

              <div dir="ltr" className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={immuneState.telemetrySeries}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="manonNetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="manonBlkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                    <XAxis
                      dataKey="timeLabel"
                      tick={{ fontSize: 10, fill: "#94a3b8" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#94a3b8" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#f8fafc",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="networkActivity"
                      name="نشاط الشبكة"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      fill="url(#manonNetGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="threatsDetected"
                      name="تهديدات مكتشفة"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="transparent"
                    />
                    <Area
                      type="monotone"
                      dataKey="attacksBlocked"
                      name="هجمات مصدودة"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#manonBlkGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {defenderState.obfuscationActive && (
              <div className="p-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    تم تفعيل التمويه الاستباقي وتدوير مفاتيح AES-256-GCM تلقائياً
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    السبب: {defenderState.obfuscationReason || "نشاط غير مصرح به في DOM"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onResetObfuscationShield();
                    setDefenderFeedback("تمت إعادة معايرة الجلسة وإيقاف وضع التمويه.");
                  }}
                  className="min-h-[38px] px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium whitespace-nowrap shrink-0"
                >
                  إعادة المعايرة ورفع التمويه
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121722]">
              <button
                type="button"
                onClick={() => {
                  const hits = onRunDeepDomSweep();
                  setDefenderFeedback(
                    hits > 0
                      ? `تم رصد وتحييد ${hits} عقدة مشبوهة وتفعيل التمويه الاستباقي.`
                      : "اكتمل مسح شجرة DOM بالكامل: البنية نظيفة وخالية من أي حقن."
                  );
                }}
                className="min-h-[38px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>مسح DOM شامل</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSimulateDomInjectionDrill();
                  const immuneRes = onRecordAttackerSignature({
                    signatureKey: "DOM_XSS_ONERROR_SCRIPT",
                    vectorName: "حقن وسم Script / معالج onerror",
                    sampleSnippet: '<img src="invalid://xss" onerror="probe">',
                    countermeasureTitle: "مضاد عزل DOM وحذف العقدة الفوري",
                    countermeasureCode:
                      "MutationObserver -> node.remove() + strip(on*) + AES Key Rotation",
                    severity: "critical",
                  });
                  setDefenderFeedback(
                    immuneRes.recognized
                      ? `الجهاز المناعي تعرّف فوراً على مهاجم متكرر وأطلق الأداة المضادة! (+${immuneRes.pointsAwarded} نقطة مكافأة)`
                      : `تم صد هجوم XSS وتسجيل بصمته في الذاكرة المناعية وبناء أداة مضادة! (+${immuneRes.pointsAwarded} نقطة مكافأة)`
                  );
                }}
                className="min-h-[38px] px-3.5 rounded-xl border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-medium whitespace-nowrap"
              >
                اختبار صد XSS + استجابة مناعية
              </button>

              <button
                type="button"
                onClick={async () => {
                  await onSimulateHashTamperDrill();
                  const immuneRes = onRecordAttackerSignature({
                    signatureKey: "OUTBOUND_SHA256_TAMPER",
                    vectorName: "تلاعب بنية الرسالة الصادرة (MITM Hash Mismatch)",
                    sampleSnippet: "[MODIFIED_PAYLOAD] != expected SHA-256",
                    countermeasureTitle: "بوابة رفض الإرسال وتدوير مفتاح الجلسة",
                    countermeasureCode:
                      "if (computedHash !== expectedHash) { blockDispatch(); rotateSessionAesKey(); }",
                    severity: "critical",
                  });
                  setDefenderFeedback(
                    immuneRes.recognized
                      ? `تعرّف الجهاز المناعي على متجه التلاعب بالهاش وأحبطه تلقائياً! (+${immuneRes.pointsAwarded} نقطة)`
                      : `تم إحباط محاولة التلاعب وبناء مضاد في الذاكرة المناعية! (+${immuneRes.pointsAwarded} نقطة)`
                  );
                }}
                className="min-h-[38px] px-3.5 rounded-xl border border-amber-500/40 text-amber-500 hover:bg-amber-500/10 text-xs font-medium whitespace-nowrap"
              >
                اختبار تلاعب الهاش + مضاد
              </button>

              <button
                type="button"
                onClick={() => {
                  if (defenderState.obfuscationActive) {
                    onResetObfuscationShield();
                  } else {
                    onTriggerProactiveObfuscation("تفعيل يدوي من لوحة الحارس");
                  }
                }}
                className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium whitespace-nowrap"
              >
                {defenderState.obfuscationActive ? "إيقاف التمويه" : "تفعيل التمويه"}
              </button>

              <button
                type="button"
                onClick={onToggleDefenderMonitoring}
                className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium whitespace-nowrap mr-auto"
              >
                {defenderState.isMonitoring ? "إيقاف المراقب" : "تشغيل المراقب"}
              </button>
            </div>

            {defenderFeedback && (
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs text-sky-600 dark:text-sky-300">
                {defenderFeedback}
              </div>
            )}

            {/* Interactive Clickable Attacker Memory & Countermeasures Log */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold">
                    سجل الهجمات التفاعلي والأدوات المضادة (انقر لعرض التفاصيل واختبار Sandbox)
                  </h4>
                  <p className="text-xs text-slate-400">
                    انقر على أي هجوم مصدود لمعاينة تفاصيل المضاد الدفاعي واختباره في بيئة معزولة.
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-amber-500 shrink-0">
                  {immuneState.attackerMemory.length} بصمة نشطة
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {immuneState.attackerMemory.map((mem) => (
                  <button
                    key={mem.id}
                    type="button"
                    onClick={() => {
                      setSandboxTestResult(null);
                      setSelectedAttack(mem);
                    }}
                    className="text-right p-3.5 rounded-2xl bg-white dark:bg-[#0D1119] border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-rose-500 truncate">
                        {mem.vectorName}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                        التكرار: {mem.hitCount} · الصد: {mem.autoBlockedCount}
                      </span>
                    </div>
                    <div
                      dir="ltr"
                      className="text-[11px] font-mono-tabular text-slate-400 truncate bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-lg"
                    >
                      {mem.sampleSnippet}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-emerald-500 font-medium truncate">
                        المضاد: {mem.countermeasureTitle}
                      </span>
                      <span className="text-[11px] text-sky-500 shrink-0 underline">
                        فحص واختبار Sandbox
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Room Sandbox Strip */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold flex items-center gap-2">
                    <span>طبقة عزل الذاكرة (Clean Room Sandbox)</span>
                    <span
                      className={`text-xs font-medium ${
                        memoryIsolationEnabled ? "text-emerald-500" : "text-slate-400"
                      }`}
                    >
                      {memoryIsolationEnabled
                        ? "· مفعّلة (JSON صارم + تجريد XSS)"
                        : "· متوقفة"}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      const testRes = await cleanRoomFetch<{
                        sanitizedText?: string;
                      }>(
                        "/api/zill/message-dispatch",
                        {
                          messageId: `CR-TEST-${Date.now()}`,
                          contactId: "c-sandbox",
                          kind: "text",
                          text: 'اختبار <script>alert(1)</script> <img src="x" onerror="x()"> رسالة سليمة',
                          e2eeHash: "SANDBOX-DRILL",
                        },
                        true
                      );
                      setDefenderFeedback(
                        `نجحت الغرفة النظيفة: تم تجريد ${
                          testRes.cleanRoomMeta?.strippedCount ?? 0
                        } نمط XSS. النتيجة: "${testRes.data?.sanitizedText ?? ""}"`
                      );
                    }}
                    className="min-h-[36px] px-3 rounded-xl border border-sky-500/40 text-sky-500 hover:bg-sky-500/10 text-xs font-medium"
                  >
                    اختبار الغرفة النظيفة
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMemoryIsolation}
                    className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium ${
                      memoryIsolationEnabled
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-200"
                    }`}
                  >
                    {memoryIsolationEnabled ? "عزل الذاكرة نشط" : "تفعيل عزل الذاكرة"}
                  </button>
                </div>
              </div>
              <div className="text-xs text-slate-400 font-mono-tabular">
                طلبات معزولة: {defenderState.sandboxProxiedCount} · أنماط XSS مزالة:{" "}
                {defenderState.sandboxStrippedCount}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DIRECT LIVE CHAT + DOCUMENTS + VOICE NOTES + VOICE MODEL CONFIG */}
        {activeTab === "chat" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Voice Persona & Live Direct Conversation Bar */}
            <div className="px-5 py-2.5 bg-slate-50/80 dark:bg-[#111622] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateVoiceConfig((v) => ({
                      ...v,
                      liveConversation: !v.liveConversation,
                      autoSpeak: !v.liveConversation ? true : v.autoSpeak,
                    }))
                  }
                  className={`min-h-[34px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    voiceConfig.liveConversation
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>
                    {voiceConfig.liveConversation
                      ? "المحادثة الصوتية المباشرة: مفعّلة"
                      : "تفعيل المحادثة المباشرة"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowVoicePanel((s) => !s)}
                  className="min-h-[34px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5"
                >
                  <Sliders className="w-3.5 h-3.5 text-sky-500" />
                  <span>
                    الصوت: {voiceConfig.voiceName} · {voiceConfig.tone} ·{" "}
                    {voiceConfig.style}
                  </span>
                </button>
              </div>

              <span className="text-[11px] text-slate-400">
                أرسل مستنداً (PDF/كود/نص) أو رسالة صوتية للتفاعل الفوري
              </span>
            </div>

            {showVoicePanel && (
              <div className="px-5 py-4 bg-slate-50 dark:bg-[#131926] border-b border-slate-200 dark:border-slate-800 space-y-4 text-xs max-h-72 overflow-y-auto">
                {/* Visual Voice Persona Selector with Audio Preview before Apply */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sky-500">
                      اختيار شخصية الصوت (معاينة صوتية قبل الاعتماد):
                    </span>
                    {(() => {
                      const draft =
                        MANON_VOICE_PERSONAS.find((p) => p.id === personaDraftId) ??
                        MANON_VOICE_PERSONAS[0];
                      return (
                        <button
                          type="button"
                          onClick={() => applyConsolePersona(draft)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                        >
                          اعتماد "{draft.title}"
                        </button>
                      );
                    })()}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                    {MANON_VOICE_PERSONAS.map((persona) => {
                      const committed = (voiceConfig.personaId ?? "sage") === persona.id;
                      const selected = personaDraftId === persona.id;
                      return (
                        <div
                          key={persona.id}
                          onClick={() => setPersonaDraftId(persona.id)}
                          className={`p-2.5 rounded-xl border cursor-pointer space-y-1.5 ${
                            committed
                              ? "border-emerald-500 bg-emerald-500/10"
                              : selected
                              ? "border-sky-500 bg-sky-500/10"
                              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold truncate">{persona.title}</span>
                            {committed && (
                              <span className="text-[10px] text-emerald-500 font-semibold">
                                ✓
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {persona.subtitle}
                          </div>
                          <div className="flex items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              disabled={previewingPersonaId === persona.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                void previewConsolePersona(persona);
                              }}
                              className="flex-1 py-1 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:text-sky-500 text-[10px] font-medium"
                            >
                              {previewingPersonaId === persona.id ? "..." : "معاينة"}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                applyConsolePersona(persona);
                              }}
                              className="py-1 px-2 rounded-lg bg-sky-600 text-white text-[10px] font-medium"
                            >
                              اعتماد
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">النموذج الصوتي (Voice)</label>
                    <select
                      value={voiceConfig.voiceName}
                      onChange={(e) =>
                        onUpdateVoiceConfig((v) => ({
                          ...v,
                          voiceName: e.target.value as ManonVoiceName,
                        }))
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <option value="Charon">Charon (عميق وموثوق)</option>
                      <option value="Fenrir">Fenrir (حازم وقوي)</option>
                      <option value="Kore">Kore (واضح ومتزن)</option>
                      <option value="Puck">Puck (سريع وحيوي)</option>
                      <option value="Zephyr">Zephyr (هادئ ولطيف)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">نبرة الصوت (Tone)</label>
                    <select
                      value={voiceConfig.tone}
                      onChange={(e) =>
                        onUpdateVoiceConfig((v) => ({
                          ...v,
                          tone: e.target.value as ManonVoiceTone,
                        }))
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <option value="firm">عميقة حازمة</option>
                      <option value="calm">هادئة متزنة</option>
                      <option value="energetic">حماسية سريعة</option>
                      <option value="forensic">تحليلية جنائية</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">الأسلوب (Style)</label>
                    <select
                      value={voiceConfig.style}
                      onChange={(e) =>
                        onUpdateVoiceConfig((v) => ({
                          ...v,
                          style: e.target.value as ManonVoiceStyle,
                        }))
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <option value="architect">مهندس معماري أمني</option>
                      <option value="mentor">مدرب تقني وأخلاقي</option>
                      <option value="analyst">محلل استخبارات تهديدات</option>
                      <option value="tactical">تكتيكي مختصر ومباشر</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>طبقة الصوت / اللون (Pitch)</span>
                      <span className="font-mono-tabular text-sky-500">
                        {voiceConfig.voicePitch.toFixed(2)}
                      </span>
                    </label>
                    <input
                      type="range"
                      min={0.7}
                      max={1.4}
                      step={0.05}
                      value={voiceConfig.voicePitch}
                      onChange={(e) =>
                        onUpdateVoiceConfig((v) => ({
                          ...v,
                          voicePitch: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-sky-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>نموذج وسرعة الإلقاء</span>
                      <span className="font-mono-tabular text-sky-500">
                        {voiceConfig.speechRate.toFixed(1)}x
                      </span>
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        value={voiceConfig.model}
                        onChange={(e) =>
                          onUpdateVoiceConfig((v) => ({
                            ...v,
                            model: e.target.value as ManonVoiceConfig["model"],
                          }))
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      >
                        <option value="gemini-3.8-flash-lite-tts">Flash Lite TTS</option>
                        <option value="gemini-3.8-flash-tts">Flash TTS متقدم</option>
                      </select>
                      <input
                        type="range"
                        min={0.8}
                        max={1.3}
                        step={0.1}
                        value={voiceConfig.speechRate}
                        onChange={(e) =>
                          onUpdateVoiceConfig((v) => ({
                            ...v,
                            speechRate: Number(e.target.value),
                          }))
                        }
                        className="w-20 accent-sky-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 flex flex-col justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateVoiceConfig((v) => ({ ...v, autoSpeak: !v.autoSpeak }))
                      }
                      className={`w-full py-2 px-3 rounded-xl font-medium ${
                        voiceConfig.autoSpeak
                          ? "bg-sky-600 text-white"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      {voiceConfig.autoSpeak ? "نطق الردود تلقائياً: مفعّل" : "نطق تلقائي: متوقف"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {chatHistory.map((entry) => (
                <div
                  key={entry.id}
                  className={`flex ${
                    entry.role === "user" ? "justify-start" : "justify-end"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                      entry.role === "user"
                        ? "bg-sky-600 text-white"
                        : "bg-slate-100 dark:bg-[#151B26] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {entry.attachment && (
                      <div className="p-2 rounded-xl bg-black/15 flex items-center gap-2 text-xs">
                        {entry.attachment.kind === "audio" ? (
                          <>
                            <Mic className="w-3.5 h-3.5 shrink-0" />
                            {entry.attachment.audioUrl ? (
                              <audio
                                src={entry.attachment.audioUrl}
                                controls
                                className="h-7 max-w-[210px]"
                              />
                            ) : (
                              <span>رسالة صوتية ({entry.attachment.durationSec}ث)</span>
                            )}
                          </>
                        ) : (
                          <>
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{entry.attachment.name}</span>
                          </>
                        )}
                      </div>
                    )}

                    <div>
                      {renderFormattedMessage(entry.text, copiedId, handleCopyText, entry.id)}
                    </div>

                    {entry.role === "model" && (
                      <div className="pt-1 flex items-center justify-between gap-2 border-t border-slate-200/50 dark:border-slate-800 text-[11px]">
                        <button
                          type="button"
                          disabled={isSynthesizingId === entry.id}
                          onClick={() => speakManonText(entry.id, entry.text)}
                          className="text-sky-500 hover:underline flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>
                            {isSynthesizingId === entry.id
                              ? "جارٍ توليد صوت منون..."
                              : `استماع بصوت منون (${voiceConfig.voiceName})`}
                          </span>
                        </button>
                        {entry.audioReplyUrl && (
                          <audio
                            src={entry.audioReplyUrl}
                            controls
                            className="h-6 max-w-[160px]"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isSending && (
                <div className="flex justify-end">
                  <div className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-[#151B26] text-xs text-slate-400">
                    منون يحلل المستند / الرسالة الصوتية ويفحص التطابق الأخلاقي...
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              {/* Touch Quick-Action Commands */}
              {(!inputChannels || inputChannels.touchEnabled) && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {[
                    "لخّص مؤشر المناعة الحالي وأهم التهديدات المصدودة",
                    "افحص ثغرات ترويسات HTTP واقتراح CSP صارم",
                    "قدّم تقريراً عن أحدث التغييرات في سياسات الأمن السيبراني",
                    "صمّم مضاداً برمجياً ضد حقن XSS في واجهات الويب",
                  ].map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      disabled={isSending}
                      onClick={() => void sendMessageToManon(cmd)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-sky-500/15 hover:text-sky-500 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              )}

              {voiceConfig.liveConversation && (!inputChannels || inputChannels.voiceEnabled) && (
                <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-xs">
                  <span className="text-emerald-500 font-medium">
                    وضع الحوار الصوتي المستمر نشط — انقر للمبادرة بالتحدث
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      isRecordingVoice
                        ? stopDeveloperVoiceCapture()
                        : startDeveloperVoiceCapture()
                    }
                    className={`min-h-[34px] px-3 rounded-xl text-white text-xs font-medium flex items-center gap-1.5 ${
                      isRecordingVoice
                        ? "bg-rose-600"
                        : "bg-emerald-600 hover:bg-emerald-500"
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>
                      {isRecordingVoice
                        ? `إيقاف وإرسال (${voiceSeconds}s)`
                        : "تحدث الآن (دور مباشر)"}
                    </span>
                  </button>
                </div>
              )}

              {pendingDoc && (
                <div className="px-3 py-2 rounded-xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-sky-500 shrink-0" />
                    <span className="truncate font-medium">{pendingDoc.name}</span>
                    <span className="text-slate-400 font-mono-tabular">
                      ({(pendingDoc.sizeBytes / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingDoc(null)}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessageToManon();
                }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  title="إرسال مستند أو ملف PDF/كود إلى منون"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center shrink-0"
                >
                  <Paperclip className="w-4 h-4 text-sky-500" />
                </button>

                {(!inputChannels || inputChannels.voiceEnabled) &&
                  (isRecordingVoice ? (
                    <button
                      type="button"
                      onClick={stopDeveloperVoiceCapture}
                      className="min-h-[44px] px-4 rounded-xl bg-rose-600 text-white text-xs font-medium flex items-center gap-1.5 shrink-0 font-mono-tabular"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>إرسال صوت ({voiceSeconds}s)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startDeveloperVoiceCapture}
                      title="إرسال رسالة صوتية مباشرة لمنون"
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center shrink-0"
                    >
                      <Mic className="w-4 h-4 text-emerald-500" />
                    </button>
                  ))}

                <input
                  type="text"
                  disabled={Boolean(inputChannels && !inputChannels.textEnabled)}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    inputChannels && !inputChannels.textEnabled
                      ? "القناة النصية معطلة من إعدادات منون..."
                      : "تحدث مع منون مباشرة، أو أرفق مستنداً / تسجيلاً صوتياً..."
                  }
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-sky-500 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={
                    isSending ||
                    (Boolean(inputChannels && !inputChannels.textEnabled) && !pendingDoc) ||
                    (!input.trim() && !pendingDoc)
                  }
                  className="min-h-[44px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-medium flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال</span>
                </button>
              </form>

              <input
                ref={docInputRef}
                type="file"
                accept=".pdf,.txt,.md,.json,.ts,.tsx,.js,.py,.sql,.csv,image/*,application/pdf"
                className="hidden"
                onChange={handleDeveloperDocPick}
              />
            </div>
          </div>
        )}

        {/* TAB 3: ETHICAL PENTEST SIMULATOR & COUNTERMEASURES */}
        {activeTab === "pentest" && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <ManonPenTestSimulator
              ethicsConfirmed={ethicsConfirmed}
              memoryIsolationEnabled={memoryIsolationEnabled}
              onRecordAudit={(result) => onRecordPenTestAudit?.(result)}
              onSaveCountermeasureToMemory={(params) => {
                onRecordAttackerSignature(params);
                setDefenderFeedback(
                  "تم حفظ التوقيع والـ Auto-Patch في ذاكرة الجهاز المناعي (+120 نقطة)."
                );
              }}
            />

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  ميثاق الأخلاقيات العامة الصارم
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  جميع أدوات الفحص والاختراق في منون مصممة حصراً لاكتشاف الثغرات في أنظمتك المصرح بها، وتوليد أدوات مضادة دفاعية دون الإضرار بالغير.
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ethicsConfirmed}
                  onChange={(e) => setEthicsConfirmed(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-600"
                />
                <span>أتعهد بالالتزام بالأخلاقيات العامة</span>
              </label>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                {
                  id: "headers_csp",
                  title: "فحص CSP و ترويسات HTTP",
                  sub: "اكتشاف ثغرات الترويسات وبناء السياسة",
                },
                {
                  id: "payload_probe",
                  title: "مختبر حمولات XSS / SQLi",
                  sub: "اختبار معزول وبناء مرشحات مضادة",
                },
                {
                  id: "port_surface",
                  title: "تحليل سطح الهجوم والمنافذ",
                  sub: "فحص الخدمات وتوليد قواعد Firewall",
                },
                {
                  id: "countermeasure_builder",
                  title: "مصنع الأدوات المضادة",
                  sub: "توليد أداة صد فورية ضد متجه هجوم",
                },
              ].map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setPentestTool(tool.id as PentestToolType)}
                  className={`p-3 rounded-2xl border text-right transition-colors ${
                    pentestTool === tool.id
                      ? "border-sky-500 bg-sky-500/10 text-sky-500"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="text-xs font-semibold">{tool.title}</div>
                  <div className="text-[11px] text-slate-400 mt-1">{tool.sub}</div>
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              <textarea
                rows={4}
                dir="auto"
                value={pentestInput}
                onChange={(e) => setPentestInput(e.target.value)}
                placeholder="أدخل الترويسات، رابط النظام المصرح بفحصه، أو وصف متجه الهجوم المراد بناء أداة مضادة له..."
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-[#070A10] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-mono-tabular focus:outline-none focus:border-sky-500"
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    setPentestInput(
                      "Content-Security-Policy مفقودة مع X-Frame-Options غائبة ونقطة API تقبل مدخلات HTML غير معقمة"
                    )
                  }
                  className="text-xs text-sky-500 hover:underline"
                >
                  تعبئة سيناريو فحص أخلاقي جاهز
                </button>
                <button
                  type="button"
                  disabled={pentestLoading || !pentestInput.trim()}
                  onClick={handleRunEthicalPentest}
                  className="min-h-[40px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-2"
                >
                  <Swords className="w-4 h-4" />
                  <span>
                    {pentestLoading ? "جارٍ التحليل وبناء الأداة المضادة..." : "تشغيل الفحص الأخلاقي"}
                  </span>
                </button>
              </div>
            </div>

            {pentestResult && (
              <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-emerald-500">
                    التحقق الأخلاقي: {pentestResult.ethicsVerdict}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onRecordAttackerSignature({
                        signatureKey: `PENTEST_${pentestTool.toUpperCase()}_${pentestResult.timestamp}`,
                        vectorName: pentestResult.countermeasureTitle,
                        sampleSnippet: pentestInput.slice(0, 70),
                        countermeasureTitle: pentestResult.countermeasureTitle,
                        countermeasureCode: pentestResult.countermeasureCode.slice(0, 120),
                        severity: pentestResult.riskScore >= 7 ? "critical" : "high",
                      });
                      setDefenderFeedback(
                        "تم حفظ الأداة المضادة وبصمة التهديد في ذاكرة الجهاز المناعي (+120 نقطة)."
                      );
                      setActiveTab("defender");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-medium"
                  >
                    حفظ الأداة المضادة بالذاكرة المناعية (+120 نقطة)
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121722] border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-semibold">
                    نتائج الفحص (درجة الخطورة: {pentestResult.riskScore}/10)
                  </div>
                  <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-300">
                    {pentestResult.findings.map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                </div>

                <div
                  dir="ltr"
                  className="rounded-2xl overflow-hidden border border-slate-800 bg-[#070A10] text-slate-100"
                >
                  <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span>{pentestResult.countermeasureTitle}</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText("pentest-code", pentestResult.countermeasureCode)
                      }
                      className="text-sky-400"
                    >
                      {copiedId === "pentest-code" ? "تم النسخ" : "نسخ المضاد"}
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
                    <code>{pentestResult.countermeasureCode}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: WEEKLY WEB & GITHUB THREAT INTEL + REWARDS LEDGER */}
        {activeTab === "intel" && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-semibold flex items-center gap-2">
                  <Globe className="w-4 h-4 text-sky-500" />
                  <span>التحديث الأسبوعي التلقائي من الويب و GitHub</span>
                </div>
                <p className="text-xs text-slate-400 font-mono-tabular">
                  آخر تحديث:{" "}
                  {new Date(immuneState.lastWeeklySyncAt).toLocaleDateString("ar-SA")} ·
                  التحديث القادم خلال {daysUntilWeekly} أيام · المهارات المكتسبة:{" "}
                  {immuneState.learnedSkillsCount}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={intelTopic}
                  onChange={(e) => setIntelTopic(e.target.value)}
                  placeholder="موضوع محدد (مثال: XSS, WAF, API)..."
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  disabled={intelSyncing}
                  onClick={async () => {
                    setErrorMsg(null);
                    setIntelSyncing(true);
                    try {
                      const res = await onSyncWeeklyIntel(
                        memoryIsolationEnabled,
                        intelTopic
                      );
                      setIntelBriefing(
                        `${res.briefing} (اكتسب منون ${res.itemsCount} مهارة وأداة مضادة جديدة وحصل على +${res.pointsAwarded} نقطة مكافأة!)`
                      );
                    } catch (err) {
                      setErrorMsg(
                        err instanceof Error ? err.message : "فشلت المزامنة الأسبوعية."
                      );
                    } finally {
                      setIntelSyncing(false);
                    }
                  }}
                  className="min-h-[38px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${intelSyncing ? "animate-spin" : ""}`} />
                  <span>{intelSyncing ? "جارٍ المزامنة..." : "مزامنة الآن"}</span>
                </button>
              </div>
            </div>

            {intelBriefing && (
              <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25 text-xs leading-relaxed">
                {intelBriefing}
              </div>
            )}

            {/* Continuous Learning + GitHub Auto-Patch Worker Box */}
            {onRunAutoPatchWorker && (
              <div className="p-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold flex items-center gap-2 text-emerald-500">
                      <Code2 className="w-4 h-4" />
                      <span>التعلم المستمر ومقارنة GitHub + الإصلاح الذاتي (Auto-Patch)</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      مقارنة الشيفرات الحالية مع أحدث توصيات GitHub وتطبيق ترقيع تلقائي موثّق في سجل تدقيق المطور.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={autoPatchLoading}
                    onClick={async () => {
                      setAutoPatchLoading(true);
                      setAutoPatchNote(null);
                      try {
                        const r = await onRunAutoPatchWorker({
                          comparisonMode: "weekly_github",
                          memoryIsolation: memoryIsolationEnabled,
                        });
                        setAutoPatchNote(
                          `تم فحص ${r.patch.targetModule} وتطبيق Auto-Patch: ${r.patch.issueFound}`
                        );
                      } catch (err) {
                        setErrorMsg(
                          err instanceof Error ? err.message : "فشل محرك الإصلاح الذاتي."
                        );
                      } finally {
                        setAutoPatchLoading(false);
                      }
                    }}
                    className="min-h-[38px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium shrink-0"
                  >
                    {autoPatchLoading ? "جارٍ مقارنة GitHub..." : "تشغيل مقارنة GitHub و Auto-Patch"}
                  </button>
                </div>
                {autoPatchNote && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs">
                    {autoPatchNote}
                  </div>
                )}
              </div>
            )}

            {/* Discovered Offensive Tools + Built Countermeasures */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {immuneState.intelItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121722] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-semibold truncate">{item.title}</div>
                      <div className="text-[11px] font-mono-tabular flex items-center gap-1.5 flex-wrap">
                        <span
                          className={
                            item.source === "Tech Policy" ||
                            item.category === "policy_news"
                              ? "text-amber-500 font-semibold"
                              : item.source === "GitHub"
                              ? "text-sky-500 font-semibold"
                              : "text-emerald-500 font-semibold"
                          }
                        >
                          {item.source === "Tech Policy" ||
                          item.category === "policy_news"
                            ? "أخبار سياسية-تقنية"
                            : item.source}
                        </span>
                        {item.stars ? (
                          <span className="text-slate-400">· ★ {item.stars}</span>
                        ) : null}
                      </div>
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-sky-500 shrink-0"
                      title="فتح المصدر"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-xs text-rose-500/90 leading-relaxed">
                    التهديد/الأداة: {item.threatSummary}
                  </p>
                  <p className="text-xs text-emerald-500 leading-relaxed">
                    الأداة المضادة: {item.countermeasureSummary}
                  </p>
                  {item.countermeasureRule && (
                    <div
                      dir="ltr"
                      className="p-2 rounded-xl bg-[#070A10] text-[11px] font-mono-tabular text-sky-300 overflow-x-auto"
                    >
                      {item.countermeasureRule}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {immuneState.groundingSources.length > 0 && (
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-400">
                  مصادر الويب الموثقة (Google Search Grounding)
                </div>
                <div className="flex flex-wrap gap-2">
                  {immuneState.groundingSources.map((src, i) => (
                    <a
                      key={i}
                      href={src.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-sky-500 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span className="max-w-[200px] truncate">{src.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Reward Points Ledger */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">سجل المكافآت والنقاط المكتسبة</h4>
                <span className="text-xs font-mono-tabular text-amber-500">
                  الإجمالي: {immuneState.rewardPoints} نقطة
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                {immuneState.rewardLog.slice(0, 12).map((rw) => (
                  <div
                    key={rw.id}
                    className="p-3.5 flex items-center justify-between gap-3 text-xs bg-white dark:bg-[#111622]"
                  >
                    <div>
                      <div className="font-medium">{rw.reason}</div>
                      <div className="text-[11px] text-slate-400 font-mono-tabular">
                        {new Date(rw.timestamp).toLocaleTimeString("ar-SA")} ·{" "}
                        {rw.category === "defense_major"
                          ? "مكافأة كبرى (صد وهندسة مضاد)"
                          : rw.category === "skill"
                          ? "تعلم مهارة أمنية"
                          : "تنفيذ مهمة صحيحة"}
                      </div>
                    </div>
                    <span className="font-mono-tabular font-semibold text-amber-500 shrink-0">
                      +{rw.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CODE & SECURITY LAB */}
        {activeTab === "codelab" && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(
                [
                  { id: "analyze", title: "تحليل الكود (SAST)", sub: "كشف الثغرات وتصحيحها", icon: Code2 },
                  { id: "generate", title: "كتابة كود آمن", sub: "توليد وحدات محصنة", icon: Sparkles },
                  { id: "defend", title: "تحصين دفاعي (Blue)", sub: "WAF · CSP · عزل", icon: Shield },
                  { id: "pentest", title: "اختبار اختراق (Red)", sub: "نمذجة التهديد", icon: Swords },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLabMode(m.id)}
                    className={`p-3 rounded-2xl border text-right transition-all ${
                      labMode === m.id
                        ? "border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-semibold">{m.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{m.sub}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CODE_LAB_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setLabMode(preset.mode);
                      setLabLanguage(preset.language);
                      setLabInput(preset.content);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-[11px] whitespace-nowrap shrink-0"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <select
                value={labLanguage}
                onChange={(e) => setLabLanguage(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shrink-0"
              >
                {["TypeScript / JavaScript", "Python", "Bash / Linux", "SQL", "Go / Rust", "عام"].map(
                  (lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="space-y-2">
              <textarea
                rows={5}
                dir="auto"
                value={labInput}
                onChange={(e) => setLabInput(e.target.value)}
                placeholder="الصق الكود أو اكتب المطلوب تحليله أو توليده..."
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-[#070A10] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-mono-tabular focus:outline-none focus:border-sky-500"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={labLoading || !labInput.trim()}
                  onClick={handleRunCodeLab}
                  className="min-h-[40px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>{labLoading ? "جارٍ التحليل..." : "تشغيل مختبر منون (+25 نقطة)"}</span>
                </button>
              </div>
            </div>

            {labResult && (
              <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span
                  className={`inline-block px-3 py-1 rounded-lg border text-xs font-mono-tabular uppercase ${riskBadgeStyle(
                    labResult.riskLevel
                  )}`}
                >
                  {labResult.riskLevel}
                </span>
                <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sm">
                  {labResult.summary}
                </div>
                {labResult.codeBlock && (
                  <div
                    dir="ltr"
                    className="rounded-2xl overflow-hidden border border-slate-800 bg-[#070A10] text-slate-100"
                  >
                    <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <span>{labResult.language}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText("lab-code", labResult.codeBlock)}
                        className="text-sky-400"
                      >
                        {copiedId === "lab-code" ? "تم النسخ" : "نسخ الكود"}
                      </button>
                    </div>
                    <pre className="p-4 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
                      <code>{labResult.codeBlock}</code>
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: AUDIT */}
        {activeTab === "audit" && (
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <h3 className="font-display font-semibold text-base">
                  فحص سلامة المنصة ومحاكاة الاختراق
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  يفحص منون المرفقات وبوابات التشفير والقفل الصامت.
                </p>
              </div>
              <button
                type="button"
                disabled={isScanning}
                onClick={handleManualScan}
                className="min-h-[42px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4" />
                <span>{isScanning ? "جارٍ الفحص..." : "تشغيل فحص شامل الآن"}</span>
              </button>
            </div>

            {latestScan && (
              <div className="space-y-4">
                {latestScan.aiSummary && (
                  <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sm">
                    {latestScan.aiSummary}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {latestScan.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121722] space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{chk.category}</span>
                        <span className="text-xs text-emerald-500">{chk.status}</span>
                      </div>
                      <p className="text-xs text-slate-400">{chk.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">سجل محاولات الدخول الصامت</h4>
                <button
                  type="button"
                  onClick={onResetLockout}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 flex items-center gap-1.5"
                >
                  <LockOpen className="w-3.5 h-3.5" />
                  <span>تصفير عداد القفل</span>
                </button>
              </div>
              {stealthConfig.intrusionLogs.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                  لم يتم تسجيل أي محاولات اختراق حتى الآن.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-400">
                      <tr>
                        <th className="py-2.5 px-4">الوقت</th>
                        <th className="py-2.5 px-4">الواجهة</th>
                        <th className="py-2.5 px-4">الإدخال</th>
                        <th className="py-2.5 px-4">النتيجة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-tabular">
                      {stealthConfig.intrusionLogs.slice(0, 12).map((log) => (
                        <tr key={log.id}>
                          <td className="py-2.5 px-4">
                            {new Date(log.timestamp).toLocaleTimeString("ar-SA")}
                          </td>
                          <td className="py-2.5 px-4">{log.disguise}</td>
                          <td className="py-2.5 px-4">{log.enteredHint}</td>
                          <td className="py-2.5 px-4">{log.result}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: BANS */}
        {activeTab === "bans" && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                عند حظر أي حساب مسيء، يتوقف وصوله للخدمة وتظهر له شاشة المشكلة الفنية.
              </div>
              <button
                type="button"
                onClick={onPreviewBannedScreen}
                className="min-h-[38px] px-4 rounded-xl bg-amber-500/15 text-amber-500 text-xs font-medium flex items-center gap-1.5 shrink-0"
              >
                <Eye className="w-4 h-4" />
                <span>معاينة شاشة المحظورين</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-4 flex items-center justify-between gap-4 bg-white dark:bg-[#111622]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={contact.avatar}
                      alt={contact.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{contact.name}</div>
                      <div className="text-xs text-slate-400 font-mono-tabular">
                        {contact.username}
                        {contact.isBanned ? " · محظور" : " · نشط"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBanContact(contact.id)}
                    className={`min-h-[38px] px-4 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                      contact.isBanned
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-rose-500/15 text-rose-500"
                    }`}
                  >
                    {contact.isBanned ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>رفع الحظر</span>
                      </>
                    ) : (
                      <>
                        <Ban className="w-3.5 h-3.5" />
                        <span>حظر</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: EXCLUSIVE DEVELOPER CONTROLS, STORY WIPE & AUDIT LOG */}
        {activeTab === "dev" && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Temporary App Disable Control with Double Confirmation & Auto-Recovery Timer */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm font-semibold flex items-center gap-2">
                    <Power
                      className={`w-4 h-4 ${
                        developerControl.isAppTemporarilyDisabled
                          ? "text-rose-500"
                          : "text-emerald-500"
                      }`}
                    />
                    <span>الإيقاف المؤقت الحصري للتطبيق (وضع الصيانة الإداري)</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    يتطلب تأكيداً مزدوجاً ويدعم مؤقت استرداد تلقائي لإعادة تفعيل التطبيق تلقائياً بعد انتهاء الصيانة.
                  </p>
                </div>

                {developerControl.isAppTemporarilyDisabled ? (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleAppDisabled(false, disableReasonDraft, 0);
                      setConfirmDisableStep(false);
                      setDevActionFeedback("تمت إعادة تشغيل الوصول الطبيعي للتطبيق بنجاح.");
                    }}
                    className="min-h-[42px] px-4 rounded-xl text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>إلغاء الإيقاف وإعادة التفعيل</span>
                  </button>
                ) : !confirmDisableStep ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDisableStep(true)}
                    className="min-h-[42px] px-4 rounded-xl text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 bg-rose-600 hover:bg-rose-500 text-white"
                  >
                    <ShieldOff className="w-4 h-4" />
                    <span>إيقاف التطبيق مؤقتاً</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleAppDisabled(true, disableReasonDraft, disableRecoveryMinutes);
                        setConfirmDisableStep(false);
                        setDevActionFeedback(
                          `تم تفعيل الإيقاف المؤقت للتطبيق (${
                            disableRecoveryMinutes > 0
                              ? `استرداد تلقائي بعد ${disableRecoveryMinutes} دقيقة`
                              : "تفعيل يدوي"
                          }) وتوثيقه بسجل التدقيق.`
                        );
                      }}
                      className="min-h-[40px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold"
                    >
                      تأكيد الإيقاف النهائي
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDisableStep(false)}
                      className="min-h-[40px] px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs"
                    >
                      إلغاء
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs text-slate-400">
                    رسالة سبب الإيقاف التي تظهر أثناء وضع الصيانة:
                  </label>
                  <input
                    type="text"
                    value={disableReasonDraft}
                    onChange={(e) => setDisableReasonDraft(e.target.value)}
                    placeholder="مثال: جاري تطبيق تحديث أمني ومناعي للنظام..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">مؤقت الاسترداد التلقائي:</label>
                  <select
                    value={disableRecoveryMinutes}
                    onChange={(e) => setDisableRecoveryMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <option value={15}>تفعيل تلقائي بعد 15 دقيقة</option>
                    <option value={30}>تفعيل تلقائي بعد 30 دقيقة</option>
                    <option value={60}>تفعيل تلقائي بعد 60 دقيقة</option>
                    <option value={0}>يدوي (بدون مؤقت)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Delete All Stories & Viewing Data with Double Confirmation */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-semibold flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  <span>إدارة الحالات وبيانات المشاهدة</span>
                </div>
                <p className="text-xs text-slate-400">
                  حذف ومحو جميع الحالات المنشورة وسجلات مشاهدتها من التطبيق فوراً (الحالات الحالية:{" "}
                  <span className="font-mono-tabular font-semibold text-slate-200">
                    {storiesCount}
                  </span>
                  ).
                </p>
              </div>
              {!confirmStoryWipeStep ? (
                <button
                  type="button"
                  disabled={storiesCount === 0}
                  onClick={() => setConfirmStoryWipeStep(true)}
                  className="min-h-[42px] px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-40 text-rose-500 text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>حذف جميع الحالات وسجلات المشاهدة</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllStoriesWithAudit();
                      setConfirmStoryWipeStep(false);
                      setDevActionFeedback(
                        "تم حذف جميع الحالات وبيانات المشاهدة بالكامل وتوثيق الإجراء في سجل التدقيق."
                      );
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    تأكيد المسح النهائي
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmStoryWipeStep(false)}
                    className="min-h-[40px] px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs"
                  >
                    إلغاء
                  </button>
                </div>
              )}
            </div>

            {devActionFeedback && (
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 text-xs text-sky-500">
                {devActionFeedback}
              </div>
            )}

            {/* Developer Audit Log */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-sky-500" />
                  <h4 className="text-sm font-semibold">سجل التدقيق الإداري للمطور</h4>
                </div>
                <span className="text-xs font-mono-tabular text-slate-400">
                  {developerControl.auditLog.length} سجل
                </span>
              </div>

              {developerControl.auditLog.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                  لم تُنفّذ أي إجراءات إدارية بعد (مثل حذف الحالات، الإيقاف المؤقت، أو عمليات Auto-Patch).
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  {developerControl.auditLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3.5 bg-white dark:bg-[#111622] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="font-semibold flex items-center gap-2">
                          <span
                            className={
                              entry.action === "stories_cleared"
                                ? "text-amber-500"
                                : entry.action === "app_disabled"
                                ? "text-rose-500"
                                : entry.action === "auto_patch"
                                ? "text-sky-500"
                                : entry.action === "pentest_sim"
                                ? "text-purple-400"
                                : "text-emerald-500"
                            }
                          >
                            {entry.action === "stories_cleared"
                              ? "مسح الحالات والبيانات"
                              : entry.action === "app_disabled"
                              ? "إيقاف مؤقت للتطبيق"
                              : entry.action === "auto_patch"
                              ? "إصلاح ذاتي (Auto-Patch · GitHub)"
                              : entry.action === "pentest_sim"
                              ? "محاكاة اختراق (Pen-Test)"
                              : "تفعيل التطبيق"}
                          </span>
                          <span className="text-slate-400 font-normal">
                            · {entry.actor}
                          </span>
                        </div>
                        <p className="text-slate-400">{entry.detail}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono-tabular shrink-0">
                        {new Date(entry.timestamp).toLocaleString("ar-SA")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 9: GOOGLE PLAY PUBLISHING (TWA) & LIVE REMOTE UPDATES */}
        {activeTab === "play" && onPublishRelease && onVerifyAssetLinks && onApplyUpdate && (
          <PlayPublishAndUpdatesTab
            release={releaseConfig}
            clientBuild={clientBuild}
            stealthConfig={stealthConfig}
            onPublishRelease={onPublishRelease}
            onVerifyAssetLinks={onVerifyAssetLinks}
            onApplyUpdate={onApplyUpdate}
          />
        )}
      </div>

      {/* Interactive Attack & Countermeasure Details + Sandbox Simulator Modal */}
      {selectedAttack && (
        <div
          onClick={() => setSelectedAttack(null)}
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-700 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono-tabular text-rose-500">
                  {selectedAttack.signatureKey} · خطورة: {selectedAttack.severity}
                </div>
                <h3 className="font-display text-base font-semibold mt-0.5">
                  {selectedAttack.vectorName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAttack(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-400">محاولات مرصودة</div>
                <div className="font-mono-tabular text-sm font-semibold mt-0.5">
                  {selectedAttack.hitCount}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-400">إحباط تلقائي بالمضاد</div>
                <div className="font-mono-tabular text-sm font-semibold text-emerald-500 mt-0.5">
                  {selectedAttack.autoBlockedCount}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-400">
                نموذج الحمولة الهجومية المكتشفة:
              </div>
              <div
                dir="ltr"
                className="p-3 rounded-xl bg-[#070A10] text-rose-300 text-xs font-mono-tabular overflow-x-auto"
              >
                {selectedAttack.sampleSnippet}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-500">
                  الأداة الدفاعية المفعّلة: {selectedAttack.countermeasureTitle}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText("modal-cm", selectedAttack.countermeasureCode)
                  }
                  className="text-sky-500 hover:underline"
                >
                  {copiedId === "modal-cm" ? "تم النسخ" : "نسخ القاعدة"}
                </button>
              </div>
              <div
                dir="ltr"
                className="p-3 rounded-xl bg-[#070A10] text-sky-300 text-xs font-mono-tabular overflow-x-auto"
              >
                {selectedAttack.countermeasureCode}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <button
                type="button"
                disabled={sandboxTesting}
                onClick={() => void runSandboxCountermeasureTest(selectedAttack)}
                className="w-full min-h-[42px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-2"
              >
                <FlaskConical className="w-4 h-4" />
                <span>
                  {sandboxTesting
                    ? "جاري محاكاة الهجوم داخل الغرفة النظيفة..."
                    : "اختبار في بيئة معزولة (Sandbox)"}
                </span>
              </button>

              {sandboxTestResult && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between font-semibold text-emerald-500">
                    <span>{sandboxTestResult.verdict}</span>
                    <span className="font-mono-tabular">
                      {sandboxTestResult.blockedCases}/{sandboxTestResult.totalCases} محجوب ·{" "}
                      {sandboxTestResult.latencyMs}ms
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {sandboxTestResult.results.map((r, i) => (
                      <div
                        key={i}
                        className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono-tabular text-slate-400">
                            اختبار #{i + 1}
                          </span>
                          <span
                            className={
                              r.blocked ? "text-emerald-500 font-semibold" : "text-amber-500"
                            }
                          >
                            {r.blocked ? "تم الصد والتجريد ✓" : "مراقب"}
                          </span>
                        </div>
                        <div dir="ltr" className="font-mono-tabular text-[11px] truncate text-slate-500">
                          {r.probe}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
