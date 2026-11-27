import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  Globe,
  Loader2,
  Megaphone,
  PackageCheck,
  Power,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Smartphone,
  UploadCloud,
} from "lucide-react";
import { AppReleaseConfig, ReleaseUpdateMode, StealthConfig } from "../../types/app";
import { AssetLinksCheckResult } from "../../hooks/useAppReleaseControl";

interface PlayPublishAndUpdatesTabProps {
  release: AppReleaseConfig | null;
  clientBuild: number;
  stealthConfig: StealthConfig;
  onPublishRelease: (
    nextConfig: Partial<AppReleaseConfig>,
    devKey?: string
  ) => Promise<{ ok: boolean; release?: AppReleaseConfig; error?: string }>;
  onVerifyAssetLinks: () => Promise<AssetLinksCheckResult>;
  onApplyUpdate: () => Promise<void>;
}

export const PlayPublishAndUpdatesTab: React.FC<PlayPublishAndUpdatesTabProps> = ({
  release,
  clientBuild,
  stealthConfig,
  onPublishRelease,
  onVerifyAssetLinks,
  onApplyUpdate,
}) => {
  const currentOrigin =
    typeof window !== "undefined" ? window.location.origin : "https://your-domain.com";

  const [packageName, setPackageName] = useState(
    release?.playStore.packageName ?? "com.nadhir.calculator"
  );
  const [hostUrl, setHostUrl] = useState(
    release?.playStore.hostUrl || currentOrigin
  );
  const [shaInput, setShaInput] = useState(
    (release?.playStore.sha256Fingerprints ?? []).join("\n")
  );
  const [appName, setAppName] = useState(
    release?.playStore.appName || stealthConfig.customAppName || "الحاسبة العلمية"
  );
  const [shortName, setShortName] = useState(
    release?.playStore.shortName || stealthConfig.customAppName || "الحاسبة"
  );

  const [version, setVersion] = useState(release?.version ?? "1.0.0");
  const [buildNumber, setBuildNumber] = useState<number>(release?.buildNumber ?? 1);
  const [minSupportedBuild, setMinSupportedBuild] = useState<number>(
    release?.minSupportedBuild ?? 1
  );
  const [updateMode, setUpdateMode] = useState<ReleaseUpdateMode>(
    release?.updateMode ?? "optional"
  );
  const [releaseNotes, setReleaseNotes] = useState(
    release?.releaseNotes ?? ""
  );
  const [announcementBanner, setAnnouncementBanner] = useState(
    release?.announcementBanner ?? ""
  );
  const [maintenanceMode, setMaintenanceMode] = useState(
    Boolean(release?.maintenanceMode)
  );
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    release?.maintenanceMessage ??
      "التطبيق في وضع الصيانة لتطبيق تحديثات جديدة، سيعود للعمل خلال لحظات."
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [assetCheck, setAssetCheck] = useState<AssetLinksCheckResult | null>(null);
  const [checkingAssets, setCheckingAssets] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [buildingAab, setBuildingAab] = useState(false);
  const [aabResult, setAabResult] = useState<{
    ok: boolean;
    aabFilename?: string;
    aabSizeBytes?: number;
    zipFilename?: string;
    sha256Fingerprints?: string[];
    downloadAabUrl?: string;
    downloadZipUrl?: string;
    error?: string;
    needsPublicDeploy?: boolean;
    kitDownloadUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (!release) return;
    setPackageName(release.playStore.packageName);
    setHostUrl(release.playStore.hostUrl || currentOrigin);
    setShaInput(release.playStore.sha256Fingerprints.join("\n"));
    setAppName(release.playStore.appName);
    setShortName(release.playStore.shortName);
    setVersion(release.version);
    setBuildNumber(release.buildNumber);
    setMinSupportedBuild(release.minSupportedBuild);
    setUpdateMode(release.updateMode);
    setReleaseNotes(release.releaseNotes);
    setAnnouncementBanner(release.announcementBanner);
    setMaintenanceMode(release.maintenanceMode);
    setMaintenanceMessage(release.maintenanceMessage);
  }, [release, currentOrigin]);

  const copyCmd = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleSaveAndPublish = async (bumpPatch = false) => {
    setSaving(true);
    setFeedback(null);

    let targetVersion = version.trim() || "1.0.0";
    let targetBuild = Math.max(1, Math.floor(Number(buildNumber) || 1));

    if (bumpPatch) {
      targetBuild = (release?.buildNumber ?? targetBuild) + 1;
      const parts = targetVersion.split(".").map((n) => parseInt(n, 10));
      if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
        targetVersion = `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
      }
      setVersion(targetVersion);
      setBuildNumber(targetBuild);
    }

    const fingerprints = shaInput
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const devKey = stealthConfig.secretCode
      ? `${stealthConfig.secretCode}:LucidAbyss`
      : "LucidAbyss";

    const res = await onPublishRelease(
      {
        version: targetVersion,
        buildNumber: targetBuild,
        minSupportedBuild: Math.min(
          targetBuild,
          Math.max(1, Math.floor(Number(minSupportedBuild) || 1))
        ),
        updateMode,
        releaseNotes,
        announcementBanner,
        maintenanceMode,
        maintenanceMessage,
        playStore: {
          packageName: packageName.trim(),
          hostUrl: hostUrl.trim() || currentOrigin,
          sha256Fingerprints: fingerprints,
          appName: appName.trim() || "الحاسبة العلمية",
          shortName: shortName.trim() || "الحاسبة",
          themeColor: release?.playStore.themeColor ?? "#0284c7",
          backgroundColor: release?.playStore.backgroundColor ?? "#090C12",
        },
      },
      devKey
    );

    setSaving(false);
    if (res.ok) {
      setFeedback({
        ok: true,
        text: bumpPatch
          ? `تم نشر الإصدار الجديد v${targetVersion} (Build #${targetBuild}) وتحديث ملفات Google Play فوراً.`
          : "تم حفظ إعدادات Google Play والتحديثات عن بُعد وتفعيلها على الخادم بنجاح.",
      });
      const check = await onVerifyAssetLinks();
      setAssetCheck(check);
    } else {
      setFeedback({
        ok: false,
        text: res.error || "تعذر حفظ الإعدادات.",
      });
    }
  };

  const handleCheckAssets = async () => {
    setCheckingAssets(true);
    const res = await onVerifyAssetLinks();
    setAssetCheck(res);
    setCheckingAssets(false);
  };

  const derivedSharedOrigin = currentOrigin.includes("ais-dev-")
    ? currentOrigin.replace("ais-dev-", "ais-pre-")
    : "";

  const handleBuildAndDownloadAab = async () => {
    setBuildingAab(true);
    setAabResult(null);
    setFeedback(null);

    const devKey = stealthConfig.secretCode
      ? `${stealthConfig.secretCode}:LucidAbyss`
      : "LucidAbyss";

    const targetHost = (hostUrl.trim() || derivedSharedOrigin || currentOrigin).replace(/\/+$/, "");

    try {
      const resp = await fetch("/api/app/build-aab", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-dev-key": devKey,
        },
        body: JSON.stringify({
          packageName: packageName.trim(),
          hostUrl: targetHost,
          appName: appName.trim() || "الحاسبة العلمية",
          shortName: shortName.trim() || "الحاسبة",
          version: version.trim() || "1.0.0",
          buildNumber: Math.max(1, Math.floor(Number(buildNumber) || 1)),
          themeColor: release?.playStore.themeColor ?? "#0284c7",
          backgroundColor: release?.playStore.backgroundColor ?? "#090C12",
        }),
      });

      const data = (await resp.json()) as {
        ok: boolean;
        aabFilename?: string;
        aabSizeBytes?: number;
        zipFilename?: string;
        sha256Fingerprints?: string[];
        downloadAabUrl?: string;
        downloadZipUrl?: string;
        error?: string;
        needsPublicDeploy?: boolean;
        kitDownloadUrl?: string;
      };

      setAabResult(data);

      if (data.ok && data.downloadAabUrl) {
        if (data.sha256Fingerprints && data.sha256Fingerprints.length > 0) {
          const existing = shaInput
            .split(/[\n,;]+/)
            .map((s) => s.trim())
            .filter(Boolean);
          const merged = Array.from(new Set([...existing, ...data.sha256Fingerprints]));
          setShaInput(merged.join("\n"));
        }
        const a = document.createElement("a");
        a.href = data.downloadAabUrl;
        a.download = data.aabFilename || "app-release-bundle.aab";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch {
      setAabResult({
        ok: false,
        error: "تعذر الاتصال بالخادم لبناء حزمة .aab. تأكد من اتصالك وأعد المحاولة.",
        kitDownloadUrl: "/api/app/android-aab-kit.zip",
      });
    } finally {
      setBuildingAab(false);
    }
  };

  const effectiveHost = (hostUrl.trim() || derivedSharedOrigin || currentOrigin).replace(/\/+$/, "");
  const bubblewrapInitCmd = `npx @bubblewrap/cli init --manifest="${effectiveHost}/manifest-calculator.webmanifest"`;
  const bubblewrapBuildCmd = `npx @bubblewrap/cli build`;

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-6">
      {/* Header Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-1">
          <div className="text-xs text-slate-400">الإصدار الحي على الخادم</div>
          <div className="text-base font-bold font-mono-tabular text-sky-500">
            v{release?.version ?? version} · Build #{release?.buildNumber ?? buildNumber}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular">
            نسخة جهازك الحالية: Build #{clientBuild}
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-1">
          <div className="text-xs text-slate-400">حالة النشر على Google Play (TWA)</div>
          <div className="text-sm font-semibold flex items-center gap-1.5">
            {(release?.playStore.sha256Fingerprints.length ?? 0) > 0 ? (
              <span className="text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                بصمة SHA-256 مربوطة
              </span>
            ) : (
              <span className="text-amber-500 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                بانتظار بصمة SHA-256 من Play Console
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
            {packageName}
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-1">
          <div className="text-xs text-slate-400">آلية التحديث الحالية</div>
          <div className="text-sm font-semibold">
            {maintenanceMode
              ? "وضع الصيانة الشامل مفعّل"
              : updateMode === "force"
              ? "تحديث إجباري لجميع المستخدمين"
              : updateMode === "optional"
              ? "إشعار تحديث فوري داخل التطبيق"
              : "تحديث صامت تلقائي في الخلفية"}
          </div>
          <div className="text-[11px] text-slate-400">
            التحديثات الويب تصل عبر السيرفر بدون انتظار مراجعة المتجر
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2 ${
            feedback.ok
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
              : "bg-rose-500/10 border-rose-500/30 text-rose-500"
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* SECTION 1: REMOTE UPDATES & LIVE CONTROL */}
      <section className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-sky-500" />
              <span>التحكم بالتحديثات عن بُعد (OTA) وإدارة الإصدار</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              عند تعديل الكود أو رفع نسخة جديدة على السيرفر، ادفع التحديث من هنا ليصل لكل مستخدمي Google Play والويب فوراً.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveAndPublish(true)}
              className="min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Rocket className="w-4 h-4" />
              <span>إطلاق إصدار جديد (+1)</span>
            </button>
            <button
              type="button"
              onClick={() => void onApplyUpdate()}
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-xs font-medium flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تحديث كاش هذا الجهاز</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">رقم الإصدار (Version)</label>
            <input
              type="text"
              dir="ltr"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="1.0.0"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">رقم البناء (Build #)</label>
            <input
              type="number"
              min={1}
              dir="ltr"
              value={buildNumber}
              onChange={(e) => setBuildNumber(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">أدنى بناء مسموح (Force Min)</label>
            <input
              type="number"
              min={1}
              max={buildNumber}
              dir="ltr"
              value={minSupportedBuild}
              onChange={(e) =>
                setMinSupportedBuild(Math.max(1, Number(e.target.value) || 1))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">سلوك التحديث للمستخدمين</label>
            <select
              value={updateMode}
              onChange={(e) => setUpdateMode(e.target.value as ReleaseUpdateMode)}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
            >
              <option value="silent">تحديث صامت تلقائي</option>
              <option value="optional">إشعار تحديث اختياري</option>
              <option value="force">تحديث إجباري فوري</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">ملاحظات الإصدار (Release Notes)</label>
            <textarea
              rows={2}
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              placeholder="ما الجديد في هذا التحديث..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5 text-sky-500" />
              <span>إعلان حي للمستخدمين (اختياري — اتركه فارغاً لإخفائه)</span>
            </label>
            <textarea
              rows={2}
              value={announcementBanner}
              onChange={(e) => setAnnouncementBanner(e.target.value)}
              placeholder="مثال: يتوفر تحسين جديد لمعرض الصور والفيديوهات..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500 resize-none"
            />
          </div>
        </div>

        {/* Global Maintenance Toggle */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold flex items-center gap-2">
                <Power
                  className={`w-4 h-4 ${
                    maintenanceMode ? "text-rose-500" : "text-emerald-500"
                  }`}
                />
                <span>وضع الصيانة الشامل (على مستوى السيرفر لجميع المستخدمين)</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                يوقف وصول المستخدمين مؤقتاً أثناء إجراء صيانة أو تحديث كبير مع إبقاء دخول المطور متاحاً.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMaintenanceMode((m) => !m)}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                maintenanceMode
                  ? "bg-rose-600 text-white"
                  : "bg-emerald-500/15 text-emerald-500"
              }`}
            >
              {maintenanceMode ? "وضع الصيانة مفعّل" : "التطبيق يعمل بشكل طبيعي"}
            </button>
          </div>
          {maintenanceMode && (
            <input
              type="text"
              value={maintenanceMessage}
              onChange={(e) => setMaintenanceMessage(e.target.value)}
              placeholder="رسالة الصيانة الظاهرة للمستخدمين..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
            />
          )}
        </div>
      </section>

      {/* SECTION 2: GOOGLE PLAY TWA CONFIGURATION & ASSETLINKS */}
      <section className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-500" />
              <span>إعدادات النشر على Google Play (حزمة Android .aab / TWA)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              يربط تطبيق Android على متجر Google Play بنطاقك الحي عبر{" "}
              <code dir="ltr" className="font-mono-tabular text-sky-500">
                /.well-known/assetlinks.json
              </code>{" "}
              ليعمل بملء الشاشة بدون شريط متصفح، وتصل تحديثاتك إليه مباشرة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={buildingAab}
              onClick={() => void handleBuildAndDownloadAab()}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              {buildingAab ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <PackageCheck className="w-4 h-4" />
              )}
              <span>
                {buildingAab ? "جاري بناء ملف .aab..." : "بناء وتحميل ملف .aab مباشرة"}
              </span>
            </button>
            <a
              href={`/api/app/android-aab-kit.zip?host=${encodeURIComponent(effectiveHost)}`}
              download="google-play-aab-kit.zip"
              className="min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <FileArchive className="w-4 h-4" />
              <span>حزمة البناء السريع (.zip)</span>
            </a>
            <a
              href="/api/app/twa-manifest"
              download="twa-manifest.json"
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-xs font-medium flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>twa-manifest.json</span>
            </a>
            <button
              type="button"
              onClick={() => void handleCheckAssets()}
              disabled={checkingAssets}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-xs font-medium flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-sky-500" />
              <span>{checkingAssets ? "جاري الفحص..." : "فحص assetlinks.json"}</span>
            </button>
          </div>
        </div>

        {aabResult && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-2.5 ${
              aabResult.ok
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                : "bg-amber-500/10 border-amber-500/30 text-amber-500"
            }`}
          >
            {aabResult.ok ? (
              <>
                <div className="font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    تم بناء ملف Google Play بصيغة .aab بنجاح (
                    {aabResult.aabFilename} ·{" "}
                    {((aabResult.aabSizeBytes ?? 0) / (1024 * 1024)).toFixed(2)} MB)
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {aabResult.downloadAabUrl && (
                    <a
                      href={aabResult.downloadAabUrl}
                      download={aabResult.aabFilename || "app-release-bundle.aab"}
                      className="min-h-[36px] px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تنزيل ملف .aab</span>
                    </a>
                  )}
                  {aabResult.downloadZipUrl && (
                    <a
                      href={aabResult.downloadZipUrl}
                      download={aabResult.zipFilename || "play-bundle.zip"}
                      className="min-h-[36px] px-3.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <FileArchive className="w-3.5 h-3.5" />
                      <span>تنزيل الحزمة + مفتاح التوقيع (.zip)</span>
                    </a>
                  )}
                </div>
                {aabResult.sha256Fingerprints && aabResult.sha256Fingerprints.length > 0 && (
                  <div className="text-[11px] text-slate-300">
                    تمت إضافة بصمة SHA-256 تلقائياً للحقل أدناه — اضغط{" "}
                    <strong>حفظ كل الإعدادات</strong> لتفعيلها في assetlinks.json.
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{aabResult.error}</span>
                </div>
                {aabResult.needsPublicDeploy && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {derivedSharedOrigin && (
                      <button
                        type="button"
                        onClick={() => setHostUrl(derivedSharedOrigin)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-medium"
                      >
                        تعبئة رابط النشر (ais-pre)
                      </button>
                    )}
                    <a
                      href={`/api/app/android-aab-kit.zip?host=${encodeURIComponent(effectiveHost)}`}
                      download="google-play-aab-kit.zip"
                      className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تحميل حزمة البناء عبر GitHub / الجهاز (.zip)</span>
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">معرّف الحزمة (Android Package ID)</label>
            <input
              type="text"
              dir="ltr"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              placeholder="com.nadhir.calculator"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">الرابط العام المنشور (Production HTTPS URL)</label>
            <div className="flex gap-1.5">
              <input
                type="text"
                dir="ltr"
                value={hostUrl}
                onChange={(e) => setHostUrl(e.target.value)}
                placeholder="https://your-app.run.app"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
              />
              {derivedSharedOrigin && (
                <button
                  type="button"
                  onClick={() => setHostUrl(derivedSharedOrigin)}
                  className="px-3 rounded-xl bg-sky-600/15 text-sky-500 text-[11px] font-medium whitespace-nowrap"
                >
                  رابط النشر
                </button>
              )}
              <button
                type="button"
                onClick={() => setHostUrl(currentOrigin)}
                className="px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-[11px] font-medium whitespace-nowrap"
              >
                الرابط الحالي
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">اسم التطبيق في المتجر</label>
            <input
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">الاسم المختصر أسفل الأيقونة</label>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-slate-400">
            بصمة شهادة التوقيع SHA-256 (من Google Play Console → App Signing أو keytool)
          </label>
          <textarea
            rows={2}
            dir="ltr"
            value={shaInput}
            onChange={(e) => setShaInput(e.target.value)}
            placeholder="AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular focus:outline-none focus:border-sky-500"
          />
        </div>

        {assetCheck && (
          <div
            className={`p-3 rounded-xl border text-xs space-y-1.5 ${
              assetCheck.ok
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                : "bg-amber-500/10 border-amber-500/30 text-amber-500"
            }`}
          >
            <div className="font-semibold flex items-center justify-between gap-2">
              <span>
                {assetCheck.ok
                  ? `ملف assetlinks.json جاهز ومربوط بحزمة ${assetCheck.packageName}`
                  : "المسار /.well-known/assetlinks.json يعمل لكن يلزمه إضافة بصمة SHA-256 بعد توقيع حزمة .aab"}
              </span>
              <a
                href="/.well-known/assetlinks.json"
                target="_blank"
                rel="noopener noreferrer"
                className="underline flex items-center gap-1 text-[11px]"
              >
                <span>فتح الملف</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            {assetCheck.rawText && (
              <pre
                dir="ltr"
                className="p-2 rounded-lg bg-black/20 text-[11px] font-mono-tabular overflow-x-auto text-slate-200"
              >
                {assetCheck.rawText}
              </pre>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveAndPublish(false)}
            className="min-h-[42px] px-5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2"
          >
            <Globe className="w-4 h-4" />
            <span>{saving ? "جاري الحفظ..." : "حفظ كل الإعدادات وتطبيقها على الخادم"}</span>
          </button>
          <span className="text-[11px] text-slate-400">
            آخر تحديث للخادم:{" "}
            <span className="font-mono-tabular">
              {release?.updatedAt
                ? new Date(release.updatedAt).toLocaleString("ar-SA")
                : "الآن"}
            </span>
          </span>
        </div>
      </section>

      {/* SECTION 3: STEP-BY-STEP GOOGLE PLAY CONSOLE GUIDE & CLI COMMANDS */}
      <section className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#121722] space-y-3">
        <h3 className="text-sm font-semibold">خطوات بناء ملف .aab ورفعه إلى Google Play Console</h3>
        <ol className="text-xs text-slate-500 dark:text-slate-300 space-y-2 leading-relaxed list-decimal list-inside">
          <li>
            انشر التطبيق أولاً عبر زر <strong>Share / Deploy</strong> لتحصل على رابط HTTPS دائم، ثم ضع ذلك الرابط في حقل <strong>الرابط العام المنشور</strong> أعلاه واحفظ الإعدادات.
          </li>
          <li>
            على جهازك (مع Node.js و JDK 17+)، حمّل ملف <strong>twa-manifest.json</strong> من الزر الأخضر أعلاه، أو شغّل أمر Bubblewrap التالي لتوليد مشروع Android وتوليد مفتاح التوقيع:
          </li>
        </ol>

        <div className="space-y-2">
          {[
            { id: "init", label: "1. تهيئة مشروع Android من المانيفست", cmd: bubblewrapInitCmd },
            { id: "build", label: "2. بناء حزمة المتجر (.aab) و APK للاختبار", cmd: bubblewrapBuildCmd },
          ].map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-slate-400 mb-1">{item.label}</div>
                <code
                  dir="ltr"
                  className="block text-xs font-mono-tabular text-sky-500 truncate"
                >
                  {item.cmd}
                </code>
              </div>
              <button
                type="button"
                onClick={() => copyCmd(item.id, item.cmd)}
                className="min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs flex items-center gap-1 shrink-0"
              >
                {copiedId === item.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedId === item.id ? "نُسخ" : "نسخ"}</span>
              </button>
            </div>
          ))}
        </div>

        <ol start={3} className="text-xs text-slate-500 dark:text-slate-300 space-y-2 leading-relaxed list-decimal list-inside">
          <li>
            ارفع ملف <code dir="ltr" className="font-mono-tabular">app-release-bundle.aab</code> في حسابك على <strong>Google Play Console</strong> ضمن اختبار داخلي أو إنتاج، ثم انسخ بصمة <strong>SHA-256</strong> من قسم <strong>Setup → App signing</strong>.
          </li>
          <li>
            ألصق بصمة SHA-256 في الحقل أعلاه واضغط <strong>حفظ كل الإعدادات</strong>، فيتفعّل <code dir="ltr" className="font-mono-tabular">assetlinks.json</code> تلقائياً ويفتح التطبيق على أجهزة Android كأنه تطبيق أصيل 100% بدون شريط عنوان.
          </li>
          <li>
            <strong>التحديثات المستمرة:</strong> كل تحديث تنشره على الويب + تضغط فيه <strong>إطلاق إصدار جديد (+1)</strong> هنا سيصل لجميع مستخدمي Google Play فوراً (بشكل صامت أو بإشعار أو تحديث إجباري) دون الحاجة لإعادة رفع ملف <code dir="ltr" className="font-mono-tabular">.aab</code> في المتجر إلا إذا غيّرت اسم الحزمة أو أيقونة المتجر الرئيسية.
          </li>
        </ol>
      </section>

      {/* SECTION 4: RELEASE HISTORY */}
      {release && release.history.length > 0 && (
        <section className="space-y-2.5">
          <h4 className="text-xs font-semibold text-slate-400">
            سجل الإصدارات المنشورة ({release.history.length})
          </h4>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {release.history.map((item, idx) => (
              <div
                key={`${item.version}-${item.buildNumber}-${idx}`}
                className="p-3.5 bg-white dark:bg-[#111622] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold font-mono-tabular">
                    v{item.version} · Build #{item.buildNumber}{" "}
                    <span className="text-sky-500 font-sans">
                      (
                      {item.updateMode === "force"
                        ? "إجباري"
                        : item.updateMode === "silent"
                        ? "صامت"
                        : "اختياري"}
                      )
                    </span>
                  </div>
                  <div className="text-slate-400">{item.releaseNotes}</div>
                </div>
                <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                  {new Date(item.publishedAt).toLocaleString("ar-SA")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
