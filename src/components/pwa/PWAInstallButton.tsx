import React, { useState } from "react";
import { Download, Smartphone, WifiOff, X } from "lucide-react";
import { DisguiseMode } from "../../types/app";
import {
  DISGUISE_DEVICE_META,
  useOnlineStatus,
  usePWAInstall,
} from "../../hooks/usePWAInstall";
import { getAppIconSvgDataUrl } from "../../data/calculatorIcons";

interface PWAInstallButtonProps {
  disguise: DisguiseMode;
  customName?: string;
  customIconId?: string;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  disguise,
  customName,
  customIconId,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) return null;

  const meta = DISGUISE_DEVICE_META[disguise] ?? DISGUISE_DEVICE_META.calculator;
  const effectiveShortName = customName?.trim() || meta.shortName;
  const effectiveAppName = customName?.trim() || meta.appName;
  const effectiveIconSrc = customIconId
    ? getAppIconSvgDataUrl(customIconId, disguise)
    : meta.appleIcon;

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          if (isInstallable) {
            await install();
          } else {
            setShowGuideModal(true);
          }
        }}
        className={
          compact
            ? "min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium flex items-center gap-1.5 text-slate-700 dark:text-slate-200 transition-colors"
            : "min-h-[42px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors"
        }
      >
        {compact ? (
          <Smartphone className="w-3.5 h-3.5 text-sky-500" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span>
          {compact ? `تثبيت (${effectiveShortName})` : `تثبيت على الهاتف باسم "${effectiveShortName}"`}
        </span>
      </button>

      {showGuideModal && (
        <div
          onClick={() => setShowGuideModal(false)}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-right shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={effectiveIconSrc}
                  alt={effectiveShortName}
                  className="w-11 h-11 rounded-2xl border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <h3 className="font-display text-sm font-semibold">{effectiveAppName}</h3>
                  <p className="text-[11px] text-slate-400">
                    سيظهر على شاشة الهاتف بهذه الأيقونة والاسم فقط
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed bg-slate-50 dark:bg-slate-900/70 p-3.5 rounded-2xl">
                <p>1. اضغط على زر <strong>المشاركة (Share)</strong> أسفل متصفح Safari.</p>
                <p>2. اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</p>
                <p>
                  3. سيُحفظ التطبيق على جهازك باسم <strong>{effectiveShortName}</strong> وبأيقونته الخاصة دون أي أثر لاسم نذير.
                </p>
              </div>
            ) : (
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed bg-slate-50 dark:bg-slate-900/70 p-3.5 rounded-2xl">
                <p>1. افتح قائمة المتصفح (⋮) واختر <strong>تثبيت التطبيق / Add to Home screen</strong>.</p>
                <p>
                  2. سيظهر على الهاتف باسم <strong>{effectiveShortName}</strong> وأيقونته المطابقة للصورة المختارة.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[40px] rounded-xl bg-sky-600 text-white text-xs font-medium"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-medium text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>وضع عدم الاتصال — استخدام البيانات المحفوظة</span>
    </div>
  );
};
