import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface BannedScreenProps {
  onExitPreview?: () => void;
}

export const BannedScreen: React.FC<BannedScreenProps> = ({ onExitPreview }) => {
  return (
    <div className="min-h-[100dvh] w-full bg-slate-50 dark:bg-[#090C12] text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-lg font-semibold">
            تنبيه حالة النظام
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            الخدمة تواجه بعض المشاكل الفنية وجارٍ العمل على إصلاحها
          </p>
        </div>
        <div className="pt-2 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
          {onExitPreview && (
            <button
              type="button"
              onClick={onExitPreview}
              className="w-full min-h-[40px] rounded-xl text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              إغلاق المعاينة والعودة للوحة المطور
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
