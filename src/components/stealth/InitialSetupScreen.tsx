import React, { useState } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { DisguiseMode } from "../../types/app";

interface InitialSetupScreenProps {
  initialDisguise: DisguiseMode;
  onCompleteSetup: (payload: {
    secretCode: string;
    disguise: DisguiseMode;
    enterDirectly: boolean;
  }) => void;
}

function normalizeDigits(str: string): string {
  return str
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .trim();
}

export const InitialSetupScreen: React.FC<InitialSetupScreenProps> = ({
  initialDisguise,
  onCompleteSetup,
}) => {
  const [code, setCode] = useState("");
  const [confirmCode, setConfirmCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndSubmit = (enterDirectly: boolean) => {
    const cleanCode = normalizeDigits(code);
    const cleanConfirm = normalizeDigits(confirmCode);

    if (!/^\d{4}$/.test(cleanCode)) {
      setError("يرجى إدخال مفتاح سري مكوّن من 4 أرقام فقط (مثال: 2580).");
      return;
    }
    if (cleanCode !== cleanConfirm) {
      setError("كلمتا المرور غير متطابقتين، يرجى التحقق.");
      return;
    }

    setError(null);
    onCompleteSetup({
      secretCode: cleanCode,
      disguise: initialDisguise,
      enterDirectly,
    });
  };

  return (
    <div className="min-h-[100dvh] w-full bg-slate-50 dark:bg-[#090C12] text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
            <KeyRound className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-lg font-semibold">
              تعيين مفتاحك السري الأول
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              هذا الرمز الذي تحدده الآن يصبح مفتاحك السري الوحيد لفتح التطبيق من داخل واجهة التخفي، ولن تظهر هذه الشاشة مجدداً. يمكنك تغييره لاحقاً في أي وقت من الإعدادات.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            validateAndSubmit(false);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              كلمة السر / الرمز السري (4 أرقام فقط، مثال: 2580)
            </label>
            <div className="relative">
              <input
                type={showCode ? "text" : "password"}
                inputMode="numeric"
                maxLength={4}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="أدخل 4 أرقام..."
                autoFocus
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono-tabular text-sm focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                aria-label="إظهار أو إخفاء الرمز"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              تأكيد المفتاح السري (4 أرقام)
            </label>
            <input
              type={showCode ? "text" : "password"}
              inputMode="numeric"
              maxLength={4}
              value={confirmCode}
              onChange={(e) => setConfirmCode(e.target.value)}
              placeholder="أعد إدخال الأرقام الأربعة..."
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono-tabular text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
            يبدأ التطبيق بواجهة الآلة الحاسبة، ويمكنك تغيير الأداة المخفية لاحقاً من إعدادات الخصوصية والأمان فقط.
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
              {error}
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-lg shadow-sky-600/20"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>حفظ المفتاح وتفعيل وضع التخفي</span>
            </button>

            <button
              type="button"
              onClick={() => validateAndSubmit(true)}
              className="w-full min-h-[40px] rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              أو حفظ المفتاح والدخول مباشرة إلى المراسلة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
