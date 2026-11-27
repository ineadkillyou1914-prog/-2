import React, { useMemo, useState } from "react";
import {
  Gamepad2,
  HelpCircle,
  RotateCcw,
  Send,
  Swords,
  Trophy,
  X,
} from "lucide-react";

type GameTab = "qa" | "xo" | "rps";

interface ChatGamesModalProps {
  contactName: string;
  initialGame?: GameTab;
  onSendGameMessage: (text: string) => void;
  onClose: () => void;
}

const MUTUAL_QUESTION_BANK: Array<{ category: string; question: string }> = [
  {
    category: "تعارف وأفكار",
    question: "ما هو القرار التقني أو الشخصي الذي غير طريقة تفكيرك هذا العام؟",
  },
  {
    category: "تعارف وأفكار",
    question: "لو استطعت إتقان مهارة جديدة خلال أسبوع واحد، ما هي ولماذا؟",
  },
  {
    category: "ثقة وخصوصية",
    question: "ما القاعدة الذهبية التي تلتزم بها دائماً لحماية خصوصيتك الرقمية؟",
  },
  {
    category: "مواقف وتحديات",
    question: "ما أصعب تحدٍ برمجي أو عملي واجهته وكيف تغلبت عليه؟",
  },
  {
    category: "سؤال سريع",
    question: "هل تفضل العمل في هدوء الليل العميق أم نشاط الصباح الباكر؟",
  },
  {
    category: "سؤال سريع",
    question: "ما التطبيق أو الأداة الوحيدة التي لا تستغني عنها يومياً؟",
  },
  {
    category: "تعارف وأفكار",
    question: "ما الذكرى التي تبتسم فوراً كلما خطرت على بالك؟",
  },
];

type Cell = "X" | "O" | null;
const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: "X" | "O" | "draw" | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: "draw", line: [] };
  }
  return { winner: null, line: [] };
}

function chooseBotMove(board: Cell[]): number {
  const empty = board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  // Win if possible
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = "O";
    if (checkWinner(copy).winner === "O") return idx;
  }
  // Block X win
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = "X";
    if (checkWinner(copy).winner === "X") return idx;
  }
  if (board[4] === null) return 4;
  return empty[Math.floor(Math.random() * empty.length)];
}

type RpsChoice = "rock" | "paper" | "scissors";
const RPS_META: Record<RpsChoice, { label: string; symbol: string }> = {
  rock: { label: "حجر", symbol: "🪨" },
  paper: { label: "ورقة", symbol: "📄" },
  scissors: { label: "مقص", symbol: "✂️" },
};

export const ChatGamesModal: React.FC<ChatGamesModalProps> = ({
  contactName,
  initialGame = "qa",
  onSendGameMessage,
  onClose,
}) => {
  const [gameTab, setGameTab] = useState<GameTab>(initialGame);

  // 1. Mutual Q&A state
  const [qaIndex, setQaIndex] = useState(0);
  const [qaTurn, setQaTurn] = useState<"me" | "them">("me");
  const [qaCustom, setQaCustom] = useState("");
  const [qaAnswerDraft, setQaAnswerDraft] = useState("");
  const currentCard = MUTUAL_QUESTION_BANK[qaIndex % MUTUAL_QUESTION_BANK.length];

  // 2. X/O state
  const [xoBoard, setXoBoard] = useState<Cell[]>(Array(9).fill(null));
  const [xoTurn, setXoTurn] = useState<"X" | "O">("X");
  const [xoVsBot, setXoVsBot] = useState(true);
  const [xoScores, setXoScores] = useState({ X: 0, O: 0, draw: 0 });
  const xoResult = useMemo(() => checkWinner(xoBoard), [xoBoard]);

  // 3. Rock Paper Scissors state
  const [rpsHistory, setRpsHistory] = useState<{
    myChoice: RpsChoice;
    opponentChoice: RpsChoice;
    outcome: "win" | "lose" | "draw";
  } | null>(null);
  const [rpsScore, setRpsScore] = useState({ win: 0, lose: 0, draw: 0 });

  const handleXoCellClick = (idx: number) => {
    if (xoBoard[idx] || xoResult.winner) return;
    const next = [...xoBoard];
    next[idx] = xoTurn;
    const res1 = checkWinner(next);
    if (res1.winner) {
      setXoBoard(next);
      setXoScores((s) => ({
        ...s,
        [res1.winner!]: s[res1.winner!] + 1,
      }));
      return;
    }

    if (xoVsBot) {
      const botIdx = chooseBotMove(next);
      if (botIdx >= 0) {
        next[botIdx] = "O";
      }
      const res2 = checkWinner(next);
      setXoBoard(next);
      if (res2.winner) {
        setXoScores((s) => ({
          ...s,
          [res2.winner!]: s[res2.winner!] + 1,
        }));
      }
      setXoTurn("X");
    } else {
      setXoBoard(next);
      setXoTurn(xoTurn === "X" ? "O" : "X");
    }
  };

  const resetXo = () => {
    setXoBoard(Array(9).fill(null));
    setXoTurn("X");
  };

  const playRps = (myChoice: RpsChoice) => {
    const choices: RpsChoice[] = ["rock", "paper", "scissors"];
    const opponentChoice = choices[Math.floor(Math.random() * 3)];
    let outcome: "win" | "lose" | "draw" = "draw";
    if (
      (myChoice === "rock" && opponentChoice === "scissors") ||
      (myChoice === "paper" && opponentChoice === "rock") ||
      (myChoice === "scissors" && opponentChoice === "paper")
    ) {
      outcome = "win";
    } else if (myChoice !== opponentChoice) {
      outcome = "lose";
    }
    setRpsHistory({ myChoice, opponentChoice, outcome });
    setRpsScore((s) => ({ ...s, [outcome]: s[outcome] + 1 }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#101520] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        <header className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold">
                قسم الألعاب التفاعلية
              </h3>
              <p className="text-[11px] text-slate-400">
                العب مع {contactName} أو شارك النتيجة مباشرة في الدردشة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Game Switcher */}
        <div className="px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
          {[
            { id: "qa", label: "لعبة أسئلة للطرفين", icon: HelpCircle },
            { id: "xo", label: "لعبة إكس أو (X/O)", icon: Trophy },
            { id: "rps", label: "حجر ورق مقص", icon: Swords },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGameTab(g.id as GameTab)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                gameTab === g.id
                  ? "bg-sky-600 text-white"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400"
              }`}
            >
              <g.icon className="w-3.5 h-3.5" />
              <span>{g.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* GAME 1: MUTUAL Q&A */}
          {gameTab === "qa" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  الدور الحالي:{" "}
                  <strong className="text-sky-500">
                    {qaTurn === "me" ? "دورك للإجابة أو طرح سؤال" : `دور ${contactName}`}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setQaTurn((t) => (t === "me" ? "them" : "me"))}
                  className="text-sky-500 underline"
                >
                  تبديل الدور
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-[11px] font-medium text-sky-500">
                  {currentCard.category} · بطاقة #{(qaIndex % MUTUAL_QUESTION_BANK.length) + 1}
                </div>
                <p className="text-sm sm:text-base font-medium leading-relaxed">
                  {currentCard.question}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setQaIndex((i) => i + 1);
                      setQaTurn((t) => (t === "me" ? "them" : "me"));
                    }}
                    className="min-h-[38px] px-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>سؤال جديد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSendGameMessage(
                        `🎯 [لعبة أسئلة للطرفين · ${currentCard.category}]\nالسؤال: ${currentCard.question}`
                      );
                      onClose();
                    }}
                    className="min-h-[38px] px-3.5 rounded-xl bg-sky-600 text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال السؤال لـ {contactName}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-400">
                  إجابتك أو سؤالك المخصص للطرف الآخر:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={qaAnswerDraft}
                    onChange={(e) => setQaAnswerDraft(e.target.value)}
                    placeholder="اكتب إجابتك على البطاقة الحالية..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!qaAnswerDraft.trim()}
                    onClick={() => {
                      onSendGameMessage(
                        `💬 [إجابة لعبة الأسئلة]\nالسؤال: ${currentCard.question}\nالإجابة: ${qaAnswerDraft.trim()}`
                      );
                      setQaAnswerDraft("");
                      onClose();
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-emerald-600 disabled:opacity-40 text-white text-xs font-medium"
                  >
                    إرسال
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={qaCustom}
                    onChange={(e) => setQaCustom(e.target.value)}
                    placeholder="أو اكتب سؤالاً خاصاً من عندك لبدء جولة..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!qaCustom.trim()}
                    onClick={() => {
                      onSendGameMessage(`❓ [سؤال موجه لك]\n${qaCustom.trim()}`);
                      setQaCustom("");
                      onClose();
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-sky-600 disabled:opacity-40 text-white text-xs font-medium"
                  >
                    توجيه
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* GAME 2: X / O */}
          {gameTab === "xo" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-mono-tabular">
                  <span className="text-sky-500">X: {xoScores.X}</span>
                  <span>·</span>
                  <span className="text-rose-500">O: {xoScores.O}</span>
                  <span>·</span>
                  <span className="text-slate-400">تعادل: {xoScores.draw}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setXoVsBot((v) => !v);
                    resetXo();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium"
                >
                  {xoVsBot ? "الوضع: ضد ذكاء منون" : `الوضع: تمرير الدور مع ${contactName}`}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
                {xoBoard.map((cell, idx) => {
                  const isWinCell = xoResult.line.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleXoCellClick(idx)}
                      className={`h-20 rounded-2xl border text-2xl font-display font-bold flex items-center justify-center transition-colors ${
                        isWinCell
                          ? "bg-emerald-500/20 border-emerald-500 text-emerald-500"
                          : "bg-slate-50 dark:bg-[#141A26] border-slate-200 dark:border-slate-800 hover:border-sky-500/50"
                      } ${
                        cell === "X"
                          ? "text-sky-500"
                          : cell === "O"
                          ? "text-rose-500"
                          : ""
                      }`}
                    >
                      {cell ?? ""}
                    </button>
                  );
                })}
              </div>

              <div className="text-center text-xs font-medium">
                {xoResult.winner === "draw" ? (
                  <span className="text-amber-500">انتهت الجولة بالتعادل!</span>
                ) : xoResult.winner ? (
                  <span className="text-emerald-500">
                    الفائز في هذه الجولة: {xoResult.winner}
                  </span>
                ) : (
                  <span className="text-slate-400">الدور الآن للاعب: {xoTurn}</span>
                )}
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={resetXo}
                  className="min-h-[40px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>جولة جديدة</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const summary = xoResult.winner
                      ? xoResult.winner === "draw"
                        ? "تعادل"
                        : `فوز ${xoResult.winner}`
                      : "جولة جارية";
                    onSendGameMessage(
                      `🎮 [نتيجة لعبة إكس أو X/O]\nالحالة: ${summary}\nالنقاط — X: ${xoScores.X} | O: ${xoScores.O} | تعادل: ${xoScores.draw}`
                    );
                    onClose();
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-sky-600 text-white text-xs font-medium flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>مشاركة النتيجة بالدردشة</span>
                </button>
              </div>
            </div>
          )}

          {/* GAME 3: ROCK PAPER SCISSORS */}
          {gameTab === "rps" && (
            <div className="space-y-5 text-center">
              <div className="flex items-center justify-center gap-4 text-xs font-mono-tabular">
                <span className="text-emerald-500">فوز: {rpsScore.win}</span>
                <span>·</span>
                <span className="text-amber-500">تعادل: {rpsScore.draw}</span>
                <span>·</span>
                <span className="text-rose-500">خسارة: {rpsScore.lose}</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(["rock", "paper", "scissors"] as RpsChoice[]).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => playRps(choice)}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 hover:border-sky-500 transition-colors flex flex-col items-center gap-2"
                  >
                    <span className="text-3xl">{RPS_META[choice].symbol}</span>
                    <span className="text-xs font-semibold">{RPS_META[choice].label}</span>
                  </button>
                ))}
              </div>

              {rpsHistory && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141A26] border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-around text-sm">
                    <div>
                      <div className="text-[11px] text-slate-400">اختيارك</div>
                      <div className="text-2xl mt-1">
                        {RPS_META[rpsHistory.myChoice].symbol}
                      </div>
                      <div className="text-xs">{RPS_META[rpsHistory.myChoice].label}</div>
                    </div>
                    <span className="text-xs text-slate-400 font-mono-tabular">VS</span>
                    <div>
                      <div className="text-[11px] text-slate-400">{contactName}</div>
                      <div className="text-2xl mt-1">
                        {RPS_META[rpsHistory.opponentChoice].symbol}
                      </div>
                      <div className="text-xs">
                        {RPS_META[rpsHistory.opponentChoice].label}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`text-xs font-semibold ${
                      rpsHistory.outcome === "win"
                        ? "text-emerald-500"
                        : rpsHistory.outcome === "lose"
                        ? "text-rose-500"
                        : "text-amber-500"
                    }`}
                  >
                    {rpsHistory.outcome === "win"
                      ? "فزت بهذه الجولة!"
                      : rpsHistory.outcome === "lose"
                      ? "تفوّق الطرف الآخر في هذه الجولة!"
                      : "تعادل في هذه الجولة!"}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const lastStr = rpsHistory
                    ? `آخر جولة: ${RPS_META[rpsHistory.myChoice].symbol} ضد ${
                        RPS_META[rpsHistory.opponentChoice].symbol
                      } (${
                        rpsHistory.outcome === "win"
                          ? "فوز"
                          : rpsHistory.outcome === "lose"
                          ? "خسارة"
                          : "تعادل"
                      })`
                    : "دعوة لجولة حجر ورق مقص";
                  onSendGameMessage(
                    `✊📄✂️ [حجر ورق مقص]\n${lastStr}\nالنتيجة — فوز: ${rpsScore.win} | تعادل: ${rpsScore.draw} | خسارة: ${rpsScore.lose}`
                  );
                  onClose();
                }}
                className="min-h-[40px] px-5 rounded-xl bg-sky-600 text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال النتيجة إلى الدردشة</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
