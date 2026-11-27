import { useCallback, useEffect, useRef, useState } from "react";
import {
  DeveloperAuditEntry,
  DeveloperControlState,
  ManonAttackerMemory,
  ManonAutoPatchRecord,
  ManonDefensiveDecision,
  ManonImmuneState,
  ManonInputChannelsConfig,
  ManonIntelItem,
  ManonPenTestSimResult,
  ManonRewardEntry,
  ManonTelemetryPoint,
  ManonVoiceConfig,
} from "../types/app";
import { cleanRoomFetch } from "../utils/memorySandbox";

const STORAGE_IMMUNE_KEY = "zill_manon_immune_v2";
const STORAGE_VOICE_KEY = "zill_manon_voice_v2";
const STORAGE_DEV_CONTROL_KEY = "zill_dev_control_v1";
const STORAGE_INPUT_CHANNELS_KEY = "zill_manon_channels_v1";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const DEFAULT_MANON_VOICE: ManonVoiceConfig = {
  personaId: "sage",
  voiceName: "Charon",
  model: "gemini-3.8-flash-lite-tts",
  tone: "firm",
  style: "architect",
  speechRate: 1.0,
  voicePitch: 1.0,
  autoSpeak: false,
  liveConversation: false,
};

export const DEFAULT_MANON_INPUT_CHANNELS: ManonInputChannelsConfig = {
  voiceEnabled: true,
  onDemandVoiceStreaming: true,
  voiceSensitivity: "balanced",
  textEnabled: true,
  sanitizeTextInputs: true,
  touchEnabled: true,
  hapticFeedback: true,
  shadowModeEnabled: true,
  graduatedResponseEnabled: true,
  autoPatchEnabled: true,
  weeklyGitHubCompare: true,
};

const SIDE_TASK_AUDIT_TARGETS: Array<{ targetFile: string; codeSnippet: string }> = [
  {
    targetFile: "src/components/messenger/ChatViewport.tsx",
    codeSnippet: `// Rich message sanitizer & attachment URL guard\nconst safeUrl = sanitizeMediaHref(attachment.url);\nreturn renderSafeNode(safeUrl);`,
  },
  {
    targetFile: "src/utils/memorySandbox.ts",
    codeSnippet: `// Clean room JSON envelope validator\nif (!reqHeaders["x-zill-sandbox"]) return rejectEnvelope();`,
  },
  {
    targetFile: "src/hooks/useManonDefender.ts",
    codeSnippet: `// DOM MutationObserver cleanup & prototype shield\nconst intervalId = setInterval(sweepDom, 5000);\nreturn () => clearInterval(intervalId);`,
  },
  {
    targetFile: "server.ts",
    codeSnippet: `// Rate limit + strict JSON body guard\nconst safeBody = sanitizeCleanRoomValue(req.body, stats);`,
  },
];

function formatTimeLabel(ts: number): string {
  return new Date(ts).toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function computeImmunityIndex(
  attackerMemory: ManonAttackerMemory[],
  learnedSkillsCount: number,
  thwartedAttacksCount: number
): number {
  const repeatAutoBlocks = attackerMemory.reduce(
    (sum, item) => sum + Math.max(0, item.autoBlockedCount - 1),
    0
  );
  const score =
    66 +
    Math.min(14, attackerMemory.length * 4) +
    Math.min(10, repeatAutoBlocks * 3) +
    Math.min(6, Math.floor(learnedSkillsCount / 2)) +
    Math.min(4, thwartedAttacksCount);
  return Math.min(99, Math.max(50, score));
}

function createInitialTelemetry(baseNow: number): ManonTelemetryPoint[] {
  const offsetsMin = [35, 30, 25, 20, 15, 10, 5, 0];
  const networkSamples = [18, 24, 21, 34, 28, 42, 31, 26];
  const threatSamples = [1, 2, 1, 4, 2, 5, 3, 2];
  const blockedSamples = [1, 2, 1, 4, 2, 5, 3, 2];
  const immunitySamples = [68, 70, 71, 74, 75, 78, 79, 80];

  return offsetsMin.map((m, idx) => {
    const ts = baseNow - m * 60 * 1000;
    return {
      timeLabel: formatTimeLabel(ts),
      networkActivity: networkSamples[idx],
      threatsDetected: threatSamples[idx],
      attacksBlocked: blockedSamples[idx],
      immunityIndex: immunitySamples[idx],
      timestamp: ts,
    };
  });
}

function createInitialImmuneState(): ManonImmuneState {
  const now = Date.now();
  const initialMemory: ManonAttackerMemory[] = [
    {
      id: "mem-seed-1",
      signatureKey: "DOM_XSS_ONERROR_SCRIPT",
      vectorName: "حقن وسم Script / معالج onerror",
      sampleSnippet: '<img src="invalid" onerror="...">',
      firstSeenAt: now - 3 * 24 * 60 * 60 * 1000,
      lastSeenAt: now - 6 * 60 * 60 * 1000,
      hitCount: 2,
      autoBlockedCount: 2,
      countermeasureTitle: "مضاد عزل DOM وحذف العقدة الفوري",
      countermeasureCode:
        "observer -> inspectAndNeutralizeElement(el) -> rotateSessionAesKey()",
      severity: "critical",
    },
    {
      id: "mem-seed-2",
      signatureKey: "JSON_HEADER_INJECTION_PROBE",
      vectorName: "تلاعب بترويسات الطلبات وحمولة غير معقمة",
      sampleSnippet: 'Content-Type: text/html; payload="<script>"',
      firstSeenAt: now - 2 * 24 * 60 * 60 * 1000,
      lastSeenAt: now - 4 * 60 * 60 * 1000,
      hitCount: 1,
      autoBlockedCount: 1,
      countermeasureTitle: "مرشح الغرفة النظيفة وتدقيق JSON الصارم",
      countermeasureCode:
        'if (!req.is("application/json") || headers["x-zill-sandbox"] !== "clean-room-v1") return 403;',
      severity: "high",
    },
  ];

  const initialAutoPatches: ManonAutoPatchRecord[] = [
    {
      id: "patch-seed-1",
      title: "تحصين الغرفة النظيفة ضد Prototype Pollution",
      category: "security",
      severity: "high",
      targetModule: "server.ts (CleanRoom Proxy)",
      githubReference: "https://github.com/coreruleset/coreruleset",
      issueFound: "منع تلوث النموذج الأولي (__proto__ / constructor) في كائنات JSON الواردة.",
      beforeSnippet: "const clean = Object.assign({}, req.body);",
      patchedSnippet: "const clean = sanitizeCleanRoomValue(req.body, stats);",
      status: "applied",
      efficiencyScore: 96,
      timestamp: now - 18 * 60 * 60 * 1000,
    },
    {
      id: "patch-seed-2",
      title: "معالجة استقرار WebSocket في بيئة المعاينة",
      category: "technical",
      severity: "medium",
      targetModule: "server.ts (@vite/client Stub)",
      githubReference: "https://github.com/vitejs/vite",
      issueFound: "إصلاح خطأ انقطاع WebSocket في وضع المعاينة بدون إعادة التحميل التلقائي.",
      beforeSnippet: "new WebSocket(hmrEndpoint) // closes unexpectedly",
      patchedSnippet: "hmr: false, ws: false + clean /@vite/client stub",
      status: "applied",
      efficiencyScore: 98,
      timestamp: now - 5 * 60 * 60 * 1000,
    },
  ];

  const initialDecisions: ManonDefensiveDecision[] = [
    {
      id: "dec-seed-1",
      channel: "code",
      stage: "auto_patch",
      title: "ترقيع ذاتي ومقارنة GitHub الأسبوعية",
      detail: "مقارنة أسبوعية مع GitHub وتطبيق ترقيع Prototype Pollution بنجاح بعد فحص الظل.",
      target: "server.ts · الغرفة النظيفة",
      autoApplied: true,
      timestamp: now - 4 * 60 * 60 * 1000,
    },
    {
      id: "dec-seed-2",
      channel: "text",
      stage: "block",
      title: "صد حقن XSS عبر القناة النصية",
      detail: "تجريد وسم <script> ومعالج حدث inline داخل طلب معزول وتدوير مفتاح الجلسة.",
      target: "مرشح المدخلات النصية",
      autoApplied: true,
      timestamp: now - 90 * 60 * 1000,
    },
    {
      id: "dec-seed-3",
      channel: "voice",
      stage: "monitor",
      title: "وضع البث الصوتي عند الطلب",
      detail: "وضع الاستماع المقتصد نشط: لا يتم تشغيل الميكروفون إلا عند طلب المطور.",
      target: "قناة البث الصوتي عند الطلب",
      autoApplied: true,
      timestamp: now - 25 * 60 * 1000,
    },
  ];

  return {
    rewardPoints: 180,
    ethicsComplianceScore: 100,
    learnedSkillsCount: 3,
    thwartedAttacksCount: 3,
    immunityIndex: computeImmunityIndex(initialMemory, 3, 3),
    lastWeeklySyncAt: now - 2 * 24 * 60 * 60 * 1000,
    nextWeeklySyncAt: now + 5 * 24 * 60 * 60 * 1000,
    lastAutoPatchScanAt: now - 5 * 60 * 60 * 1000,
    intelItems: [
      {
        id: "seed-intel-1",
        title: "OWASP CRS + CSP Nonce Strict Isolation",
        source: "GitHub",
        url: "https://github.com/coreruleset/coreruleset",
        category: "countermeasure",
        threatSummary: "محاولات حقن XSS وتجاوز سياسات المحتوى عبر وسوم inline غير موقعة.",
        countermeasureSummary:
          "توليد حارس DOM فوري مع تجريد السمات الخطرة وترويسة Content-Security-Policy صارمة.",
        countermeasureRule:
          "Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none';",
        stars: 9200,
        discoveredAt: now - 2 * 24 * 60 * 60 * 1000,
      },
      {
        id: "seed-intel-2",
        title: "Automated SSRF Metadata & Private IP Guard",
        source: "Web Security",
        url: "https://github.com/swisskyrepo/PayloadsAllTheThings",
        category: "offensive_tool",
        threatSummary: "أدوات استغلال SSRF للوصول إلى عناوين الشبكة الداخلية 169.254.169.254.",
        countermeasureSummary:
          "حظر النطاقات الخاصة عند طبقة الوكيل والاعتماد على قائمة بيضاء للوجهات المصرح بها.",
        countermeasureRule:
          "const BLOCKED_CIDR = /^(127\\.|10\\.|169\\.254\\.|192\\.168\\.|::1)/;",
        discoveredAt: now - 2 * 24 * 60 * 60 * 1000,
      },
      {
        id: "seed-intel-3",
        title: "سياسات التشفير الطرفي والامتثال التنظيمي للاتصالات الخاصة",
        source: "Tech Policy",
        url: "https://www.eff.org/issues/privacy",
        category: "policy_news",
        threatSummary: "مستجدات التشريعات التقنية المتعلقة بسلامة التشفير الطرفي وحماية البيانات الوصفية.",
        countermeasureSummary:
          "اعتماد توليد المفاتيح محلياً دون تخزين مفاتيح خاصة على الخوادم وتقليص الميتاداتا.",
        countermeasureRule: "E2EE_LOCAL_KEY_DERIVATION=PBKDF2_AES_GCM_256; NO_METADATA_LOG=true;",
        discoveredAt: now - 24 * 60 * 60 * 1000,
      },
    ],
    groundingSources: [],
    attackerMemory: initialMemory,
    rewardLog: [
      {
        id: "rw-init-1",
        reason: "تفعيل درع العزل والغرفة النظيفة (Clean Room)",
        points: 120,
        category: "defense_major",
        timestamp: now - 3 * 24 * 60 * 60 * 1000,
      },
      {
        id: "rw-init-2",
        reason: "تعلم قواعد التحصين الأسبوعية من مستودعات GitHub الأمنية",
        points: 60,
        category: "skill",
        timestamp: now - 2 * 24 * 60 * 60 * 1000,
      },
    ],
    telemetrySeries: createInitialTelemetry(now),
    autoPatches: initialAutoPatches,
    defensiveDecisions: initialDecisions,
  };
}

function createInitialDevControl(): DeveloperControlState {
  return {
    isAppTemporarilyDisabled: false,
    disabledReason: "تم إيقاف التطبيق مؤقتاً بواسطة الإدارة للصيانة والتحديث الأمني.",
    disabledAt: null,
    autoRecoveryAt: null,
    autoRecoveryMinutes: 30,
    auditLog: [],
  };
}

export function useManonImmuneSystem() {
  const [voiceConfig, setVoiceConfig] = useState<ManonVoiceConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_VOICE_KEY);
      return raw ? { ...DEFAULT_MANON_VOICE, ...JSON.parse(raw) } : DEFAULT_MANON_VOICE;
    } catch {
      return DEFAULT_MANON_VOICE;
    }
  });

  const [inputChannels, setInputChannels] = useState<ManonInputChannelsConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_INPUT_CHANNELS_KEY);
      return raw
        ? { ...DEFAULT_MANON_INPUT_CHANNELS, ...JSON.parse(raw) }
        : DEFAULT_MANON_INPUT_CHANNELS;
    } catch {
      return DEFAULT_MANON_INPUT_CHANNELS;
    }
  });

  const [immuneState, setImmuneState] = useState<ManonImmuneState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_IMMUNE_KEY);
      if (!raw) return createInitialImmuneState();
      const base = createInitialImmuneState();
      const parsed = JSON.parse(raw) as Partial<ManonImmuneState>;
      return {
        ...base,
        ...parsed,
        telemetrySeries:
          Array.isArray(parsed.telemetrySeries) && parsed.telemetrySeries.length > 0
            ? parsed.telemetrySeries
            : base.telemetrySeries,
        autoPatches:
          Array.isArray(parsed.autoPatches) && parsed.autoPatches.length > 0
            ? parsed.autoPatches
            : base.autoPatches,
        defensiveDecisions:
          Array.isArray(parsed.defensiveDecisions) && parsed.defensiveDecisions.length > 0
            ? parsed.defensiveDecisions
            : base.defensiveDecisions,
      };
    } catch {
      return createInitialImmuneState();
    }
  });

  const [developerControl, setDeveloperControl] = useState<DeveloperControlState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DEV_CONTROL_KEY);
      if (!raw) return createInitialDevControl();
      return { ...createInitialDevControl(), ...JSON.parse(raw) };
    } catch {
      return createInitialDevControl();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VOICE_KEY, JSON.stringify(voiceConfig));
    } catch {}
  }, [voiceConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INPUT_CHANNELS_KEY, JSON.stringify(inputChannels));
    } catch {}
  }, [inputChannels]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_IMMUNE_KEY, JSON.stringify(immuneState));
    } catch {}
  }, [immuneState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DEV_CONTROL_KEY, JSON.stringify(developerControl));
    } catch {}
  }, [developerControl]);

  const logDefensiveDecision = useCallback(
    (decision: Omit<ManonDefensiveDecision, "id" | "timestamp">) => {
      const now = Date.now();
      const entry: ManonDefensiveDecision = {
        ...decision,
        id: `dec-${now}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: now,
      };
      setImmuneState((prev) => ({
        ...prev,
        defensiveDecisions: [entry, ...(prev.defensiveDecisions ?? [])].slice(0, 40),
      }));
      return entry;
    },
    []
  );

  const pushTelemetryTick = useCallback(
    (delta: { networkDelta?: number; threatDelta?: number; blockedDelta?: number }) => {
      const now = Date.now();
      setImmuneState((prev) => {
        const nextIdx = computeImmunityIndex(
          prev.attackerMemory,
          prev.learnedSkillsCount,
          prev.thwartedAttacksCount + (delta.blockedDelta ?? 0)
        );
        const point: ManonTelemetryPoint = {
          timeLabel: formatTimeLabel(now),
          networkActivity: Math.max(8, (delta.networkDelta ?? 12) + Math.floor(Math.random() * 16)),
          threatsDetected: delta.threatDelta ?? 0,
          attacksBlocked: delta.blockedDelta ?? 0,
          immunityIndex: nextIdx,
          timestamp: now,
        };
        return {
          ...prev,
          immunityIndex: nextIdx,
          telemetrySeries: [...prev.telemetrySeries, point].slice(-18),
        };
      });
    },
    []
  );

  const grantReward = useCallback(
    (
      reason: string,
      points: number,
      category: ManonRewardEntry["category"]
    ) => {
      const now = Date.now();
      const entry: ManonRewardEntry = {
        id: `rw-${now}-${Math.random().toString(36).slice(2, 5)}`,
        reason,
        points,
        category,
        timestamp: now,
      };
      setImmuneState((prev) => {
        const nextSkills =
          category === "skill" ? prev.learnedSkillsCount + 1 : prev.learnedSkillsCount;
        const nextThwarted =
          category === "defense_major"
            ? prev.thwartedAttacksCount + 1
            : prev.thwartedAttacksCount;
        const nextImmunity = computeImmunityIndex(
          prev.attackerMemory,
          nextSkills,
          nextThwarted
        );
        return {
          ...prev,
          rewardPoints: prev.rewardPoints + points,
          learnedSkillsCount: nextSkills,
          thwartedAttacksCount: nextThwarted,
          immunityIndex: nextImmunity,
          rewardLog: [entry, ...prev.rewardLog].slice(0, 50),
        };
      });
      return entry;
    },
    []
  );

  const recordAttackerSignature = useCallback(
    (params: {
      signatureKey: string;
      vectorName: string;
      sampleSnippet: string;
      countermeasureTitle: string;
      countermeasureCode: string;
      severity: "critical" | "high" | "medium";
    }): { recognized: boolean; pointsAwarded: number } => {
      const now = Date.now();
      let wasRecognized = false;
      const pointsAwarded = 120;

      setImmuneState((prev) => {
        const existingIdx = prev.attackerMemory.findIndex(
          (a) => a.signatureKey === params.signatureKey
        );
        wasRecognized = existingIdx >= 0;

        let nextMemory: ManonAttackerMemory[];
        if (existingIdx >= 0) {
          nextMemory = prev.attackerMemory.map((item, idx) =>
            idx === existingIdx
              ? {
                  ...item,
                  lastSeenAt: now,
                  hitCount: item.hitCount + 1,
                  autoBlockedCount: item.autoBlockedCount + 1,
                  sampleSnippet: params.sampleSnippet || item.sampleSnippet,
                }
              : item
          );
        } else {
          const fresh: ManonAttackerMemory = {
            id: `mem-${now}-${Math.random().toString(36).slice(2, 5)}`,
            signatureKey: params.signatureKey,
            vectorName: params.vectorName,
            sampleSnippet: params.sampleSnippet,
            firstSeenAt: now,
            lastSeenAt: now,
            hitCount: 1,
            autoBlockedCount: 1,
            countermeasureTitle: params.countermeasureTitle,
            countermeasureCode: params.countermeasureCode,
            severity: params.severity,
          };
          nextMemory = [fresh, ...prev.attackerMemory].slice(0, 50);
        }

        const nextThwarted = prev.thwartedAttacksCount + 1;
        const nextImmunity = computeImmunityIndex(
          nextMemory,
          prev.learnedSkillsCount,
          nextThwarted
        );

        const rewardEntry: ManonRewardEntry = {
          id: `rw-${now}-${Math.random().toString(36).slice(2, 5)}`,
          reason: wasRecognized
            ? `ذاكرة المناعة: تعرف فوري على مهاجم متكرر (${params.vectorName}) وتشغيل الأداة المضادة`
            : `إحباط هجوم جديد (${params.vectorName}) وبناء أداة مضادة وتخزين بصمته`,
          points: pointsAwarded,
          category: "defense_major",
          timestamp: now,
        };

        const decisionEntry: ManonDefensiveDecision = {
          id: `dec-${now}-${Math.random().toString(36).slice(2, 5)}`,
          channel: "network",
          stage: "block",
          title: `صد: ${params.vectorName}`,
          detail: params.countermeasureTitle,
          target: params.vectorName,
          autoApplied: true,
          timestamp: now,
        };

        const nextPoint: ManonTelemetryPoint = {
          timeLabel: formatTimeLabel(now),
          networkActivity: 36 + Math.floor(Math.random() * 14),
          threatsDetected: 3 + Math.floor(Math.random() * 3),
          attacksBlocked: 3 + Math.floor(Math.random() * 3),
          immunityIndex: nextImmunity,
          timestamp: now,
        };

        return {
          ...prev,
          rewardPoints: prev.rewardPoints + pointsAwarded,
          thwartedAttacksCount: nextThwarted,
          immunityIndex: nextImmunity,
          attackerMemory: nextMemory,
          rewardLog: [rewardEntry, ...prev.rewardLog].slice(0, 50),
          defensiveDecisions: [decisionEntry, ...(prev.defensiveDecisions ?? [])].slice(0, 40),
          telemetrySeries: [...prev.telemetrySeries, nextPoint].slice(-18),
        };
      });

      return { recognized: wasRecognized, pointsAwarded };
    },
    []
  );

  const syncWeeklyThreatIntel = useCallback(
    async (memoryIsolation: boolean, focusTopic?: string) => {
      const { ok, data } = await cleanRoomFetch<{
        briefing?: string;
        items?: ManonIntelItem[];
        groundingSources?: Array<{ title: string; uri: string }>;
        error?: string;
      }>(
        "/api/manon/intel-sync",
        { focusTopic: focusTopic ?? "" },
        memoryIsolation
      );

      if (!ok) {
        throw new Error(data.error || "تعذرت مزامنة التحديثات الأمنية الأسبوعية.");
      }

      const now = Date.now();
      const newItems = Array.isArray(data.items) ? data.items : [];
      const newSources = Array.isArray(data.groundingSources)
        ? data.groundingSources
        : [];
      const points = 40 + newItems.length * 10;

      setImmuneState((prev) => {
        const nextSkills = prev.learnedSkillsCount + Math.max(1, newItems.length);
        const nextImmunity = computeImmunityIndex(
          prev.attackerMemory,
          nextSkills,
          prev.thwartedAttacksCount
        );
        const dec: ManonDefensiveDecision = {
          id: `dec-${now}-sync`,
          channel: "network",
          stage: "monitor",
          title: "مزامنة قاعدة GitHub الأسبوعية",
          detail: `تحديث ${newItems.length} قاعدة تحصين ومعيار أمني أسبوعي`,
          target: "GitHub Weekly Security Feed",
          autoApplied: true,
          timestamp: now,
        };
        return {
          ...prev,
          rewardPoints: prev.rewardPoints + points,
          learnedSkillsCount: nextSkills,
          immunityIndex: nextImmunity,
          lastWeeklySyncAt: now,
          nextWeeklySyncAt: now + SEVEN_DAYS_MS,
          intelItems: [...newItems, ...prev.intelItems].slice(0, 24),
          groundingSources:
            newSources.length > 0 ? newSources : prev.groundingSources,
          defensiveDecisions: [dec, ...(prev.defensiveDecisions ?? [])].slice(0, 40),
          rewardLog: [
            {
              id: `rw-${now}`,
              reason: `تحديث أسبوعي من الويب و GitHub والأخبار التقنية: تعلم ${newItems.length} مهارة وأداة مضادة`,
              points,
              category: "skill" as const,
              timestamp: now,
            },
            ...prev.rewardLog,
          ].slice(0, 50),
        };
      });

      return {
        briefing: data.briefing ?? "",
        itemsCount: newItems.length,
        pointsAwarded: points,
      };
    },
    []
  );

  const sideTaskIndexRef = useRef(0);

  const runContinuousAutoPatchWorker = useCallback(
    async (params?: {
      targetFile?: string;
      codeSnippet?: string;
      comparisonMode?: "weekly_github" | "side_task" | "manual";
      memoryIsolation?: boolean;
    }) => {
      const target =
        params?.targetFile && params?.codeSnippet
          ? { targetFile: params.targetFile, codeSnippet: params.codeSnippet }
          : SIDE_TASK_AUDIT_TARGETS[
              sideTaskIndexRef.current++ % SIDE_TASK_AUDIT_TARGETS.length
            ];

      const { ok, data } = await cleanRoomFetch<{
        patch?: ManonAutoPatchRecord;
        shadowVerified?: boolean;
        githubComparisonSummary?: string;
        error?: string;
      }>(
        "/api/manon/auto-patch",
        {
          targetFile: target.targetFile,
          codeSnippet: target.codeSnippet,
          comparisonMode: params?.comparisonMode ?? "weekly_github",
        },
        params?.memoryIsolation ?? true
      );

      if (!ok || !data.patch) {
        throw new Error(data.error || "تعذر إتمام مقارنة GitHub والإصلاح الذاتي.");
      }

      const now = Date.now();
      const patch = data.patch;

      setImmuneState((prev) => {
        const nextSkills = prev.learnedSkillsCount + 1;
        const nextImmunity = computeImmunityIndex(
          prev.attackerMemory,
          nextSkills,
          prev.thwartedAttacksCount
        );
        const decision: ManonDefensiveDecision = {
          id: `dec-${now}-patch`,
          channel: "code",
          stage: "auto_patch",
          title: patch.title,
          detail: `إصلاح ذاتي (${patch.category}): ${patch.issueFound}`,
          target: patch.targetModule,
          autoApplied: true,
          timestamp: now,
        };
        const reward: ManonRewardEntry = {
          id: `rw-${now}-patch`,
          reason: `إصلاح ذاتي ومقارنة GitHub للملف (${patch.targetModule})`,
          points: 35,
          category: "skill",
          timestamp: now,
        };
        return {
          ...prev,
          rewardPoints: prev.rewardPoints + 35,
          learnedSkillsCount: nextSkills,
          immunityIndex: nextImmunity,
          lastAutoPatchScanAt: now,
          autoPatches: [patch, ...(prev.autoPatches ?? [])].slice(0, 30),
          defensiveDecisions: [decision, ...(prev.defensiveDecisions ?? [])].slice(0, 40),
          rewardLog: [reward, ...prev.rewardLog].slice(0, 50),
        };
      });

      const auditEntry: DeveloperAuditEntry = {
        id: `aud-${now}-${Math.random().toString(36).slice(2, 5)}`,
        action: "auto_patch",
        actor: "محرك منون (التعلم المستمر و GitHub)",
        detail: `ترقيع تلقائي في ${patch.targetModule}: ${patch.issueFound} (التحقق بالظل: ${
          data.shadowVerified ? "مؤكد" : "قيد المراجعة"
        })`,
        timestamp: now,
      };
      setDeveloperControl((prev) => ({
        ...prev,
        auditLog: [auditEntry, ...prev.auditLog].slice(0, 50),
      }));

      return {
        patch,
        githubComparisonSummary: data.githubComparisonSummary ?? "",
      };
    },
    []
  );

  // Non-blocking background side-task worker for continuous learning & auto-patching
  const lastAutoPatchRef = useRef(immuneState.lastAutoPatchScanAt ?? 0);
  lastAutoPatchRef.current = immuneState.lastAutoPatchScanAt ?? 0;

  useEffect(() => {
    if (!inputChannels.autoPatchEnabled || !inputChannels.weeklyGitHubCompare) return;
    const id = window.setInterval(() => {
      if (Date.now() - lastAutoPatchRef.current < 5 * 60 * 1000) return;
      void runContinuousAutoPatchWorker({ comparisonMode: "side_task" }).catch(() => {});
    }, 90 * 1000);
    return () => window.clearInterval(id);
  }, [
    inputChannels.autoPatchEnabled,
    inputChannels.weeklyGitHubCompare,
    runContinuousAutoPatchWorker,
  ]);

  const recordPenTestAudit = useCallback((result: ManonPenTestSimResult) => {
    const now = Date.now();
    const auditEntry: DeveloperAuditEntry = {
      id: `aud-${now}-${Math.random().toString(36).slice(2, 5)}`,
      action: "pentest_sim",
      actor: "محاكي الاختراق (Pen-Test Simulator)",
      detail: `سيناريو "${result.scenarioTitle}" · كفاءة Auto-Patch: ${result.efficiencyScore}% · النتيجة: ${
        result.blockedOnFirstAttempt ? "تم الصد والترقيع" : "مرصود"
      }`,
      timestamp: now,
    };
    setDeveloperControl((prev) => ({
      ...prev,
      auditLog: [auditEntry, ...prev.auditLog].slice(0, 50),
    }));

    setImmuneState((prev) => {
      const nextThwarted = result.blockedOnFirstAttempt
        ? prev.thwartedAttacksCount + 1
        : prev.thwartedAttacksCount;
      const nextImmunity = computeImmunityIndex(
        prev.attackerMemory,
        prev.learnedSkillsCount,
        nextThwarted
      );
      const dec: ManonDefensiveDecision = {
        id: `dec-${now}-pt`,
        channel: "code",
        stage: result.autoPatchGenerated ? "auto_patch" : "sandbox_dry_run",
        title: `اختبار محاكي: ${result.scenarioTitle}`,
        detail: result.verdict,
        target: result.autoPatchGenerated?.targetModule ?? result.scenarioTitle,
        autoApplied: Boolean(result.autoPatchGenerated),
        timestamp: now,
      };
      const rw: ManonRewardEntry = {
        id: `rw-${now}-pt`,
        reason: `اختبار اختراق محاكى (${result.scenarioTitle}) بكفاءة ${result.efficiencyScore}%`,
        points: 45,
        category: "defense_major",
        timestamp: now,
      };
      return {
        ...prev,
        rewardPoints: prev.rewardPoints + 45,
        thwartedAttacksCount: nextThwarted,
        immunityIndex: nextImmunity,
        defensiveDecisions: [dec, ...(prev.defensiveDecisions ?? [])].slice(0, 40),
        rewardLog: [rw, ...prev.rewardLog].slice(0, 50),
      };
    });
  }, []);

  const toggleAppTemporarilyDisabled = useCallback(
    (disable: boolean, customReason?: string, recoveryMinutes?: number) => {
      const now = Date.now();
      const mins = recoveryMinutes ?? 30;
      const autoRecoveryAt = disable && mins > 0 ? now + mins * 60 * 1000 : null;
      const entry: DeveloperAuditEntry = {
        id: `aud-${now}-${Math.random().toString(36).slice(2, 5)}`,
        action: disable ? "app_disabled" : "app_enabled",
        actor: "المطور / الإدارة (LucidAbyss)",
        detail: disable
          ? `${
              customReason?.trim() || "إيقاف مؤقت للتطبيق لأغراض الصيانة والتحصين"
            }${mins > 0 ? ` (استرداد تلقائي بعد ${mins} دقيقة)` : " (يدوي حتى التفعيل)"}`
          : "إعادة تفعيل الوصول الطبيعي للتطبيق",
        timestamp: now,
      };
      setDeveloperControl((prev) => ({
        isAppTemporarilyDisabled: disable,
        disabledReason: customReason?.trim() || prev.disabledReason,
        disabledAt: disable ? now : null,
        autoRecoveryAt,
        autoRecoveryMinutes: mins,
        auditLog: [entry, ...prev.auditLog].slice(0, 50),
      }));
    },
    []
  );

  // Automatic Recovery Timer for Temporary App Disable
  useEffect(() => {
    if (!developerControl.isAppTemporarilyDisabled || !developerControl.autoRecoveryAt) {
      return;
    }
    const id = window.setInterval(() => {
      if (
        developerControl.autoRecoveryAt &&
        Date.now() >= developerControl.autoRecoveryAt
      ) {
        const now = Date.now();
        const entry: DeveloperAuditEntry = {
          id: `aud-${now}-auto-recover`,
          action: "app_enabled",
          actor: "مؤقت الاسترداد التلقائي (منون)",
          detail: "إعادة تفعيل التطبيق تلقائياً بعد انتهاء مدة الصيانة المجدولة.",
          timestamp: now,
        };
        setDeveloperControl((prev) => ({
          ...prev,
          isAppTemporarilyDisabled: false,
          disabledAt: null,
          autoRecoveryAt: null,
          auditLog: [entry, ...prev.auditLog].slice(0, 50),
        }));
      }
    }, 15 * 1000);
    return () => window.clearInterval(id);
  }, [developerControl.isAppTemporarilyDisabled, developerControl.autoRecoveryAt]);

  const recordStoriesClearedAudit = useCallback((clearedCount: number) => {
    const now = Date.now();
    const entry: DeveloperAuditEntry = {
      id: `aud-${now}-${Math.random().toString(36).slice(2, 5)}`,
      action: "stories_cleared",
      actor: "المطور / الإدارة (LucidAbyss)",
      detail: `حذف ومحو ${clearedCount} حالة مع كافة سجلات المشاهدة المرتبطة بها`,
      timestamp: now,
    };
    setDeveloperControl((prev) => ({
      ...prev,
      auditLog: [entry, ...prev.auditLog].slice(0, 50),
    }));
  }, []);

  return {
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
  };
}
