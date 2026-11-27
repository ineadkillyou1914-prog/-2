import React, { useRef, useState } from "react";
import {
  Activity,
  Check,
  Cpu,
  GitCompare,
  Hand,
  MessageSquare,
  Mic,
  Play,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Volume2,
  Wrench,
} from "lucide-react";
import { MANON_VOICE_PERSONAS, ManonVoicePersonaSpec } from "../../data/manonPersonas";
import {
  ManonAutoPatchRecord,
  ManonDefensiveDecision,
  ManonImmuneState,
  ManonInputChannelsConfig,
  ManonVoiceConfig,
  ManonVoicePersonaId,
} from "../../types/app";
import { cleanRoomFetch } from "../../utils/memorySandbox";

interface ManonSettingsSectionProps {
  voiceConfig: ManonVoiceConfig;
  onUpdateVoiceConfig: React.Dispatch<React.SetStateAction<ManonVoiceConfig>>;
  inputChannels: ManonInputChannelsConfig;
  onUpdateInputChannels: React.Dispatch<React.SetStateAction<ManonInputChannelsConfig>>;
  immuneState: ManonImmuneState;
  memoryIsolationEnabled: boolean;
  onRunAutoPatchWorker: (params?: {
    targetFile?: string;
    codeSnippet?: string;
    comparisonMode?: "weekly_github" | "side_task" | "manual";
    memoryIsolation?: boolean;
  }) => Promise<{ patch: ManonAutoPatchRecord; githubComparisonSummary: string }>;
  onLogDefensiveDecision: (
    decision: Omit<ManonDefensiveDecision, "id" | "timestamp">
  ) => void;
  onOpenFullManonConsole?: () => void;
}

export const ManonSettingsSection: React.FC<ManonSettingsSectionProps> = ({
  voiceConfig,
  onUpdateVoiceConfig,
  inputChannels,
  onUpdateInputChannels,
  immuneState,
  memoryIsolationEnabled,
  onRunAutoPatchWorker,
  onLogDefensiveDecision,
  onOpenFullManonConsole,
}) => {
  const [selectedPersonaId, setSelectedPersonaId] = useState<ManonVoicePersonaId>(
    voiceConfig.personaId ?? "sage"
  );
  const [previewingPersonaId, setPreviewingPersonaId] = useState<ManonVoicePersonaId | null>(null);
  const [personaToast, setPersonaToast] = useState<string | null>(null);
  const [channelFilter, setChannelFilter] = useState<
    "all" | "voice" | "text" | "touch" | "code" | "network"
  >("all");
  const [runningPatchScan, setRunningPatchScan] = useState(false);
  const [patchStatusMsg, setPatchStatusMsg] = useState<string | null>(null);
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);

  const previewPersonaAudio = async (persona: ManonVoicePersonaSpec) => {
    setSelectedPersonaId(persona.id);
    setPreviewingPersonaId(persona.id);
    setPersonaToast(null);
    if (audioPreviewRef.current) {
      audioPreviewRef.current.pause();
      audioPreviewRef.current = null;
    }

    try {
      const { ok, data } = await cleanRoomFetch<{
        audioBase64?: string;
        mimeType?: string;
        error?: string;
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
        const mime = data.mimeType || "audio/wav";
        const audioUrl = `data:${mime};base64,${data.audioBase64}`;
        const audio = new Audio(audioUrl);
        audio.playbackRate = persona.speechRate;
        audioPreviewRef.current = audio;
        await audio.play();
        setPersonaToast(`يتم الآن تشغيل معاينة شخصية "${persona.title}" قبل الاعتماد.`);
        onLogDefensiveDecision({
          channel: "voice",
          stage: "monitor",
          title: `معاينة الصوت (${persona.title})`,
          detail: "تشغيل معاينة صوتية معزولة للشخصية قبل اعتماد الإعدادات.",
          target: persona.voiceName,
          autoApplied: true,
        });
        return;
      }
      throw new Error(data.error || "fallback");
    } catch {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(persona.sampleLine);
        utter.lang = "ar-SA";
        utter.rate = persona.speechRate;
        utter.pitch = persona.voicePitch;
        window.speechSynthesis.speak(utter);
        setPersonaToast(`تشغيل معاينة صوتية محلية لشخصية "${persona.title}" قبل الاعتماد.`);
      } else {
        setPersonaToast(`تعذر تشغيل الصوت، تم تحديد "${persona.title}" للمعاينة.`);
      }
    } finally {
      setPreviewingPersonaId(null);
    }
  };

  const applyPersona = (persona: ManonVoicePersonaSpec) => {
    setSelectedPersonaId(persona.id);
    onUpdateVoiceConfig((prev) => ({
      ...prev,
      personaId: persona.id,
      voiceName: persona.voiceName,
      tone: persona.tone,
      style: persona.style,
      voicePitch: persona.voicePitch,
      speechRate: persona.speechRate,
      model: persona.model,
    }));
    onLogDefensiveDecision({
      channel: "voice",
      stage: "verify",
      title: `اعتماد شخصية الصوت: ${persona.title}`,
      detail: `تحديث إعدادات الصوت (${persona.voiceName} · ${persona.tone}) بنجاح.`,
      target: persona.title,
      autoApplied: true,
    });
    setPersonaToast(`تم اعتماد شخصية "${persona.title}" كصوت رسمي لنظام منون.`);
    setTimeout(() => setPersonaToast(null), 3000);
  };

  const handleTriggerSideTask = async () => {
    if (runningPatchScan) return;
    setRunningPatchScan(true);
    setPatchStatusMsg(null);
    try {
      const res = await onRunAutoPatchWorker({
        comparisonMode: "weekly_github",
        memoryIsolation: memoryIsolationEnabled,
      });
      setPatchStatusMsg(
        `تم فحص ${res.patch.targetModule} ومقارنته مع GitHub وتطبيق ترقيع Auto-Patch (${res.patch.category}).`
      );
    } catch (err) {
      setPatchStatusMsg(
        err instanceof Error ? err.message : "تعذر تشغيل مهمة الفحص والإصلاح الذاتي."
      );
    } finally {
      setRunningPatchScan(false);
    }
  };

  const toggleChannelFlag = (
    key: keyof ManonInputChannelsConfig,
    label: string,
    channel: "voice" | "text" | "touch" | "code" | "network"
  ) => {
    onUpdateInputChannels((prev) => {
      const nextVal = !prev[key];
      onLogDefensiveDecision({
        channel,
        stage: "verify",
        title: label,
        detail: nextVal
          ? `تفعيل ${label} في إعدادات منون.`
          : `إيقاف ${label} في إعدادات منون.`,
        target: label,
        autoApplied: true,
      });
      return { ...prev, [key]: nextVal };
    });
  };

  const filteredDecisions = (immuneState.defensiveDecisions ?? []).filter(
    (d) => channelFilter === "all" || d.channel === channelFilter
  );

  const stageLabelMap: Record<
    ManonDefensiveDecision["stage"],
    { label: string; style: string }
  > = {
    monitor: { label: "رصد لحظي", style: "bg-sky-500/15 text-sky-500" },
    rate_limit: { label: "تقييد معدل", style: "bg-amber-500/15 text-amber-500" },
    verify: { label: "تحقق وتأكيد", style: "bg-indigo-500/15 text-indigo-400" },
    block: { label: "صد وحجب", style: "bg-rose-500/15 text-rose-500" },
    sandbox_dry_run: { label: "محاكاة ظل", style: "bg-purple-500/15 text-purple-400" },
    auto_patch: { label: "إصلاح ذاتي Auto-Patch", style: "bg-emerald-500/15 text-emerald-500" },
  };

  const selectedPersona =
    MANON_VOICE_PERSONAS.find((p) => p.id === selectedPersonaId) ??
    MANON_VOICE_PERSONAS[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-l from-sky-500/10 via-indigo-500/5 to-emerald-500/10 border border-sky-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold">
              تحكم قنوات الإدخال والجهاز المناعي لـ منون (Manon)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              تحكم دقيق في قنوات الصوت والنص واللمس، شخصية الصوت مع المعاينة المسبقة، ومهام الإصلاح الذاتي المستمر.
            </p>
          </div>
        </div>
        {onOpenFullManonConsole && (
          <button
            type="button"
            onClick={onOpenFullManonConsole}
            className="min-h-[38px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-1.5 shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>لوحة منون الكاملة</span>
          </button>
        )}
      </div>

      {/* Section 1: Fine-Grained Input Channels Control */}
      <div className="space-y-3">
        <div className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-sky-500" />
          <span>التحكم الدقيق في قنوات الإدخال (صوتي / نصي / لمسي)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Voice Channel Card */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#131926] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-semibold">القناة الصوتية</span>
              </div>
              <button
                type="button"
                onClick={() => toggleChannelFlag("voiceEnabled", "القناة الصوتية", "voice")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                  inputChannels.voiceEnabled
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                }`}
              >
                {inputChannels.voiceEnabled ? "مفعّلة" : "معطّلة"}
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-500 dark:text-slate-400">بث صوتي عند الطلب فقط</span>
                <input
                  type="checkbox"
                  checked={inputChannels.onDemandVoiceStreaming}
                  onChange={() =>
                    toggleChannelFlag(
                      "onDemandVoiceStreaming",
                      "البث الصوتي عند الطلب فقط",
                      "voice"
                    )
                  }
                  className="w-4 h-4 accent-sky-500 rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-500 dark:text-slate-400">نطق ردود منون تلقائياً</span>
                <input
                  type="checkbox"
                  checked={voiceConfig.autoSpeak}
                  onChange={() =>
                    onUpdateVoiceConfig((v) => ({ ...v, autoSpeak: !v.autoSpeak }))
                  }
                  className="w-4 h-4 accent-sky-500 rounded"
                />
              </label>

              <div className="pt-1 space-y-1">
                <span className="text-[11px] text-slate-400 block">حساسية الالتقاط الصوتي</span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: "low", label: "حذر" },
                      { id: "balanced", label: "متوازن" },
                      { id: "high", label: "عالي" },
                    ] as const
                  ).map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() =>
                        onUpdateInputChannels((p) => ({ ...p, voiceSensitivity: lvl.id }))
                      }
                      className={`py-1 rounded-lg text-[11px] font-medium ${
                        inputChannels.voiceSensitivity === lvl.id
                          ? "bg-sky-600 text-white"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Text Channel Card */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#131926] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-sky-500" />
                <span className="text-sm font-semibold">القناة النصية</span>
              </div>
              <button
                type="button"
                onClick={() => toggleChannelFlag("textEnabled", "القناة النصية", "text")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                  inputChannels.textEnabled
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                }`}
              >
                {inputChannels.textEnabled ? "مفعّلة" : "معطّلة"}
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-500 dark:text-slate-400">
                  تعقيم وتجريد المدخلات النصية (XSS)
                </span>
                <input
                  type="checkbox"
                  checked={inputChannels.sanitizeTextInputs}
                  onChange={() =>
                    toggleChannelFlag(
                      "sanitizeTextInputs",
                      "تعقيم المدخلات النصية",
                      "text"
                    )
                  }
                  className="w-4 h-4 accent-sky-500 rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-500 dark:text-slate-400">
                  الاستجابة المتدرجة التلقائية
                </span>
                <input
                  type="checkbox"
                  checked={inputChannels.graduatedResponseEnabled}
                  onChange={() =>
                    toggleChannelFlag(
                      "graduatedResponseEnabled",
                      "الاستجابة المتدرجة",
                      "code"
                    )
                  }
                  className="w-4 h-4 accent-sky-500 rounded"
                />
              </label>
            </div>
          </div>

          {/* Touch & Resilience Channel Card */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#131926] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Hand className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-semibold">القناة اللمسية والعمليات</span>
              </div>
              <button
                type="button"
                onClick={() => toggleChannelFlag("touchEnabled", "القناة اللمسية", "touch")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                  inputChannels.touchEnabled
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                }`}
              >
                {inputChannels.touchEnabled ? "مفعّلة" : "معطّلة"}
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-500 dark:text-slate-400">
                  أوامر لمسية سريعة واستجابة حركية
                </span>
                <input
                  type="checkbox"
                  checked={inputChannels.hapticFeedback}
                  onChange={() =>
                    toggleChannelFlag("hapticFeedback", "الاستجابة اللمسية", "touch")
                  }
                  className="w-4 h-4 accent-sky-500 rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-500 dark:text-slate-400">
                  فحص الظل (Shadow Dry-Run)
                </span>
                <input
                  type="checkbox"
                  checked={inputChannels.shadowModeEnabled}
                  onChange={() =>
                    toggleChannelFlag("shadowModeEnabled", "محاكاة الظل قبل الترقيع", "code")
                  }
                  className="w-4 h-4 accent-sky-500 rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-500 dark:text-slate-400">
                  مهام جانبية Auto-Patch + GitHub
                </span>
                <input
                  type="checkbox"
                  checked={inputChannels.autoPatchEnabled}
                  onChange={() =>
                    toggleChannelFlag(
                      "autoPatchEnabled",
                      "مهام الإصلاح الذاتي التلقائي",
                      "code"
                    )
                  }
                  className="w-4 h-4 accent-sky-500 rounded"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Visual Voice Persona Picker with Audio Preview before Apply */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-sky-500" />
              <span>قائمة اختيار شخصية الصوت (معاينة صوتية قبل الاعتماد)</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              استمع لنبرة كل شخصية صوتية قبل اعتمادها رسمياً. الشخصية المعتمدة حالياً:{" "}
              <span className="text-sky-500 font-semibold">
                {MANON_VOICE_PERSONAS.find((p) => p.id === (voiceConfig.personaId ?? "sage"))
                  ?.title ?? voiceConfig.voiceName}
              </span>
            </p>
          </div>
          {selectedPersona && (
            <button
              type="button"
              onClick={() => applyPersona(selectedPersona)}
              className="min-h-[36px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>اعتماد &quot;{selectedPersona.title}&quot; الآن</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MANON_VOICE_PERSONAS.map((persona) => {
            const isCommitted = (voiceConfig.personaId ?? "sage") === persona.id;
            const isSelected = selectedPersonaId === persona.id;
            const isPreviewing = previewingPersonaId === persona.id;

            return (
              <div
                key={persona.id}
                onClick={() => setSelectedPersonaId(persona.id)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all space-y-2.5 ${
                  isCommitted
                    ? "border-emerald-500 bg-emerald-500/5"
                    : isSelected
                    ? "border-sky-500 bg-sky-500/5"
                    : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block w-2 h-2 rounded-full bg-gradient-to-r ${persona.accentClass}`}
                      />
                      <span className="text-xs font-bold">{persona.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{persona.badge}</div>
                  </div>
                  {isCommitted && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 text-[10px] font-semibold">
                      معتمدة
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-300 leading-relaxed">
                  {persona.subtitle}
                </p>

                <div className="text-[10px] font-mono-tabular text-slate-400 flex items-center justify-between">
                  <span>{persona.voiceName} · {persona.tone}</span>
                  <span>{persona.speechRate.toFixed(1)}x</span>
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={isPreviewing}
                    onClick={(e) => {
                      e.stopPropagation();
                      void previewPersonaAudio(persona);
                    }}
                    className="flex-1 min-h-[34px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 hover:text-sky-500 text-[11px] font-medium flex items-center justify-center gap-1"
                  >
                    <Play className="w-3 h-3" />
                    <span>{isPreviewing ? "جارٍ التوليد..." : "معاينة صوتية"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      applyPersona(persona);
                    }}
                    className={`min-h-[34px] px-3 rounded-xl text-[11px] font-semibold ${
                      isCommitted
                        ? "bg-emerald-600 text-white"
                        : "bg-sky-600 hover:bg-sky-500 text-white"
                    }`}
                  >
                    {isCommitted ? "معتمد ✓" : "اعتماد"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {personaToast && (
          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 text-xs text-sky-500 flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{personaToast}</span>
          </div>
        )}
      </div>

      {/* Section 3: Continuous Learning + Weekly GitHub Comparison & Auto-Patch */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-emerald-500" />
              <span>التعلم المستمر ومقارنة GitHub الأسبوعية (Auto-Patch)</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              يفحص منون الشفرات البرمجية في مهام جانبية دورية ويقارنها مع GitHub لإجراء إصلاح ذاتي وتوثيقه بسجل التدقيق.
            </p>
          </div>
          <button
            type="button"
            disabled={runningPatchScan}
            onClick={handleTriggerSideTask}
            className="min-h-[38px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${runningPatchScan ? "animate-spin" : ""}`} />
            <span>
              {runningPatchScan
                ? "جارٍ مقارنة GitHub والإصلاح..."
                : "تشغيل فحص ومقارنة وإصلاح الآن"}
            </span>
          </button>
        </div>

        {patchStatusMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-500">
            {patchStatusMsg}
          </div>
        )}

        {(immuneState.autoPatches ?? []).length > 0 && (
          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {(immuneState.autoPatches ?? []).slice(0, 6).map((patch) => (
              <div
                key={patch.id}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#111622] border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <Wrench className="w-3.5 h-3.5 text-emerald-500" />
                    <span dir="ltr" className="font-mono-tabular text-sky-500">
                      {patch.targetModule}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 text-[10px]">
                      {patch.status === "applied"
                        ? "مطبّق ومؤكد في الظل ✓"
                        : "مؤكد بالظل"}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono-tabular text-slate-400">
                    {new Date(patch.timestamp).toLocaleString("ar-SA")}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{patch.issueFound}</p>
                <div dir="ltr" className="p-2.5 rounded-xl bg-[#070A10] text-emerald-300 font-mono-tabular text-[11px] overflow-x-auto">
                  {patch.patchedSnippet}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 4: Real-Time Defensive Activity & Decisions Dashboard */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-sky-500" />
              <span>سجل الأنشطة والقرارات الدفاعية في الوقت الفعلي</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              مؤشر المناعة الحالي:{" "}
              <span className="font-mono-tabular font-semibold text-emerald-500">
                {immuneState.immunityIndex}%
              </span>{" "}
              · القرارات المسجلة: {filteredDecisions.length}
            </p>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: "all", label: "الكل" },
                { id: "code", label: "الشيفرات و Auto-Patch" },
                { id: "network", label: "الشبكة" },
                { id: "voice", label: "الصوت" },
                { id: "text", label: "النص" },
                { id: "touch", label: "اللمس" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setChannelFilter(f.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap ${
                  channelFilter === f.id
                    ? "bg-sky-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden max-h-72 overflow-y-auto">
          {filteredDecisions.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              لا توجد قرارات مسجلة تحت هذا التصنيف بعد.
            </div>
          ) : (
            filteredDecisions.map((dec) => {
              const stageInfo = stageLabelMap[dec.stage] ?? stageLabelMap.monitor;
              return (
                <div
                  key={dec.id}
                  className="p-3.5 bg-white dark:bg-[#111622] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${stageInfo.style}`}>
                        {stageInfo.label}
                      </span>
                      <span className="font-semibold flex items-center gap-1">
                        {dec.channel === "voice" ? (
                          <Mic className="w-3 h-3 text-emerald-500" />
                        ) : dec.channel === "text" ? (
                          <MessageSquare className="w-3 h-3 text-sky-500" />
                        ) : dec.channel === "touch" ? (
                          <Hand className="w-3 h-3 text-amber-500" />
                        ) : (
                          <Shield className="w-3 h-3 text-indigo-400" />
                        )}
                        <span>{dec.title || dec.target}</span>
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">{dec.detail}</p>
                  </div>
                  <span className="text-[10px] font-mono-tabular text-slate-400 shrink-0">
                    {new Date(dec.timestamp).toLocaleTimeString("ar-SA")}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
