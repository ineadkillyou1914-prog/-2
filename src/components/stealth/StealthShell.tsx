import React, { useEffect, useState } from "react";
import { Delete, History } from "lucide-react";
import { DisguiseMode, StealthConfig } from "../../types/app";
import { WeatherDisguise } from "../utilities/WeatherDisguise";
import { NotesWorkspace } from "../utilities/NotesWorkspace";
import { PdfStudio } from "../utilities/PdfStudio";
import {
  detectDeviceProfile,
  DeviceEnvironmentProfile,
} from "../../hooks/usePWAInstall";

interface StealthShellProps {
  stealthConfig: StealthConfig;
  onAttemptUnlock: (input: string, isRepeatEval?: boolean) => boolean;
}

// Safe recursive-descent math expression evaluator (no eval / Function)
function evaluateMathExpression(expr: string, angleUnit: "DEG" | "RAD"): number {
  const clean = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`)
    .replace(/√\(/g, "sqrt(")
    .replace(/√(\d+(\.\d+)?)/g, "sqrt($1)")
    .replace(/\s+/g, "");

  if (!clean) return 0;

  let pos = 0;

  const peek = () => clean[pos] ?? "";
  const consume = () => clean[pos++] ?? "";

  function parseExpression(): number {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = consume();
      const right = parsePower();
      if (op === "*") val *= right;
      else if (op === "/") val = right === 0 ? NaN : val / right;
      else val = val % right;
    }
    return val;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek() === "^") {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === "+") {
      consume();
      return parseUnary();
    }
    if (peek() === "-") {
      consume();
      return -parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (peek() === "(") {
      consume();
      const val = parseExpression();
      if (peek() === ")") consume();
      return val;
    }

    const funcs = ["sin", "cos", "tan", "log", "ln", "sqrt", "abs"];
    for (const fn of funcs) {
      if (clean.slice(pos).startsWith(fn + "(")) {
        pos += fn.length + 1;
        const arg = parseExpression();
        if (peek() === ")") consume();
        const radArg = angleUnit === "DEG" ? (arg * Math.PI) / 180 : arg;
        switch (fn) {
          case "sin":
            return Math.sin(radArg);
          case "cos":
            return Math.cos(radArg);
          case "tan":
            return Math.tan(radArg);
          case "log":
            return Math.log10(arg);
          case "ln":
            return Math.log(arg);
          case "sqrt":
            return Math.sqrt(arg);
          case "abs":
            return Math.abs(arg);
        }
      }
    }

    const start = pos;
    while (/[0-9.]/.test(peek())) {
      consume();
    }
    if (start === pos) {
      throw new Error("Invalid token");
    }
    return parseFloat(clean.slice(start, pos));
  }

  const result = parseExpression();
  if (pos < clean.length) {
    throw new Error("Unexpected trailing character");
  }
  return result;
}

function formatCalcNumber(num: number): string {
  if (!Number.isFinite(num)) return "Error";
  const rounded = Math.abs(num) < 1e-12 ? 0 : Number(num.toPrecision(12));
  return rounded.toString();
}

export const StealthShell: React.FC<StealthShellProps> = ({
  stealthConfig,
  onAttemptUnlock,
}) => {
  const [activeTool, setActiveTool] = useState<DisguiseMode>(stealthConfig.disguise);
  const [deviceProfile, setDeviceProfile] = useState<DeviceEnvironmentProfile>(() =>
    detectDeviceProfile()
  );

  useEffect(() => {
    setActiveTool(stealthConfig.disguise);
  }, [stealthConfig.disguise]);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const sync = () => setDeviceProfile(detectDeviceProfile());
    sync();
    mq?.addEventListener("change", sync);
    return () => mq?.removeEventListener("change", sync);
  }, []);

  const isAppleDevice =
    deviceProfile.os === "ios" || deviceProfile.os === "macos";

  // Adapt root shell background to look completely native to the device's OS & system theme
  const nativeCanvasClass = isAppleDevice
    ? "bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-[#F2F2F7]"
    : deviceProfile.os === "windows"
    ? "bg-[#F3F3F3] dark:bg-[#202020] text-[#1A1A1A] dark:text-[#FAFAFA]"
    : "bg-[#F6F8FA] dark:bg-[#111318] text-slate-900 dark:text-slate-100";

  return (
    <div
      className={`min-h-[100dvh] w-full ${nativeCanvasClass} ${deviceProfile.systemFontClass} relative flex flex-col items-center justify-start px-2 sm:px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] touch-manipulation`}
    >
      <div className="w-full flex-1 flex items-start justify-center pt-1 sm:pt-2">
        {activeTool === "calculator" && (
          <CalculatorDisguise
            deviceProfile={deviceProfile}
            onAttemptUnlock={onAttemptUnlock}
          />
        )}
        {activeTool === "notes" && (
          <NotesWorkspace onAttemptUnlock={onAttemptUnlock} />
        )}
        {activeTool === "converter" && (
          <WeatherDisguise onAttemptUnlock={onAttemptUnlock} />
        )}
        {activeTool === "pdf" && (
          <PdfStudio onAttemptUnlock={onAttemptUnlock} />
        )}
      </div>
    </div>
  );
};

const CalculatorDisguise: React.FC<{
  deviceProfile: DeviceEnvironmentProfile;
  onAttemptUnlock: (input: string, isRepeatEval?: boolean) => boolean;
}> = ({ deviceProfile, onAttemptUnlock }) => {
  const [expression, setExpression] = useState("0");
  const [resultPreview, setResultPreview] = useState<string>("");
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [angleUnit, setAngleUnit] = useState<"DEG" | "RAD">("DEG");
  const [memory, setMemory] = useState<number>(0);
  const [showHistory, setShowHistory] = useState(false);
  const [showScientific, setShowScientific] = useState(false);
  const [tape, setTape] = useState<Array<{ expr: string; res: string }>>([
    { expr: "1250 × 0.15", res: "187.5" },
    { expr: "√(144) + 28", res: "40" },
  ]);

  const isApple = deviceProfile.os === "ios" || deviceProfile.os === "macos";
  const isWindows = deviceProfile.os === "windows";

  // Native OS surface & key palette tokens
  const cardSurfaceClass = isApple
    ? "bg-white dark:bg-[#1C1C1E] border-black/10 dark:border-white/10"
    : isWindows
    ? "bg-[#F9F9F9] dark:bg-[#202020] border-black/10 dark:border-white/10"
    : "bg-white dark:bg-[#17191E] border-slate-200/80 dark:border-white/10";

  const digitBtnClass = isApple
    ? "rounded-full bg-[#E5E5EA] dark:bg-[#333333] text-[#1C1C1E] dark:text-white hover:opacity-85"
    : isWindows
    ? "rounded-lg bg-white dark:bg-[#323232] border border-black/5 dark:border-white/5 text-[#1A1A1A] dark:text-white hover:bg-black/5 dark:hover:bg-[#3C3C3C]"
    : "rounded-3xl bg-[#ECEFF4] dark:bg-[#23262E] text-slate-900 dark:text-white hover:opacity-90";

  const topActionBtnClass = isApple
    ? "rounded-full bg-[#D1D1D6] dark:bg-[#A5A5A5] text-[#1C1C1E] hover:opacity-85"
    : isWindows
    ? "rounded-lg bg-[#EAEAEA] dark:bg-[#2B2B2B] text-[#1A1A1A] dark:text-slate-200 hover:opacity-90"
    : "rounded-3xl bg-[#DFE4EC] dark:bg-[#2E333E] text-slate-800 dark:text-slate-200 hover:opacity-90";

  const operatorBtnClass = isApple
    ? "rounded-full bg-[#FF9F0A] text-white hover:brightness-105"
    : isWindows
    ? "rounded-lg bg-[#EAEAEA] dark:bg-[#2B2B2B] text-[#0067C0] dark:text-[#60CDFF] hover:opacity-90"
    : "rounded-3xl bg-[#D3E3FD] dark:bg-[#28426B] text-[#041E49] dark:text-[#D3E3FD] hover:opacity-90";

  const equalsBtnClass = isApple
    ? "rounded-full bg-[#FF9F0A] text-white hover:brightness-105"
    : isWindows
    ? "rounded-lg bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111] hover:opacity-90"
    : "rounded-3xl bg-[#1A73E8] dark:bg-[#A8C7FA] text-white dark:text-[#062E6F] hover:opacity-90";

  const appendValue = (val: string) => {
    const isOperator = ["+", "−", "×", "÷", "^", "%"].includes(val);
    if (justEvaluated) {
      if (isOperator) {
        setExpression((resultPreview || expression) + val);
      } else {
        setExpression(val);
      }
      setJustEvaluated(false);
      return;
    }

    if (expression === "0" && !isOperator && val !== ".") {
      setExpression(val);
    } else {
      setExpression((prev) => prev + val);
    }
  };

  const handleClear = () => {
    setExpression("0");
    setResultPreview("");
    setJustEvaluated(false);
  };

  const handleBackspace = () => {
    if (justEvaluated) {
      handleClear();
      return;
    }
    setExpression((prev) => (prev.length <= 1 ? "0" : prev.slice(0, -1)));
  };

  const handleEvaluate = () => {
    const rawTrimmed = expression.trim();
    const unlocked = onAttemptUnlock(rawTrimmed, justEvaluated);
    if (unlocked) {
      return;
    }

    try {
      const value = evaluateMathExpression(rawTrimmed, angleUnit);
      const formatted = formatCalcNumber(value);
      setResultPreview(formatted);
      setExpression(formatted);
      setJustEvaluated(true);
      if (rawTrimmed !== formatted) {
        setTape((prev) => [{ expr: rawTrimmed, res: formatted }, ...prev].slice(0, 20));
      }
    } catch {
      setResultPreview("خطأ في الصيغة");
    }
  };

  useEffect(() => {
    if (justEvaluated) return;
    try {
      const val = evaluateMathExpression(expression, angleUnit);
      if (Number.isFinite(val)) {
        const formatted = formatCalcNumber(val);
        setResultPreview(formatted !== expression ? formatted : "");
      } else {
        setResultPreview("");
      }
    } catch {
      setResultPreview("");
    }
  }, [expression, angleUnit, justEvaluated]);

  useEffect(() => {
    const normalizeDigitKey = (k: string): string | null => {
      if (k >= "0" && k <= "9") return k;
      const arabicIdx = "٠١٢٣٤٥٦٧٨٩".indexOf(k);
      if (arabicIdx !== -1) return String(arabicIdx);
      const persianIdx = "۰۱۲۳۴۵۶۷۸۹".indexOf(k);
      if (persianIdx !== -1) return String(persianIdx);
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement instanceof HTMLButtonElement) {
        document.activeElement.blur();
      }
      const digit = normalizeDigitKey(e.key);
      if (digit !== null) {
        appendValue(digit);
      } else if (e.key === "." || e.key === ",") {
        appendValue(".");
      } else if (e.key === "+") {
        appendValue("+");
      } else if (e.key === "-") {
        appendValue("−");
      } else if (e.key === "*") {
        appendValue("×");
      } else if (e.key === "/") {
        e.preventDefault();
        appendValue("÷");
      } else if (e.key === "^") {
        appendValue("^");
      } else if (e.key === "(" || e.key === ")") {
        appendValue(e.key);
      } else if (e.key === "Enter" || e.code === "NumpadEnter" || e.key === "=") {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === "Backspace") {
        handleBackspace();
      } else if (e.key === "Escape" || e.key === "Delete") {
        handleClear();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const sciButtons = [
    { label: "sin", val: "sin(" },
    { label: "cos", val: "cos(" },
    { label: "tan", val: "tan(" },
    { label: "log", val: "log(" },
    { label: "ln", val: "ln(" },
    { label: "√", val: "√(" },
    { label: "xʸ", val: "^" },
    { label: "π", val: "π" },
    { label: "(", val: "(" },
    { label: ")", val: ")" },
  ];

  return (
    <div dir="ltr" className="w-full max-w-4xl">
      <div
        className={`w-full min-h-[580px] rounded-3xl border shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${cardSurfaceClass}`}
      >
        {/* Main Native-Styled Calculator Body */}
        <div className="lg:col-span-8 flex flex-col justify-between p-5 sm:p-7">
          {/* Subtle Native Header */}
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-black/5 dark:border-white/5">
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-medium opacity-75">
                {showScientific ? "علمي" : "قياسي"}
              </span>
              <span className="text-[11px] opacity-45 font-mono-tabular">
                {angleUnit}
                {memory !== 0 ? ` · M=${formatCalcNumber(memory)}` : ""}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAngleUnit((u) => (u === "DEG" ? "RAD" : "DEG"))}
                className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-medium opacity-75 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                {angleUnit}
              </button>
              <button
                type="button"
                onClick={() => setShowScientific((s) => !s)}
                className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-medium opacity-75 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                {showScientific ? "عادي" : "علمي"}
              </button>
              <button
                type="button"
                onClick={() => setShowHistory((h) => !h)}
                aria-label="سجل العمليات"
                className="lg:hidden min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg opacity-75 hover:bg-black/5 dark:hover:bg-white/10"
              >
                <History className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Native Readout Screen */}
          <div className="py-6 sm:py-8 flex flex-col items-end justify-end min-h-[148px]">
            <div className="w-full text-right text-sm opacity-45 font-mono-tabular h-6 truncate">
              {justEvaluated ? "" : resultPreview ? `= ${resultPreview}` : ""}
            </div>
            <div
              className="w-full text-right font-mono-tabular font-light tracking-tight text-5xl sm:text-6xl break-all leading-tight mt-1"
              aria-live="polite"
            >
              {expression}
            </div>
          </div>

          {/* Memory Strip */}
          <div className="grid grid-cols-4 gap-2 mb-2.5">
            {[
              { label: "MC", action: () => setMemory(0) },
              {
                label: "MR",
                action: () => {
                  setExpression(formatCalcNumber(memory));
                  setJustEvaluated(false);
                },
              },
              {
                label: "M+",
                action: () => {
                  try {
                    const v = evaluateMathExpression(expression, angleUnit);
                    if (Number.isFinite(v)) setMemory((m) => m + v);
                  } catch {}
                },
              },
              {
                label: "M−",
                action: () => {
                  try {
                    const v = evaluateMathExpression(expression, angleUnit);
                    if (Number.isFinite(v)) setMemory((m) => m - v);
                  } catch {}
                },
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="h-8 rounded-lg text-xs font-mono-tabular opacity-55 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Scientific Functions Row */}
          {showScientific && (
            <div className="grid grid-cols-5 gap-2 mb-3">
              {sciButtons.map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => appendValue(btn.val)}
                  className="h-10 rounded-xl text-xs font-mono-tabular font-medium bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 active:scale-[0.97] transition-all"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          )}

          {/* Standard Native Keypad */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleClear}
              className={`h-14 sm:h-16 text-lg font-medium active:scale-[0.96] transition-all ${topActionBtnClass}`}
            >
              AC
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="حذف"
              className={`h-14 sm:h-16 flex items-center justify-center active:scale-[0.96] transition-all ${topActionBtnClass}`}
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => appendValue("%")}
              className={`h-14 sm:h-16 text-lg font-mono-tabular active:scale-[0.96] transition-all ${topActionBtnClass}`}
            >
              %
            </button>
            <button
              type="button"
              onClick={() => appendValue("÷")}
              className={`h-14 sm:h-16 text-2xl font-mono-tabular active:scale-[0.96] transition-all ${operatorBtnClass}`}
            >
              ÷
            </button>

            {["7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendValue(d)}
                className={`h-14 sm:h-16 text-2xl font-mono-tabular font-normal active:scale-[0.96] transition-all ${digitBtnClass}`}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => appendValue("×")}
              className={`h-14 sm:h-16 text-2xl font-mono-tabular active:scale-[0.96] transition-all ${operatorBtnClass}`}
            >
              ×
            </button>

            {["4", "5", "6"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendValue(d)}
                className={`h-14 sm:h-16 text-2xl font-mono-tabular font-normal active:scale-[0.96] transition-all ${digitBtnClass}`}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => appendValue("−")}
              className={`h-14 sm:h-16 text-2xl font-mono-tabular active:scale-[0.96] transition-all ${operatorBtnClass}`}
            >
              −
            </button>

            {["1", "2", "3"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendValue(d)}
                className={`h-14 sm:h-16 text-2xl font-mono-tabular font-normal active:scale-[0.96] transition-all ${digitBtnClass}`}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => appendValue("+")}
              className={`h-14 sm:h-16 text-2xl font-mono-tabular active:scale-[0.96] transition-all ${operatorBtnClass}`}
            >
              +
            </button>

            <button
              type="button"
              onClick={() => appendValue("00")}
              className={`h-14 sm:h-16 text-lg font-mono-tabular active:scale-[0.96] transition-all ${digitBtnClass}`}
            >
              00
            </button>
            <button
              type="button"
              onClick={() => appendValue("0")}
              className={`h-14 sm:h-16 text-2xl font-mono-tabular active:scale-[0.96] transition-all ${digitBtnClass}`}
            >
              0
            </button>
            <button
              type="button"
              onClick={() => appendValue(".")}
              className={`h-14 sm:h-16 text-2xl font-mono-tabular active:scale-[0.96] transition-all ${digitBtnClass}`}
            >
              .
            </button>
            <button
              type="button"
              onClick={handleEvaluate}
              className={`h-14 sm:h-16 text-2xl font-mono-tabular font-medium active:scale-[0.96] transition-all ${equalsBtnClass}`}
            >
              =
            </button>
          </div>
        </div>

        {/* Calculation History Sidebar */}
        <div
          dir="rtl"
          className={`${
            showHistory ? "flex" : "hidden lg:flex"
          } lg:col-span-4 flex-col border-t lg:border-t-0 lg:border-r border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] p-5`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-xs font-semibold opacity-75">
              <History className="w-4 h-4" />
              <span>السجل</span>
            </div>
            <button
              type="button"
              onClick={() => setTape([])}
              className="text-xs opacity-50 hover:text-rose-500 transition-colors"
            >
              مسح
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2">
            {tape.length === 0 ? (
              <p className="text-xs opacity-45 py-8 text-center">لا توجد عمليات محفوظة</p>
            ) : (
              tape.map((item, idx) => (
                <button
                  key={`${item.expr}-${idx}`}
                  type="button"
                  onClick={() => {
                    setExpression(item.res);
                    setJustEvaluated(false);
                  }}
                  className="w-full text-left p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors"
                >
                  <div className="text-xs opacity-55 font-mono-tabular truncate">
                    {item.expr}
                  </div>
                  <div className="text-base font-mono-tabular font-medium mt-0.5">
                    = {item.res}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
