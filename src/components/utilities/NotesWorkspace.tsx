import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckSquare,
  Download,
  FileText,
  ImagePlus,
  NotebookPen,
  Pin,
  Plus,
  Search,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { NoteCategory, NoteItem } from "../../types/app";
import {
  downloadBlob,
  downloadBytes,
  renderArabicTextPagesToPdf,
} from "../../utils/pdfEngine";
import { isFourDigitUnlockCandidate } from "../../utils/stealthUnlock";

interface NotesWorkspaceProps {
  onAttemptUnlock: (input: string) => boolean;
}

const STORAGE_NOTES_KEY = "zill_notes_workspace_v2";

const INITIAL_NOTES: NoteItem[] = [
  {
    id: "note-1",
    title: "مهام الأسبوع الهندسية",
    body: "مراجعة مخطط الشبكة الفرعية وتحديث وثائق التوثيق وجدولة اجتماع مراجعة الأداء يوم الأربعاء.",
    category: "عمل",
    pinned: true,
    images: [],
    checklist: [
      { id: "c-1", text: "مراجعة التقرير الهندسي الربع سنوي", done: true },
      { id: "c-2", text: "إعداد نسخة PDF للعرض التقديمي", done: false },
    ],
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 3600000,
  },
  {
    id: "note-2",
    title: "قائمة الكتب والمراجع",
    body: "1. Designing Data-Intensive Applications\n2. Practical Cryptography in Modern Systems",
    category: "أفكار",
    pinned: false,
    images: [],
    checklist: [],
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now() - 7200000,
  },
];

const CATEGORIES: NoteCategory[] = ["عمل", "شخصي", "مهام", "أفكار"];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      if (!src) return reject(new Error("تعذر قراءة الصورة."));
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(src);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => reject(new Error("تعذر فتح ملف الصورة."));
    reader.readAsDataURL(file);
  });
}

export const NotesWorkspace: React.FC<NotesWorkspaceProps> = ({
  onAttemptUnlock,
}) => {
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_NOTES;
  });

  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? "");
  const [categoryFilter, setCategoryFilter] = useState<"الكل" | NoteCategory>("الكل");
  const [searchQuery, setSearchQuery] = useState("");
  const [newTaskText, setNewTaskText] = useState("");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
      setStorageNotice(null);
    } catch {
      setStorageNotice("مساحة التخزين المحلية ممتلئة؛ احذف بعض الصور الكبيرة.");
    }
  }, [notes]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? notes[0] ?? null,
    [notes, selectedId]
  );

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (categoryFilter !== "الكل" && n.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q) ||
          n.checklist.some((c) => c.text.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
  }, [notes, categoryFilter, searchQuery]);

  const updateNote = (id: string, patch: Partial<NoteItem>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n))
    );
  };

  const addNote = () => {
    const now = Date.now();
    const id = `note-${now}`;
    const next: NoteItem = {
      id,
      title: "ملاحظة جديدة",
      body: "",
      category: categoryFilter === "الكل" ? "عمل" : categoryFilter,
      pinned: false,
      images: [],
      checklist: [],
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [next, ...prev]);
    setSelectedId(id);
  };

  const handleAttachImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeNote) return;
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    try {
      const added = await Promise.all(
        files.map(async (f) => ({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: f.name,
          dataUrl: await compressImageFile(f),
          addedAt: Date.now(),
        }))
      );
      updateNote(activeNote.id, {
        images: [...activeNote.images, ...added],
      });
    } catch {
      setStorageNotice("تعذر إرفاق إحدى الصور.");
    }
    e.target.value = "";
  };

  const addChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNote || !newTaskText.trim()) return;
    updateNote(activeNote.id, {
      checklist: [
        ...activeNote.checklist,
        {
          id: `chk-${Date.now()}`,
          text: newTaskText.trim(),
          done: false,
        },
      ],
    });
    setNewTaskText("");
  };

  const exportNoteTxtOrMd = (ext: "txt" | "md") => {
    if (!activeNote) return;
    const tasksBlock =
      activeNote.checklist.length > 0
        ? "\n\nقائمة المهام:\n" +
          activeNote.checklist
            .map((c) => `${c.done ? "[x]" : "[ ]"} ${c.text}`)
            .join("\n")
        : "";
    const content =
      ext === "md"
        ? `# ${activeNote.title}\n\nالتصنيف: ${activeNote.category}\n\n${activeNote.body}${tasksBlock}`
        : `${activeNote.title}\n${"=".repeat(24)}\n\n${activeNote.body}${tasksBlock}`;
    downloadBlob(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
      `${activeNote.title || "note"}.${ext}`
    );
  };

  const exportNotePdf = async () => {
    if (!activeNote) return;
    setExportingPdf(true);
    try {
      const tasksText =
        activeNote.checklist.length > 0
          ? "\n\nالمهام المرفقة:\n" +
            activeNote.checklist
              .map((c) => `${c.done ? "✓" : "○"} ${c.text}`)
              .join("\n")
          : "";
      const pdfBytes = await renderArabicTextPagesToPdf({
        title: activeNote.title || "ملاحظة بدون عنوان",
        subtitle: `التصنيف: ${activeNote.category} · آخر تحديث ${new Date(
          activeNote.updatedAt
        ).toLocaleDateString("ar-SA")}`,
        body: `${activeNote.body}${tasksText}`,
        images: activeNote.images.map((im) => ({ name: im.name, dataUrl: im.dataUrl })),
      });
      downloadBytes(pdfBytes, `${activeNote.title || "note"}.pdf`);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto min-h-[640px] rounded-3xl bg-white dark:bg-[#11151E] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
      {/* Sidebar List */}
      <aside className="md:col-span-4 border-b md:border-b-0 md:border-l border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-semibold text-base">
            <NotebookPen className="w-4 h-4 text-amber-500" />
            <span>المفكرة المتقدمة</span>
          </div>
          <button
            type="button"
            onClick={addNote}
            className="min-h-[36px] px-3 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ملاحظة جديدة</span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = searchQuery.trim();
            if (isFourDigitUnlockCandidate(q)) {
              onAttemptUnlock(q);
            }
          }}
          className="relative"
        >
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث في الملاحظات والمهام..."
            className={`w-full pr-9 ${
              isFourDigitUnlockCandidate(searchQuery) ? "pl-16" : "pl-3"
            } py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-900 border border-transparent focus:border-amber-500/50 focus:outline-none`}
          />
          {isFourDigitUnlockCandidate(searchQuery) && (
            <button
              type="submit"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-white text-[11px] font-semibold transition-colors"
            >
              التالي
            </button>
          )}
        </form>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {(["الكل", ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 transition-colors ${
                categoryFilter === cat
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 max-h-[300px] md:max-h-[480px]">
          {filteredNotes.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedId(n.id)}
              className={`w-full text-right p-3 rounded-xl border transition-colors ${
                activeNote?.id === n.id
                  ? "bg-amber-500/10 border-amber-500/40"
                  : "bg-slate-50 dark:bg-slate-900/50 border-slate-200/60 dark:border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium truncate">
                  {n.title || "بدون عنوان"}
                </span>
                {n.pinned && <Pin className="w-3 h-3 text-amber-500 shrink-0" />}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                <span>
                  {n.category}
                  {n.images.length > 0 ? ` · ${n.images.length} صورة` : ""}
                  {n.checklist.length > 0 ? ` · ${n.checklist.length} مهام` : ""}
                </span>
                <span className="font-mono-tabular">
                  {new Date(n.updatedAt).toLocaleTimeString("ar-SA", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Editor */}
      <main className="md:col-span-8 p-5 sm:p-6 flex flex-col gap-4">
        {storageNotice && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 text-xs">
            {storageNotice}
          </div>
        )}

        {activeNote ? (
          <>
            {/* Top Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                placeholder="عنوان الملاحظة..."
                className="flex-1 min-w-[180px] text-lg font-display font-semibold bg-transparent focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  value={activeNote.category}
                  onChange={(e) =>
                    updateNote(activeNote.id, {
                      category: e.target.value as NoteCategory,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                  title="تثبيت الملاحظة"
                  className={`min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center ${
                    activeNote.pinned
                      ? "bg-amber-500/15 text-amber-500"
                      : "bg-slate-100 dark:bg-slate-900 text-slate-400"
                  }`}
                >
                  <Pin className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs flex items-center gap-1"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-sky-500" />
                  <span>إرفاق صورة</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleAttachImages}
                />

                <button
                  type="button"
                  disabled={exportingPdf}
                  onClick={exportNotePdf}
                  className="min-h-[34px] px-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{exportingPdf ? "جاري الحفظ..." : "PDF"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportNoteTxtOrMd("txt")}
                  title="تنزيل TXT"
                  className="min-h-[34px] px-2 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>TXT</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const remaining = notes.filter((n) => n.id !== activeNote.id);
                    setNotes(remaining);
                    setSelectedId(remaining[0]?.id ?? "");
                  }}
                  aria-label="حذف الملاحظة"
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body Text */}
            <textarea
              value={activeNote.body}
              onChange={(e) => updateNote(activeNote.id, { body: e.target.value })}
              placeholder="اكتب ملاحظتك هنا... يتم الحفظ تلقائياً في ذاكرة الجهاز."
              rows={7}
              className="w-full bg-transparent resize-y focus:outline-none text-sm leading-7 text-slate-700 dark:text-slate-200"
            />

            {/* Checklist Section */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-500">
                قائمة المهام المرفقة ({activeNote.checklist.filter((c) => c.done).length}/
                {activeNote.checklist.length})
              </div>
              {activeNote.checklist.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      updateNote(activeNote.id, {
                        checklist: activeNote.checklist.map((c) =>
                          c.id === item.id ? { ...c, done: !c.done } : c
                        ),
                      })
                    }
                    className="flex items-center gap-2 text-right flex-1"
                  >
                    {item.done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className={item.done ? "line-through text-slate-400" : ""}>
                      {item.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateNote(activeNote.id, {
                        checklist: activeNote.checklist.filter((c) => c.id !== item.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <form onSubmit={addChecklistItem} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="أضف مهمة جديدة..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs"
                >
                  إضافة
                </button>
              </form>
            </div>

            {/* Attached Images Gallery */}
            {activeNote.images.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  الصور المرفقة ({activeNote.images.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {activeNote.images.map((im) => (
                    <div
                      key={im.id}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-square"
                    >
                      <img
                        src={im.dataUrl}
                        alt={im.name}
                        onClick={() => setLightboxUrl(im.dataUrl)}
                        className="w-full h-full object-cover cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateNote(activeNote.id, {
                            images: activeNote.images.filter((x) => x.id !== im.id),
                          })
                        }
                        aria-label="حذف الصورة"
                        className="absolute top-1.5 left-1.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center opacity-90 hover:bg-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="text-[11px] text-slate-400 font-mono-tabular flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>
                {activeNote.body.trim() ? activeNote.body.trim().split(/\s+/).length : 0} كلمة ·{" "}
                {activeNote.body.length} حرف
              </span>
              <span>محفوظ محلياً</span>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-slate-400">
            <span>لا توجد ملاحظات حالياً</span>
            <button
              type="button"
              onClick={addNote}
              className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs"
            >
              إنشاء أول ملاحظة
            </button>
          </div>
        )}
      </main>

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <img
            src={lightboxUrl}
            alt="معاينة الصورة"
            className="max-w-full max-h-[90vh] rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
