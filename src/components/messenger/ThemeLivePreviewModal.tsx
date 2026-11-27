import React, { useEffect, useState } from "react";
import {
  Check,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { BubbleStyle, ThemeCustomOverrides } from "../../types/app";
import { CHAT_THEME_CATEGORIES, ChatThemeDefinition } from "../../data/chatThemes";

interface ThemeLivePreviewModalProps {
  theme: ChatThemeDefinition | null;
  initialOverrides?: ThemeCustomOverrides;
  defaultBubbleStyle: BubbleStyle;
  isFavorite: boolean;
  onToggleFavorite: (themeId: string) => void;
  onConfirm: (themeId: string, overrides?: ThemeCustomOverrides) => void;
  onClose: () => void;
  targetLabel?: string;
}

const BUBBLE_COLOR_SWATCHES = [
  "#0284C7",
  "#2563EB",
  "#0EA5E9",
  "#10B981",
  "#059669",
  "#E11D48",
  "#EC4899",
  "#8B5CF6",
  "#D97706",
  "#0F172A",
  "#1E293B",
  "#FFFFFF",
];

const TEXT_COLOR_SWATCHES = ["#FFFFFF", "#F8FAFC", "#0F172A", "#1E293B", "#FEF08A"];

const BUBBLE_STYLE_OPTIONS: Array<{ id: BubbleStyle; label: string }> = [
  { id: "smooth", label: "ناعم" },
  { id: "glass", label: "زجاجي" },
  { id: "soft-pill", label: "كبسولة" },
  { id: "outline", label: "إطار شفاف" },
  { id: "neon-edge", label: "نيون" },
  { id: "monolith", label: "أحادي" },
  { id: "flat", label: "مسطح" },
  { id: "compact", label: "مضغوط" },
  { id: "minimal", label: "بسيط" },
];

export function cleanThemeOverrides(
  draft: ThemeCustomOverrides,
  theme: ChatThemeDefinition
): ThemeCustomOverrides | undefined {
  const result: ThemeCustomOverrides = {};
  if (draft.sentBg) result.sentBg = draft.sentBg;
  if (draft.sentText) result.sentText = draft.sentText;
  if (draft.recvBg) result.recvBg = draft.recvBg;
  if (draft.recvText) result.recvText = draft.recvText;
  if (
    typeof draft.scrimOpacity === "number" &&
    Math.abs(draft.scrimOpacity - (theme.defaultScrim ?? 0.35)) > 0.001
  ) {
    result.scrimOpacity = draft.scrimOpacity;
  }
  if (typeof draft.blurPx === "number" && draft.blurPx > 0) {
    result.blurPx = draft.blurPx;
  }
  if (
    theme.patternUrl &&
    typeof draft.patternOpacity === "number" &&
    Math.abs(draft.patternOpacity - (theme.patternOpacity ?? 0.35)) > 0.001
  ) {
    result.patternOpacity = draft.patternOpacity;
  }
  if (draft.bubbleStyle) {
    result.bubbleStyle = draft.bubbleStyle;
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

export const ThemeLivePreviewModal: React.FC<ThemeLivePreviewModalProps> = ({
  theme,
  initialOverrides,
  defaultBubbleStyle,
  isFavorite,
  onToggleFavorite,
  onConfirm,
  onClose,
  targetLabel = "المحادثة الحالية",
}) => {
  const [draft, setDraft] = useState<ThemeCustomOverrides>({});

  useEffect(() => {
    if (!theme) return;
    setDraft({
      sentBg: initialOverrides?.sentBg,
      sentText: initialOverrides?.sentText,
      recvBg: initialOverrides?.recvBg,
      recvText: initialOverrides?.recvText,
      scrimOpacity:
        initialOverrides?.scrimOpacity ??
        (theme.backgroundImageUrl ? theme.defaultScrim ?? 0.35 : 0),
      blurPx: initialOverrides?.blurPx ?? 0,
      patternOpacity:
        initialOverrides?.patternOpacity ?? theme.patternOpacity ?? 0.35,
      bubbleStyle: initialOverrides?.bubbleStyle,
    });
  }, [theme, initialOverrides]);

  if (!theme) return null;

  const activeStyle = draft.bubbleStyle ?? defaultBubbleStyle;
  const effectiveScrim =
    draft.scrimOpacity ??
    (theme.backgroundImageUrl ? theme.defaultScrim ?? 0.35 : 0);
  const effectiveBlur = draft.blurPx ?? 0;
  const effectivePatternOpacity =
    draft.patternOpacity ?? theme.patternOpacity ?? 0.35;

  const categoryLabel =
    CHAT_THEME_CATEGORIES.find((c) => c.id === theme.category)?.label.replace(
      /\s*\(\d+\)\s*$/,
      ""
    ) ?? "ثيم مخصص";

  const previewRadiusClass = (sender: "me" | "them") => {
    if (activeStyle === "soft-pill") {
      return sender === "me"
        ? "rounded-[20px] rounded-br-[6px]"
        : "rounded-[20px] rounded-bl-[6px]";
    }
    if (activeStyle === "flat" || activeStyle === "minimal") {
      return "rounded-xl";
    }
    return sender === "me"
      ? "rounded-[16px] rounded-br-[4px]"
      : "rounded-[16px] rounded-bl-[4px]";
  };

  const getSurfaceClass = (sender: "me" | "them") => {
    const isMe = sender === "me";
    if (isMe && draft.sentBg) return "";
    if (!isMe && draft.recvBg) return "border border-white/15";
    if (activeStyle === "outline") {
      return isMe
        ? "bg-transparent border-2 border-sky-400 text-white backdrop-blur-sm"
        : "bg-transparent border border-white/40 text-white backdrop-blur-sm";
    }
    if (activeStyle === "neon-edge") {
      return isMe
        ? "bg-slate-900/90 text-sky-50 border border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.25)]"
        : "bg-slate-900/80 text-slate-100 border border-emerald-400/50 shadow-[0_0_12px_rgba(52,211,153,0.16)]";
    }
    if (activeStyle === "monolith") {
      return isMe
        ? "bg-slate-900 text-white font-medium shadow-md"
        : "bg-white/95 text-slate-900 border border-slate-200 shadow-sm";
    }
    return isMe ? theme.sentBubbleClass : theme.receivedBubbleClass;
  };

  const handleReset = () => {
    setDraft({
      scrimOpacity: theme.backgroundImageUrl ? theme.defaultScrim ?? 0.35 : 0,
      blurPx: 0,
      patternOpacity: theme.patternOpacity ?? 0.35,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] rounded-3xl bg-white dark:bg-[#0D131F] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-white/20 shadow-sm"
              style={{ backgroundColor: theme.previewAccent }}
            >
              <Palette className="w-4 h-4 text-white drop-shadow" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                معاينة فورية: {theme.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span>التصنيف: {categoryLabel}</span>
                <span>·</span>
                <span>التطبيق على: {targetLabel}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(theme.id)}
              title={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
              className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                isFavorite
                  ? "bg-amber-500/15 border-amber-400/50 text-amber-500"
                  : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-amber-500"
              }`}
            >
              <Star
                className={`w-4 h-4 ${isFavorite ? "fill-amber-400 text-amber-400" : ""}`}
              />
              <span>{isFavorite ? "في المفضلة" : "مفضلة"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق المعاينة"
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Live Chat Canvas + Customization Controls */}
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Live Interactive Preview Stage */}
          <div className="lg:col-span-6 p-4 bg-slate-100 dark:bg-[#080C14] flex flex-col justify-center">
            <div
              className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl min-h-[360px] sm:min-h-[420px] flex flex-col justify-between"
              style={{ backgroundImage: theme.backgroundCss }}
            >
              {/* Photo Background Layer */}
              {theme.backgroundImageUrl && (
                <img
                  src={theme.backgroundImageUrl}
                  alt={theme.name}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-all duration-200"
                  style={{
                    filter: effectiveBlur > 0 ? `blur(${effectiveBlur}px)` : undefined,
                    transform: effectiveBlur > 0 ? "scale(1.06)" : undefined,
                  }}
                />
              )}

              {/* Contrast Scrim */}
              {effectiveScrim > 0 && (
                <div
                  className="absolute inset-0 bg-black pointer-events-none transition-opacity"
                  style={{ opacity: effectiveScrim }}
                />
              )}

              {/* Pattern Overlay */}
              {theme.patternUrl && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage: `url("${theme.patternUrl}")`,
                    backgroundRepeat: "repeat",
                    backgroundSize: "240px 240px",
                    opacity: effectivePatternOpacity,
                  }}
                />
              )}

              {/* Simulated Chat Header */}
              <div className="relative z-10 px-3.5 py-2.5 bg-slate-950/55 backdrop-blur-md border-b border-white/10 flex items-center justify-between text-white">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border border-white/25"
                    style={{ backgroundColor: theme.previewAccent }}
                  >
                    ن
                  </div>
                  <div>
                    <div className="text-xs font-bold">معاينة المحادثة</div>
                    <div className="text-[10px] text-emerald-300">متصل الآن · مشفّر بالكامل</div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[10px]">
                  معاينة حية
                </span>
              </div>

              {/* Simulated Conversation Bubbles */}
              <div className="relative z-10 p-3.5 space-y-2.5 flex-1 flex flex-col justify-center">
                <div className="flex justify-end">
                  <div
                    className={`max-w-[82%] px-3.5 py-2 text-xs leading-relaxed shadow-sm ${previewRadiusClass(
                      "them"
                    )} ${getSurfaceClass("them")}`}
                    style={{
                      backgroundColor: draft.recvBg,
                      color: draft.recvText,
                    }}
                  >
                    <div>مرحباً! كيف يبدو هذا الثيم مع خلفية المحادثة؟</div>
                    <div className="text-[9px] opacity-65 mt-1 text-left">10:14 ص</div>
                  </div>
                </div>

                <div className="flex justify-start">
                  <div
                    className={`max-w-[84%] px-3.5 py-2 text-xs leading-relaxed shadow-sm ${previewRadiusClass(
                      "me"
                    )} ${getSurfaceClass("me")}`}
                    style={{
                      backgroundColor: draft.sentBg,
                      color: draft.sentText,
                    }}
                  >
                    <div className="mb-1.5 px-2 py-1 rounded-lg bg-black/15 border-r-2 border-white/60 text-[10px] opacity-85 truncate">
                      رداً على: كيف يبدو هذا الثيم...
                    </div>
                    <div>تناسق الألوان ووضوح الفقاعات ممتازان جداً!</div>
                    <div className="text-[9px] opacity-75 mt-1 flex items-center justify-end gap-1">
                      <span>10:15 ص</span>
                      <span>✓✓</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div
                    className={`max-w-[78%] px-3.5 py-2 text-xs leading-relaxed shadow-sm ${previewRadiusClass(
                      "them"
                    )} ${getSurfaceClass("them")}`}
                    style={{
                      backgroundColor: draft.recvBg,
                      color: draft.recvText,
                    }}
                  >
                    <div>يمكنك تعديل الألوان والتعتيم والتمويه قبل الحفظ ✨</div>
                  </div>
                </div>
              </div>

              {/* Simulated Composer Strip */}
              <div className="relative z-10 px-3 py-2 bg-slate-950/50 backdrop-blur-md border-t border-white/10 flex items-center gap-2 text-white/70 text-[11px]">
                <div className="flex-1 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
                  اكتب رسالة للمعاينة...
                </div>
                <span
                  className="px-3 py-1.5 rounded-xl text-white text-[11px] font-semibold"
                  style={{ backgroundColor: draft.sentBg ?? theme.previewAccent }}
                >
                  إرسال
                </span>
              </div>
            </div>
          </div>

          {/* Customization Controls */}
          <div className="lg:col-span-6 p-4 sm:p-5 space-y-4 overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Sliders className="w-4 h-4 text-sky-500" />
                <span>تخصيص الثيم قبل التطبيق</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1 whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>إعادة الضبط</span>
              </button>
            </div>

            {/* Bubble Style Selector */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                شكل الفقاعات
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BUBBLE_STYLE_OPTIONS.map((opt) => {
                  const selected = activeStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, bubbleStyle: opt.id }))}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium border whitespace-nowrap transition-colors ${
                        selected
                          ? "bg-sky-600 border-sky-500 text-white"
                          : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Outgoing Bubble Color */}
            <div className="space-y-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  لون فقاعاتك (المرسلة)
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] text-slate-400 flex items-center gap-1 cursor-pointer">
                    <span>مخصص</span>
                    <input
                      type="color"
                      value={draft.sentBg ?? theme.previewAccent}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, sentBg: e.target.value }))
                      }
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                  {draft.sentBg && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, sentBg: undefined, sentText: undefined }))
                      }
                      className="text-[10px] text-rose-500 hover:underline"
                    >
                      افتراضي
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {BUBBLE_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={`sent-${hex}`}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, sentBg: hex }))}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      draft.sentBg === hex
                        ? "border-sky-400 scale-110"
                        : "border-slate-300 dark:border-slate-700"
                    }`}
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[10px] text-slate-500">لون النص المرسل:</span>
                <div className="flex items-center gap-1.5">
                  {TEXT_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={`stxt-${hex}`}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, sentText: hex }))}
                      className={`w-5 h-5 rounded-full border ${
                        draft.sentText === hex
                          ? "ring-2 ring-sky-400 border-sky-400"
                          : "border-slate-400/50"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={draft.sentText ?? "#FFFFFF"}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, sentText: e.target.value }))
                    }
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                    title="اختيار لون نص مخصص"
                  />
                </div>
              </div>
            </div>

            {/* Incoming Bubble Color */}
            <div className="space-y-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  لون فقاعات الطرف الآخر (المستلمة)
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] text-slate-400 flex items-center gap-1 cursor-pointer">
                    <span>مخصص</span>
                    <input
                      type="color"
                      value={draft.recvBg ?? "#1E293B"}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, recvBg: e.target.value }))
                      }
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                  {draft.recvBg && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, recvBg: undefined, recvText: undefined }))
                      }
                      className="text-[10px] text-rose-500 hover:underline"
                    >
                      افتراضي
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {BUBBLE_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={`recv-${hex}`}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, recvBg: hex }))}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      draft.recvBg === hex
                        ? "border-sky-400 scale-110"
                        : "border-slate-300 dark:border-slate-700"
                    }`}
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[10px] text-slate-500">لون النص المستلم:</span>
                <div className="flex items-center gap-1.5">
                  {TEXT_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={`rtxt-${hex}`}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, recvText: hex }))}
                      className={`w-5 h-5 rounded-full border ${
                        draft.recvText === hex
                          ? "ring-2 ring-sky-400 border-sky-400"
                          : "border-slate-400/50"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={draft.recvText ?? "#F8FAFC"}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, recvText: e.target.value }))
                    }
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                    title="اختيار لون نص مخصص"
                  />
                </div>
              </div>
            </div>

            {/* Background Scrim, Blur & Pattern Sliders */}
            <div className="space-y-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  تعتيم الخلفية ({Math.round(effectiveScrim * 100)}%)
                </span>
                <input
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={effectiveScrim}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, scrimOpacity: Number(e.target.value) }))
                  }
                  className="w-40 accent-sky-500"
                />
              </div>

              {theme.backgroundImageUrl && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    تمويه الخلفية ({effectiveBlur}px)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    step={1}
                    value={effectiveBlur}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, blurPx: Number(e.target.value) }))
                    }
                    className="w-40 accent-sky-500"
                  />
                </div>
              )}

              {theme.patternUrl && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    وضوح النقش ({Math.round(effectivePatternOpacity * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.05}
                    value={effectivePatternOpacity}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        patternOpacity: Number(e.target.value),
                      }))
                    }
                    className="w-40 accent-sky-500"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B101A] flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
            <span>يمكنك التعديل في أي وقت من إعدادات الثيمات</span>
          </div>
          <div className="flex items-center gap-2 mr-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 rounded-xl bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => onConfirm(theme.id, cleanThemeOverrides(draft, theme))}
              className="min-h-[40px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-sky-600/25 whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              <span>تطبيق الثيم</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
