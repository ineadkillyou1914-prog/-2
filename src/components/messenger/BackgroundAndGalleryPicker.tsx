import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Eye,
  Film,
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Search,
  Star,
  Upload,
} from "lucide-react";
import {
  APP_GALLERY_CATEGORIES,
  APP_GALLERY_IMAGES,
  AppGalleryImage,
} from "../../data/appGallery";
import {
  CHAT_THEMES,
  CHAT_THEME_CATEGORIES,
  ChatThemeCategory,
  ChatThemeDefinition,
  ChatThemeStyle,
} from "../../data/chatThemes";
import {
  BubbleStyle,
  ChatBackgroundPreset,
  CustomBackgroundMedia,
  ThemeCustomOverrides,
} from "../../types/app";
import { ThemeLivePreviewModal } from "./ThemeLivePreviewModal";

const FAVORITES_STORAGE_KEY = "zill_favorite_themes_v1";

function loadStoredFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const BACKGROUND_PRESETS: Array<{
  id: ChatBackgroundPreset;
  label: string;
  swatchClass: string;
}> = [
  { id: "default", label: "افتراضي نظيف", swatchClass: "bg-slate-200 dark:bg-[#0D1119]" },
  { id: "obsidian", label: "داكن ناعم", swatchClass: "bg-[#080A0F]" },
  { id: "abyss", label: "أزرق عميق", swatchClass: "bg-gradient-to-br from-[#071120] to-[#0B2242]" },
  { id: "aurora", label: "شفق زمردي", swatchClass: "bg-gradient-to-br from-[#041C18] via-[#0B2E2B] to-[#0F172A]" },
  { id: "dunes", label: "كثبان دافئة", swatchClass: "bg-gradient-to-br from-[#2B170A] via-[#1C120C] to-[#090C12]" },
  { id: "graphite", label: "جرافيت معدني", swatchClass: "bg-gradient-to-br from-[#181B22] to-[#0E1015]" },
  { id: "grid", label: "شبكة هندسية", swatchClass: "bg-slate-800" },
  { id: "sand", label: "رملي دافئ", swatchClass: "bg-[#E7DEC8] dark:bg-[#191610]" },
  { id: "sage", label: "أخضر هادئ", swatchClass: "bg-[#D5E6DC] dark:bg-[#0E1713]" },
  { id: "rose", label: "غسق وردي", swatchClass: "bg-[#F3D8DF] dark:bg-[#1A0F14]" },
];

interface GalleryAvatarPickerProps {
  selectedUrl: string;
  onSelectUrl: (url: string) => void;
  title?: string;
}

export const GalleryAvatarPicker: React.FC<GalleryAvatarPickerProps> = ({
  selectedUrl,
  onSelectUrl,
  title = `اختر من صور التطبيق (${APP_GALLERY_IMAGES.length} صورة) أو ارفع من الاستوديو`,
}) => {
  const [catFilter, setCatFilter] = useState<string>("الكل");
  const [galleryQuery, setGalleryQuery] = useState("");
  const studioInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = galleryQuery.trim().toLowerCase();
    return APP_GALLERY_IMAGES.filter((img) => {
      if (catFilter !== "الكل" && img.category !== catFilter) return false;
      if (q && !img.title.toLowerCase().includes(q) && !img.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, galleryQuery]);

  const handleStudioImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onSelectUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
          {title}
        </span>
        <button
          type="button"
          onClick={() => studioInputRef.current?.click()}
          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-medium flex items-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>من الاستوديو</span>
        </button>
        <input
          ref={studioInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleStudioImage}
        />
      </div>

      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={galleryQuery}
          onChange={(e) => setGalleryQuery(e.target.value)}
          placeholder={`ابحث في ${APP_GALLERY_IMAGES.length} صورة (فتيات، رجال، أنمي، رومنسي، مهيب، مراقد...)`}
          className="w-full pr-8 pl-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
        />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {APP_GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
              catFilter === cat
                ? "bg-sky-600 text-white"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          لا توجد صور مطابقة للبحث
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-2 max-h-52 overflow-y-auto pr-0.5">
          {filtered.map((img: AppGalleryImage) => {
            const isSelected = selectedUrl === img.url;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => onSelectUrl(img.url)}
                title={`${img.title} · ${img.category}`}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  isSelected
                    ? "border-sky-500 ring-2 ring-sky-500/30 scale-[0.98]"
                    : "border-transparent hover:border-slate-400/50"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {isSelected && (
                  <span className="absolute inset-0 bg-sky-500/25 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white drop-shadow" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ChatBackgroundPickerProps {
  preset: ChatBackgroundPreset;
  customMedia?: CustomBackgroundMedia | null;
  chatThemeId?: string;
  themeOverrides?: ThemeCustomOverrides;
  favoriteThemeIds?: string[];
  defaultBubbleStyle?: BubbleStyle;
  previewTargetLabel?: string;
  onChangePreset: (preset: ChatBackgroundPreset) => void;
  onChangeCustomMedia: (media: CustomBackgroundMedia | null) => void;
  onChangeChatThemeId?: (themeId: string | undefined) => void;
  onApplyThemeWithOverrides?: (
    themeId: string,
    overrides?: ThemeCustomOverrides
  ) => void;
  onToggleFavoriteTheme?: (themeId: string) => void;
  allowInheritLabel?: string;
}

export const ChatBackgroundPicker: React.FC<ChatBackgroundPickerProps> = ({
  preset,
  customMedia,
  chatThemeId,
  themeOverrides,
  favoriteThemeIds,
  defaultBubbleStyle = "smooth",
  previewTargetLabel = "المحادثة",
  onChangePreset,
  onChangeCustomMedia,
  onChangeChatThemeId,
  onApplyThemeWithOverrides,
  onToggleFavoriteTheme,
  allowInheritLabel,
}) => {
  const [tab, setTab] = useState<"themes" | "presets" | "gallery" | "studio">(
    customMedia
      ? customMedia.source === "studio"
        ? "studio"
        : "gallery"
      : chatThemeId || preset === "default"
      ? "themes"
      : "presets"
  );
  const [catFilter, setCatFilter] = useState<string>("الكل");
  const [galleryQuery, setGalleryQuery] = useState("");
  const [themeCategory, setThemeCategory] = useState<
    "all" | "favorites" | ChatThemeCategory
  >("all");
  const [themeStyleFilter, setThemeStyleFilter] = useState<"all" | ChatThemeStyle>("all");
  const [themeQuery, setThemeQuery] = useState("");
  const [localFavorites, setLocalFavorites] = useState<string[]>(loadStoredFavorites);
  const [previewTheme, setPreviewTheme] = useState<ChatThemeDefinition | null>(null);
  const studioMediaRef = useRef<HTMLInputElement | null>(null);

  const effectiveFavorites = favoriteThemeIds ?? localFavorites;

  useEffect(() => {
    if (favoriteThemeIds) {
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteThemeIds));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [favoriteThemeIds]);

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
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const favoriteThemes = useMemo(
    () =>
      effectiveFavorites
        .map((id) => CHAT_THEMES.find((t) => t.id === id))
        .filter((t): t is ChatThemeDefinition => Boolean(t)),
    [effectiveFavorites]
  );

  const filteredGallery = useMemo(() => {
    const q = galleryQuery.trim().toLowerCase();
    return APP_GALLERY_IMAGES.filter((img) => {
      if (catFilter !== "الكل" && img.category !== catFilter) return false;
      if (q && !img.title.toLowerCase().includes(q) && !img.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, galleryQuery]);

  const filteredThemes = useMemo(() => {
    const q = themeQuery.trim().toLowerCase();
    return CHAT_THEMES.filter((t) => {
      if (themeCategory === "favorites") {
        if (!effectiveFavorites.includes(t.id)) return false;
      } else if (
        themeCategory !== "all" &&
        t.category !== themeCategory &&
        !t.tags?.includes(themeCategory)
      ) {
        return false;
      }
      if (themeStyleFilter !== "all" && t.styleMode !== themeStyleFilter) return false;
      if (q) {
        const catLabel =
          CHAT_THEME_CATEGORIES.find((c) => c.id === t.category)?.label.toLowerCase() ?? "";
        const tagLabels = (t.tags ?? [])
          .map((tg) => CHAT_THEME_CATEGORIES.find((c) => c.id === tg)?.label.toLowerCase() ?? "")
          .join(" ");
        if (
          !t.name.toLowerCase().includes(q) &&
          !catLabel.includes(q) &&
          !tagLabels.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [effectiveFavorites, themeCategory, themeStyleFilter, themeQuery]);

  const handleStudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith("video/")) {
      const videoUrl = URL.createObjectURL(file);
      onChangeChatThemeId?.(undefined);
      onChangePreset("custom-media");
      onChangeCustomMedia({
        kind: "video",
        url: videoUrl,
        name: file.name,
        dim: customMedia?.dim ?? 0.45,
        source: "studio",
      });
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      // Compress large studio images to keep storage smooth
      const img = new Image();
      img.onload = () => {
        const maxDim = 1440;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.82);
        onChangeChatThemeId?.(undefined);
        onChangePreset("custom-media");
        onChangeCustomMedia({
          kind: "image",
          url: compressed,
          name: file.name,
          dim: customMedia?.dim ?? 0.4,
          source: "studio",
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
          {[
            { id: "themes", label: `ثيمات المحادثات (${CHAT_THEMES.length})` },
            { id: "presets", label: "ألوان بسيطة" },
            { id: "gallery", label: `صور التطبيق (${APP_GALLERY_IMAGES.length})` },
            { id: "studio", label: "صورة / فيديو من الاستوديو" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                tab === t.id
                  ? "bg-white dark:bg-slate-800 text-sky-500 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {(customMedia || chatThemeId || preset !== "default") && (
          <button
            type="button"
            onClick={() => {
              onChangeCustomMedia(null);
              onChangeChatThemeId?.(undefined);
              onChangePreset("default");
            }}
            className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 text-rose-500 text-[11px] font-medium flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{allowInheritLabel ?? "إزالة الخلفية"}</span>
          </button>
        )}
      </div>

      {tab === "themes" && (
        <div className="space-y-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800">
          {/* Quick-Access Favorites Shelf */}
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/75 border border-amber-400/25 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-500">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>المفضلة السريعة ({favoriteThemes.length})</span>
              </div>
              <span className="text-[10px] text-slate-400">
                اضغط على أي ثيم للمعاينة الفورية والتعديل قبل التطبيق
              </span>
            </div>

            {favoriteThemes.length > 0 ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {favoriteThemes.map((t) => {
                  const isActive = !customMedia && chatThemeId === t.id;
                  return (
                    <div
                      key={`fav-shelf-${t.id}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => setPreviewTheme(t)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPreviewTheme(t);
                        }
                      }}
                      className={`group relative w-28 shrink-0 rounded-xl overflow-hidden border text-right cursor-pointer transition-all ${
                        isActive
                          ? "border-sky-500 ring-2 ring-sky-500/30"
                          : "border-slate-200 dark:border-slate-800 hover:border-amber-400/60"
                      }`}
                    >
                      <div
                        className="h-12 relative"
                        style={{ backgroundImage: t.backgroundCss }}
                      >
                        {t.backgroundImageUrl && (
                          <img
                            src={t.backgroundImageUrl}
                            alt={t.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 bg-black/25" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFav(t.id);
                          }}
                          title="إزالة من المفضلة"
                          className="absolute top-1 left-1 w-5 h-5 rounded-full bg-black/55 text-amber-400 flex items-center justify-center hover:bg-black/80"
                        >
                          <Star className="w-3 h-3 fill-amber-400" />
                        </button>
                      </div>
                      <div className="px-1.5 py-1 bg-white dark:bg-[#0D131F] text-[10px] font-medium truncate text-slate-700 dark:text-slate-200">
                        {t.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-[11px] text-slate-400 py-1">
                لا توجد ثيمات مفضلة بعد — اضغط على ★ في أي ثيم لإضافته للوصول السريع هنا.
              </div>
            )}
          </div>

          {/* Search + Style Filter (Realistic / Cartoon / Minimal) */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[160px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={themeQuery}
                onChange={(e) => setThemeQuery(e.target.value)}
                placeholder={`ابحث في ${CHAT_THEMES.length} ثيم (مكة، المراقد، ورود، رومنسي، أنمي، بنات، اولاد، كرة قدم، حيوانات...)`}
                className="w-full pr-8 pl-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 rounded-xl">
              {(
                [
                  { id: "all", label: "الكل" },
                  { id: "realistic", label: "واقعي" },
                  { id: "cartoon", label: "كرتوني" },
                  { id: "minimal", label: "بسيط" },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setThemeStyleFilter(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors whitespace-nowrap ${
                    themeStyleFilter === st.id
                      ? "bg-sky-600 text-white"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Theme Categories (includes Favorites tab + full semantic classification) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setThemeCategory("favorites")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors ${
                themeCategory === "favorites"
                  ? "bg-amber-500 text-slate-950 font-semibold"
                  : "bg-white dark:bg-slate-900 border border-amber-400/35 text-amber-500"
              }`}
            >
              <Star
                className={`w-3 h-3 ${
                  themeCategory === "favorites" ? "fill-slate-950" : "fill-amber-400"
                }`}
              />
              <span>المفضلة ({effectiveFavorites.length})</span>
            </button>

            {CHAT_THEME_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setThemeCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  themeCategory === cat.id
                    ? "bg-sky-600 text-white"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Themes Grid */}
          {filteredThemes.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              {themeCategory === "favorites"
                ? "لا توجد ثيمات في المفضلة حتى الآن"
                : "لا توجد ثيمات مطابقة لهذا البحث"}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-80 overflow-y-auto pr-0.5">
              {filteredThemes.map((t) => {
                const isSelected = !customMedia && chatThemeId === t.id;
                const isFav = effectiveFavorites.includes(t.id);
                const styleLabel =
                  t.styleMode === "realistic"
                    ? "واقعي"
                    : t.styleMode === "cartoon"
                    ? "كرتوني"
                    : "بسيط";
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
                    className={`group relative rounded-2xl overflow-hidden border-2 text-right cursor-pointer transition-all ${
                      isSelected
                        ? "border-sky-500 ring-2 ring-sky-500/30 scale-[0.98]"
                        : "border-slate-200/60 dark:border-slate-800 hover:border-sky-400/60"
                    }`}
                  >
                    <div
                      className="h-28 w-full relative p-2 flex flex-col justify-between overflow-hidden"
                      style={{ backgroundImage: t.backgroundCss }}
                    >
                      {t.backgroundImageUrl && (
                        <img
                          src={t.backgroundImageUrl}
                          alt={t.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      )}
                      {t.backgroundImageUrl && (
                        <div
                          className="absolute inset-0 bg-black pointer-events-none"
                          style={{ opacity: t.defaultScrim ?? 0.35 }}
                        />
                      )}
                      {t.patternUrl && (
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            backgroundImage: `url("${t.patternUrl}")`,
                            backgroundRepeat: "repeat",
                            backgroundSize: "160px 160px",
                            opacity: t.patternOpacity ?? 0.35,
                          }}
                        />
                      )}
                      <div className="relative z-10 flex items-center justify-between gap-1">
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[9px] font-semibold backdrop-blur-sm ${
                            t.isDark
                              ? "bg-black/50 text-white/95"
                              : "bg-white/80 text-slate-800"
                          }`}
                        >
                          {styleLabel}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleFav(t.id);
                            }}
                            title={isFav ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                            className={`w-6 h-6 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
                              isFav
                                ? "bg-amber-500/90 text-white"
                                : "bg-black/45 text-white/80 hover:text-amber-300"
                            }`}
                          >
                            <Star className={`w-3 h-3 ${isFav ? "fill-white" : ""}`} />
                          </button>
                          {isSelected && (
                            <span className="w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center shadow">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Mini Preview Chat Bubbles */}
                      <div className="relative z-10 space-y-1">
                        <div className="flex justify-end">
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[8px] truncate max-w-[75%] ${t.receivedBubbleClass}`}
                          >
                            أهلاً بك
                          </span>
                        </div>
                        <div className="flex justify-start">
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[8px] truncate max-w-[75%] ${t.sentBubbleClass}`}
                          >
                            معاينة وتعديل
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-2 py-1.5 bg-white dark:bg-[#0F141F] flex items-center justify-between gap-1">
                      <span className="text-[10px] font-medium truncate text-slate-700 dark:text-slate-200">
                        {t.name}
                      </span>
                      <span className="flex items-center gap-1 shrink-0 text-[9px] text-sky-500">
                        <Eye className="w-3 h-3" />
                        <Palette className="w-3 h-3 opacity-70" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "presets" && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {BACKGROUND_PRESETS.map((bg) => {
            const isSelected = !customMedia && !chatThemeId && preset === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => {
                  onChangeCustomMedia(null);
                  onChangeChatThemeId?.(undefined);
                  onChangePreset(bg.id);
                }}
                className={`p-2 rounded-xl border text-right flex items-center gap-2 transition-colors ${
                  isSelected
                    ? "border-sky-500 bg-sky-500/10 text-sky-500"
                    : "border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md border border-white/15 shrink-0 ${bg.swatchClass}`}
                />
                <span className="text-[11px] font-medium truncate">{bg.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {tab === "gallery" && (
        <div className="space-y-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={galleryQuery}
              onChange={(e) => setGalleryQuery(e.target.value)}
              placeholder={`ابحث في ${APP_GALLERY_IMAGES.length} صورة (فتيات، رجال، أنمي، رومنسي، مهيب، مراقد...)`}
              className="w-full pr-8 pl-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {APP_GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap ${
                  catFilter === cat
                    ? "bg-sky-600 text-white"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-0.5">
            {filteredGallery.map((img) => {
              const isSelected = customMedia?.url === img.url;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    onChangePreset("custom-media");
                    onChangeCustomMedia({
                      kind: "image",
                      url: img.url,
                      name: img.title,
                      dim: customMedia?.dim ?? 0.4,
                      source: "app",
                    });
                  }}
                  className={`group relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                    isSelected
                      ? "border-sky-500 ring-2 ring-sky-500/30"
                      : "border-transparent hover:border-slate-400/50"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-1 bg-gradient-to-t from-black/80 to-transparent text-[9px] text-white truncate text-center">
                    {img.title}
                  </div>
                  {isSelected && (
                    <span className="absolute top-1 left-1 w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === "studio" && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#131926] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-300 space-y-0.5 text-center sm:text-right">
              <div className="font-semibold">رفع صورة أو فيديو من جهازك</div>
              <div className="text-[11px] text-slate-400">
                يدعم الصور (JPG, PNG, WebP) والفيديو المتحرك الصامت (MP4, WebM)
              </div>
            </div>
            <button
              type="button"
              onClick={() => studioMediaRef.current?.click()}
              className="min-h-[40px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center gap-2 shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>اختيار صورة أو فيديو</span>
            </button>
            <input
              ref={studioMediaRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={handleStudioUpload}
            />
          </div>

          {customMedia && customMedia.source === "studio" && (
            <div className="relative h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-black">
              {customMedia.kind === "video" ? (
                <video
                  src={customMedia.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={customMedia.url}
                  alt={customMedia.name || "خلفية"}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/65 text-white text-[10px] flex items-center gap-1.5">
                {customMedia.kind === "video" ? (
                  <Film className="w-3 h-3 text-sky-400" />
                ) : (
                  <ImageIcon className="w-3 h-3 text-emerald-400" />
                )}
                <span className="truncate max-w-[180px]">
                  {customMedia.name || "خلفية مخصصة"}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {customMedia && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-400 whitespace-nowrap">
            درجة التعتيم لوضوح الرسائل ({Math.round((customMedia.dim ?? 0.4) * 100)}%)
          </span>
          <input
            type="range"
            min={0.1}
            max={0.85}
            step={0.05}
            value={customMedia.dim ?? 0.4}
            onChange={(e) =>
              onChangeCustomMedia({
                ...customMedia,
                dim: Number(e.target.value),
              })
            }
            className="w-40 accent-sky-500"
          />
        </div>
      )}

      <ThemeLivePreviewModal
        theme={previewTheme}
        initialOverrides={
          previewTheme && chatThemeId === previewTheme.id ? themeOverrides : undefined
        }
        defaultBubbleStyle={defaultBubbleStyle}
        isFavorite={previewTheme ? effectiveFavorites.includes(previewTheme.id) : false}
        onToggleFavorite={handleToggleFav}
        targetLabel={previewTargetLabel}
        onConfirm={(themeId, overrides) => {
          onChangeCustomMedia(null);
          onChangePreset("default");
          if (onApplyThemeWithOverrides) {
            onApplyThemeWithOverrides(themeId, overrides);
          } else {
            onChangeChatThemeId?.(themeId);
          }
          setPreviewTheme(null);
        }}
        onClose={() => setPreviewTheme(null)}
      />
    </div>
  );
};
