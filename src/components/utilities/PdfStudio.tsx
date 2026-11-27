import React, { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  CopyPlus,
  Download,
  Eraser,
  EyeOff,
  FilePlus2,
  FileText,
  FileUp,
  Highlighter,
  Image as ImageIcon,
  Layers,
  PenTool,
  Plus,
  Redo2,
  RotateCw,
  Scissors,
  Search,
  Sparkles,
  Square,
  Stamp,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import {
  convertImageDataUrlFormat,
  convertImagesToPdf,
  downloadBlob,
  downloadBytes,
  EditablePdfPage,
  exportEditedPdfDocument,
  parsePageRangeSelection,
  parsePdfBufferToPages,
  PdfDocTheme,
  PdfDocumentMetadata,
  PdfPageSizeKey,
  PdfRectAnnotation,
  PdfStrokeAnnotation,
  renderArabicTextPagesToPdf,
} from "../../utils/pdfEngine";
import { isFourDigitUnlockCandidate } from "../../utils/stealthUnlock";

interface PdfStudioProps {
  onAttemptUnlock?: (input: string) => boolean;
}

type StudioTab = "edit" | "create" | "convert";
type EditTool = "view" | "pen" | "highlight" | "redact" | "box" | "text" | "image";
type ConvertMode = "pdf-to-img" | "pdf-to-txt" | "img-to-pdf" | "txt-to-pdf";

export const PdfStudio: React.FC<PdfStudioProps> = ({ onAttemptUnlock }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>("edit");
  const [searchInput, setSearchInput] = useState("");

  // Loaded / Edited PDF state
  const [sourceBuffers, setSourceBuffers] = useState<ArrayBuffer[]>([]);
  const [pages, setPages] = useState<EditablePdfPage[]>([]);
  const [pagesUndoStack, setPagesUndoStack] = useState<EditablePdfPage[][]>([]);
  const [pagesRedoStack, setPagesRedoStack] = useState<EditablePdfPage[][]>([]);
  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [docTitle, setDocTitle] = useState("مستند جديد");
  const [metadata, setMetadata] = useState<PdfDocumentMetadata>({
    title: "مستند عمل",
    author: "",
    subject: "",
    keywords: "",
  });
  const [watermarkText, setWatermarkText] = useState("");
  const [includePageNumbers, setIncludePageNumbers] = useState(false);
  const [flattenSecure, setFlattenSecure] = useState(false);
  const [splitRangeSpec, setSplitRangeSpec] = useState("1");
  const [showAdvancedExport, setShowAdvancedExport] = useState(false);
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Annotation Tool state
  const [editTool, setEditTool] = useState<EditTool>("view");
  const [penColor, setPenColor] = useState("#0284C7");
  const [penWidth, setPenWidth] = useState(3);
  const [stampText, setStampText] = useState("معتمد · Confidential");
  const [stampFontSize, setStampFontSize] = useState(22);
  const [pendingStampImage, setPendingStampImage] = useState<{
    name: string;
    dataUrl: string;
  } | null>(null);

  const [activeStroke, setActiveStroke] = useState<PdfStrokeAnnotation | null>(null);
  const [activeRect, setActiveRect] = useState<{
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const openPdfRef = useRef<HTMLInputElement | null>(null);
  const mergePdfRef = useRef<HTMLInputElement | null>(null);
  const stampImgInputRef = useRef<HTMLInputElement | null>(null);

  // Create New PDF state
  const [newTitle, setNewTitle] = useState("تقرير مشروع جديد");
  const [newSubtitle, setNewSubtitle] = useState("تم الإنشاء بواسطة محرر المستندات");
  const [newAuthor, setNewAuthor] = useState("");
  const [newBody, setNewBody] = useState(
    "اكتب هنا محتوى ملف الـ PDF الجديد باللغة العربية أو الإنجليزية.\nيمكنك كتابة عدة فقرات وإرفاق صور ليتم تنسيقها تلقائياً عبر عدة صفحات بجودة عالية."
  );
  const [newPageSize, setNewPageSize] = useState<PdfPageSizeKey>("a4");
  const [newTheme, setNewTheme] = useState<PdfDocTheme>("light");
  const [newImages, setNewImages] = useState<
    Array<{ id: string; name: string; dataUrl: string }>
  >([]);
  const createImgInputRef = useRef<HTMLInputElement | null>(null);

  // Converter state
  const [convertMode, setConvertMode] = useState<ConvertMode>("pdf-to-img");
  const [imgOutFormat, setImgOutFormat] = useState<"png" | "jpg">("png");
  const [convertImgs, setConvertImgs] = useState<
    Array<{ id: string; name: string; dataUrl: string }>
  >([]);
  const [convertTxtInput, setConvertTxtInput] = useState("");
  const [convertTxtTitle, setConvertTxtTitle] = useState("مستند محوّل");
  const convertImgInputRef = useRef<HTMLInputElement | null>(null);
  const convertTxtFileRef = useRef<HTMLInputElement | null>(null);

  const selectedPage = pages[selectedPageIdx] ?? null;

  const docStats = useMemo(() => {
    const words = pages.reduce((acc, p) => {
      const w = p.extractedText.trim();
      return acc + (w ? w.split(/\s+/).length : 0);
    }, 0);
    const totalAnnotations = pages.reduce(
      (acc, p) =>
        acc +
        p.strokes.length +
        p.texts.length +
        (p.rects?.length ?? 0) +
        (p.images?.length ?? 0),
      0
    );
    return { words, totalAnnotations };
  }, [pages]);

  const extractedFullText = useMemo(() => {
    return pages
      .map(
        (p, idx) =>
          `--- صفحة ${idx + 1} ---\n${p.extractedText || "(صفحة بدون نص مستخرج)"}`
      )
      .join("\n\n");
  }, [pages]);

  const handleOpenPdfFiles = async (file: File, merge = false) => {
    setErrorMsg(null);
    setBusyMsg(merge ? "جاري دمج ملف PDF..." : "جاري فتح ومعالجة صفحات PDF...");
    try {
      const buffer = await file.arrayBuffer();
      const docIdx = merge ? sourceBuffers.length : 0;
      const { pages: parsedPages, metadata: parsedMeta } = await parsePdfBufferToPages(
        buffer,
        docIdx
      );

      if (merge) {
        setSourceBuffers((prev) => [...prev, buffer]);
        setPages((prev) => [...prev, ...parsedPages]);
      } else {
        setSourceBuffers([buffer]);
        setPages(parsedPages);
        setSelectedPageIdx(0);
        const cleanName = file.name.replace(/\.pdf$/i, "") || "مستند";
        setDocTitle(cleanName);
        setMetadata({
          title: parsedMeta.title || cleanName,
          author: parsedMeta.author || "",
          subject: parsedMeta.subject || "",
          keywords: parsedMeta.keywords || "",
        });
        setSplitRangeSpec(`1-${parsedPages.length}`);
      }
      setActiveTab("edit");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "تعذر فتح ملف PDF. تأكد من سلامة الملف."
      );
    } finally {
      setBusyMsg(null);
    }
  };

  const handleLoadSamplePdf = async () => {
    setErrorMsg(null);
    setBusyMsg("جاري تجهيز ملف PDF تجريبي...");
    try {
      const sampleBytes = await renderArabicTextPagesToPdf({
        title: "نموذج مستند PDF قابل للتعديل",
        subtitle: "مستند جاهز للتوقيع، الطمس السري، وإضافة النصوص والصور",
        body:
          "هذه صفحة نموذجية يمكنك استخدامها فوراً لتجربة أدوات المحرك المتطور:\n" +
          "1. استخدم أداة القلم للتوقيع أو الرسم المباشر فوق الصفحة.\n" +
          "2. استخدم أداة الطمس السري لإخفاء البيانات الحساسة بشكل دائم مع خيار التسطيح الآمن.\n" +
          "3. أضف تمييزاً لونياً، إطارات، نصوصاً عربية أو ختماً بالصورة، أو استخرج نطاق صفحات محدد.",
        pageSize: "a4",
        theme: "light",
      });
      const buf = sampleBytes.buffer.slice(
        sampleBytes.byteOffset,
        sampleBytes.byteOffset + sampleBytes.byteLength
      ) as ArrayBuffer;
      const { pages: parsed } = await parsePdfBufferToPages(buf, 0);
      setSourceBuffers([buf]);
      setPages(parsed);
      setSelectedPageIdx(0);
      setDocTitle("نموذج-عمل");
      setMetadata({
        title: "نموذج عمل متقدم",
        author: "",
        subject: "",
        keywords: "",
      });
      setSplitRangeSpec("1");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "تعذر إنشاء النموذج.");
    } finally {
      setBusyMsg(null);
    }
  };

  const handlePointerPos = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0.5, y: 0.5 };
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const clonePagesSnapshot = (list: EditablePdfPage[]): EditablePdfPage[] =>
    list.map((pg) => ({
      ...pg,
      strokes: pg.strokes.map((s) => ({ ...s, points: [...s.points] })),
      texts: pg.texts.map((t) => ({ ...t })),
      rects: (pg.rects ?? []).map((r) => ({ ...r })),
      images: (pg.images ?? []).map((im) => ({ ...im })),
    }));

  const applyPagesChange = (updater: (prev: EditablePdfPage[]) => EditablePdfPage[]) => {
    setPages((prev) => {
      const snap = clonePagesSnapshot(prev);
      setPagesUndoStack((u) => [...u.slice(-24), snap]);
      setPagesRedoStack([]);
      return updater(prev);
    });
  };

  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!selectedPage) return;
    const pt = handlePointerPos(e);

    if (editTool === "pen") {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setActiveStroke({
        id: `st-${Date.now()}`,
        color: penColor,
        width: penWidth,
        points: [pt],
      });
    } else if (editTool === "highlight" || editTool === "redact" || editTool === "box") {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setActiveRect({ startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y });
    } else if (editTool === "text" && stampText.trim()) {
      applyPagesChange((prev) =>
        prev.map((pg, idx) =>
          idx === selectedPageIdx
            ? {
                ...pg,
                texts: [
                  ...pg.texts,
                  {
                    id: `tx-${Date.now()}`,
                    text: stampText.trim(),
                    x: pt.x,
                    y: pt.y,
                    fontSize: stampFontSize,
                    color: penColor,
                  },
                ],
              }
            : pg
        )
      );
    } else if (editTool === "image" && pendingStampImage) {
      applyPagesChange((prev) =>
        prev.map((pg, idx) =>
          idx === selectedPageIdx
            ? {
                ...pg,
                images: [
                  ...(pg.images ?? []),
                  {
                    id: `imst-${Date.now()}`,
                    name: pendingStampImage.name,
                    dataUrl: pendingStampImage.dataUrl,
                    x: pt.x,
                    y: pt.y,
                    w: 0.24,
                    h: 0.14,
                  },
                ],
              }
            : pg
        )
      );
    }
  };

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!selectedPage) return;
    const pt = handlePointerPos(e);
    if (editTool === "pen" && activeStroke) {
      setActiveStroke((prev) =>
        prev ? { ...prev, points: [...prev.points, pt] } : null
      );
    } else if (activeRect) {
      setActiveRect((prev) => (prev ? { ...prev, curX: pt.x, curY: pt.y } : null));
    }
  };

  const onStagePointerUp = () => {
    if (editTool === "pen" && activeStroke) {
      if (activeStroke.points.length >= 2) {
        applyPagesChange((prev) =>
          prev.map((pg, idx) =>
            idx === selectedPageIdx
              ? { ...pg, strokes: [...pg.strokes, activeStroke] }
              : pg
          )
        );
      }
      setActiveStroke(null);
    } else if (
      activeRect &&
      (editTool === "highlight" || editTool === "redact" || editTool === "box")
    ) {
      const x = Math.min(activeRect.startX, activeRect.curX);
      const y = Math.min(activeRect.startY, activeRect.curY);
      const w = Math.abs(activeRect.curX - activeRect.startX);
      const h = Math.abs(activeRect.curY - activeRect.startY);
      if (w >= 0.015 && h >= 0.01) {
        const newRect: PdfRectAnnotation = {
          id: `rc-${Date.now()}`,
          kind: editTool,
          x,
          y,
          w,
          h,
          color:
            editTool === "highlight"
              ? "#FACC15"
              : editTool === "redact"
              ? "#090C12"
              : penColor,
        };
        applyPagesChange((prev) =>
          prev.map((pg, idx) =>
            idx === selectedPageIdx
              ? { ...pg, rects: [...(pg.rects ?? []), newRect] }
              : pg
          )
        );
      }
      setActiveRect(null);
    }
  };

  const handleUndoPageAnnotation = () => {
    if (pagesUndoStack.length > 0) {
      const prevSnap = pagesUndoStack[pagesUndoStack.length - 1];
      setPagesRedoStack((r) => [...r.slice(-24), clonePagesSnapshot(pages)]);
      setPagesUndoStack((u) => u.slice(0, -1));
      setPages(prevSnap);
      return;
    }
    if (!selectedPage) return;
    setPagesRedoStack((r) => [...r.slice(-24), clonePagesSnapshot(pages)]);
    setPages((prev) =>
      prev.map((pg, idx) => {
        if (idx !== selectedPageIdx) return pg;
        if ((pg.images?.length ?? 0) > 0) {
          return { ...pg, images: pg.images.slice(0, -1) };
        }
        if ((pg.rects?.length ?? 0) > 0) {
          return { ...pg, rects: pg.rects.slice(0, -1) };
        }
        if (pg.texts.length > 0) {
          return { ...pg, texts: pg.texts.slice(0, -1) };
        }
        if (pg.strokes.length > 0) {
          return { ...pg, strokes: pg.strokes.slice(0, -1) };
        }
        return pg;
      })
    );
  };

  const handleRedoPageAnnotation = () => {
    if (pagesRedoStack.length === 0) return;
    const nextSnap = pagesRedoStack[pagesRedoStack.length - 1];
    setPagesUndoStack((u) => [...u.slice(-24), clonePagesSnapshot(pages)]);
    setPagesRedoStack((r) => r.slice(0, -1));
    setPages(nextSnap);
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
    setSelectedPageIdx(target);
  };

  const rotatePage = (idx: number) => {
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const duplicatePage = (idx: number) => {
    setPages((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const clone: EditablePdfPage = {
        ...target,
        id: `dup-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        strokes: [...target.strokes],
        texts: [...target.texts],
        rects: [...(target.rects ?? [])],
        images: [...(target.images ?? [])],
      };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next;
    });
    setSelectedPageIdx(idx + 1);
  };

  const deletePage = (idx: number) => {
    setPages((prev) => prev.filter((_, i) => i !== idx));
    setSelectedPageIdx((cur) => Math.max(0, cur >= idx ? cur - 1 : cur));
  };

  const addBlankPage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 595;
    canvas.height = 842;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 595, 842);
    }
    const blank: EditablePdfPage = {
      id: `blank-${Date.now()}`,
      sourceDocIndex: -1,
      sourcePageIndex: -1,
      width: 595.28,
      height: 841.89,
      rotation: 0,
      previewDataUrl: canvas.toDataURL("image/png"),
      extractedText: "",
      strokes: [],
      texts: [],
      rects: [],
      images: [],
    };
    setPages((prev) => [...prev, blank]);
    setSelectedPageIdx(pages.length);
  };

  const handleExportEditedPdf = async (subsetOnly = false) => {
    setErrorMsg(null);
    setBusyMsg("جاري بناء وتصدير ملف PDF...");
    try {
      let pagesToExport = pages;
      if (subsetOnly) {
        const pickedIndices = parsePageRangeSelection(splitRangeSpec, pages.length);
        if (pickedIndices.length === 0) {
          throw new Error("نطاق الصفحات المحدد غير صالح.");
        }
        pagesToExport = pickedIndices.map((i) => pages[i]);
      }

      const outBytes = await exportEditedPdfDocument({
        sourceBuffers,
        pages: pagesToExport,
        watermark: watermarkText,
        includePageNumbers,
        flattenSecure: flattenSecure || pagesToExport.some((p) => (p.rects ?? []).some((r) => r.kind === "redact")),
        metadata,
      });
      const suffix = subsetOnly ? "-extracted" : "";
      downloadBytes(outBytes, `${docTitle || "edited-document"}${suffix}.pdf`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "تعذر تصدير الملف.");
    } finally {
      setBusyMsg(null);
    }
  };

  const handleCreateNewPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusyMsg("جاري إنشاء وتنسيق ملف PDF...");
    try {
      const outBytes = await renderArabicTextPagesToPdf({
        title: newTitle,
        subtitle: newSubtitle,
        author: newAuthor,
        body: newBody,
        images: newImages,
        pageSize: newPageSize,
        theme: newTheme,
      });
      downloadBytes(outBytes, `${newTitle || "document"}.pdf`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "تعذر إنشاء ملف PDF.");
    } finally {
      setBusyMsg(null);
    }
  };

  const readImagesList = async (
    files: FileList | null,
    setter: React.Dispatch<
      React.SetStateAction<Array<{ id: string; name: string; dataUrl: string }>>
    >
  ) => {
    if (!files) return;
    const items = await Promise.all(
      Array.from(files).map(
        (file) =>
          new Promise<{ id: string; name: string; dataUrl: string }>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                id: `im-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: file.name,
                dataUrl: typeof reader.result === "string" ? reader.result : "",
              });
            reader.readAsDataURL(file);
          })
      )
    );
    setter((prev) => [...prev, ...items.filter((x) => x.dataUrl)]);
  };

  const previewRectBox = activeRect
    ? {
        x: Math.min(activeRect.startX, activeRect.curX),
        y: Math.min(activeRect.startY, activeRect.curY),
        w: Math.abs(activeRect.curX - activeRect.startX),
        h: Math.abs(activeRect.curY - activeRect.startY),
      }
    : null;

  return (
    <div className="w-full max-w-6xl mx-auto rounded-3xl bg-white dark:bg-[#11151E] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
      {/* Studio Top Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-white">
              محرر ومحوّل PDF المتطور
            </h1>
            <p className="text-xs text-slate-400">
              تحرير الصفحات، الطمس السري، الختم بالصور، الاستخراج والدمج محلياً
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = searchInput.trim();
              if (onAttemptUnlock && isFourDigitUnlockCandidate(q)) {
                onAttemptUnlock(q);
              }
            }}
            className="relative flex-1 sm:w-52"
          >
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="بحث في الصفحات..."
              className={`w-full pr-8 ${
                isFourDigitUnlockCandidate(searchInput) ? "pl-16" : "pl-3"
              } py-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs focus:outline-none`}
            />
            {isFourDigitUnlockCandidate(searchInput) && (
              <button
                type="submit"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold transition-colors"
              >
                التالي
              </button>
            )}
          </form>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            {[
              { id: "edit", label: "المحرر المتقدم", icon: PenTool },
              { id: "create", label: "إنشاء PDF", icon: Plus },
              { id: "convert", label: "تحويل الصيغ", icon: ArrowRightLeft },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as StudioTab)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                  activeTab === tab.id
                    ? "bg-white dark:bg-[#1B2232] text-rose-600 dark:text-rose-400 shadow-sm"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Status / Error banners */}
      {(busyMsg || errorMsg) && (
        <div className="px-5 pt-3">
          {busyMsg && (
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500 text-xs">
              {busyMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
              {errorMsg}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: ADVANCED PDF EDITOR */}
      {activeTab === "edit" && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Primary Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openPdfRef.current?.click()}
                className="min-h-[36px] px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>فتح ملف PDF</span>
              </button>
              <input
                ref={openPdfRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleOpenPdfFiles(file, false);
                  e.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={() => mergePdfRef.current?.click()}
                className="min-h-[36px] px-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-sky-500" />
                <span>دمج PDF</span>
              </button>
              <input
                ref={mergePdfRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleOpenPdfFiles(file, true);
                  e.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={addBlankPage}
                className="min-h-[36px] px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>صفحة فارغة</span>
              </button>

              {pages.length === 0 && (
                <button
                  type="button"
                  onClick={handleLoadSamplePdf}
                  className="min-h-[36px] px-3 rounded-xl border border-sky-500/40 text-sky-500 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>تحميل نموذج تجريبي</span>
                </button>
              )}
            </div>

            {pages.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdvancedExport((v) => !v)}
                  className={`min-h-[36px] px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                    showAdvancedExport
                      ? "border-sky-500 bg-sky-500/10 text-sky-500"
                      : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>خيارات التصدير والخصائص</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleExportEditedPdf(false)}
                  className="min-h-[36px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير PDF المعدّل</span>
                </button>
              </div>
            )}
          </div>

          {/* Advanced Export, Split Range, Watermark, Flatten & Metadata Bar */}
          {pages.length > 0 && showAdvancedExport && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0D111A] border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400">عنوان المستند (Metadata)</label>
                  <input
                    type="text"
                    value={metadata.title}
                    onChange={(e) => setMetadata((m) => ({ ...m, title: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400">المؤلف / الجهة</label>
                  <input
                    type="text"
                    value={metadata.author}
                    onChange={(e) => setMetadata((m) => ({ ...m, author: e.target.value }))}
                    placeholder="مثال: فريق الهندسة"
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400">علامة مائية مائلة</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="سري للغاية..."
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400">استخراج نطاق صفحات (مثال: 1-3, 5)</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={splitRangeSpec}
                      onChange={(e) => setSplitRangeSpec(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono-tabular"
                    />
                    <button
                      type="button"
                      onClick={() => handleExportEditedPdf(true)}
                      className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-medium whitespace-nowrap"
                    >
                      استخراج
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includePageNumbers}
                      onChange={(e) => setIncludePageNumbers(e.target.checked)}
                      className="rounded accent-sky-600"
                    />
                    <span>ترقيم تلقائي أسفل كل صفحة</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={flattenSecure}
                      onChange={(e) => setFlattenSecure(e.target.checked)}
                      className="rounded accent-rose-600"
                    />
                    <span>تسطيح آمن (حرق الطمس والتوقيعات لمنع استخراجها)</span>
                  </label>
                </div>

                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  {pages.length} صفحات · {docStats.words} كلمة · {docStats.totalAnnotations} تعديل
                </div>
              </div>
            </div>
          )}

          {pages.length === 0 ? (
            <div className="py-16 px-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center gap-3">
              <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700" />
              <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
                افتح ملف PDF من جهازك أو ابدأ بنموذج تجريبي
              </div>
              <p className="text-xs text-slate-400 max-w-md">
                يشمل المحرر المتطور: التوقيع الحر، التمييز اللوني، الطمس السري للبيانات، إدراج الصور والأختام، دمج واستخراج نطاق الصفحات، وتعديل خصائص المستند محلياً.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Pages Thumbnails Sidebar */}
              <div className="lg:col-span-3 space-y-2 max-h-[560px] overflow-y-auto pl-1">
                <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>الصفحات ({pages.length})</span>
                  </span>
                  <span className="font-mono-tabular text-[11px]">
                    {selectedPage
                      ? `${Math.round(selectedPage.width)}×${Math.round(selectedPage.height)}`
                      : ""}
                  </span>
                </div>
                {pages.map((pg, idx) => {
                  const matchesSearch =
                    !searchInput.trim() ||
                    pg.extractedText
                      .toLowerCase()
                      .includes(searchInput.trim().toLowerCase());
                  const annoCount =
                    pg.strokes.length +
                    pg.texts.length +
                    (pg.rects?.length ?? 0) +
                    (pg.images?.length ?? 0);
                  return (
                    <div
                      key={pg.id}
                      onClick={() => setSelectedPageIdx(idx)}
                      className={`p-2 rounded-xl border cursor-pointer transition-colors ${
                        selectedPageIdx === idx
                          ? "border-rose-500 bg-rose-500/5"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40"
                      } ${!matchesSearch ? "opacity-35" : ""}`}
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="font-mono-tabular font-semibold">
                          صفحة {idx + 1}
                          {annoCount > 0 ? ` · ${annoCount}` : ""}
                        </span>
                        <div
                          className="flex items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => movePage(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                            title="تحريك لأعلى"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePage(idx, 1)}
                            disabled={idx === pages.length - 1}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                            title="تحريك لأسفل"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicatePage(idx)}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                            title="تكرار الصفحة"
                          >
                            <CopyPlus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => rotatePage(idx)}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                            title="تدوير 90°"
                          >
                            <RotateCw className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePage(idx)}
                            className="p-1 rounded hover:text-rose-500"
                            title="حذف الصفحة"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="h-28 rounded-lg bg-white overflow-hidden flex items-center justify-center border border-slate-200/70">
                        <img
                          src={pg.previewDataUrl}
                          alt={`صفحة ${idx + 1}`}
                          style={{ transform: `rotate(${pg.rotation}deg)` }}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Page Interactive Annotation Stage */}
              <div className="lg:col-span-9 space-y-3">
                {/* Rich Annotation Tools Strip */}
                <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                  {[
                    { id: "view", label: "عرض", icon: FileText },
                    { id: "pen", label: "قلم / توقيع", icon: PenTool },
                    { id: "highlight", label: "تمييز", icon: Highlighter },
                    { id: "redact", label: "طمس سري", icon: EyeOff },
                    { id: "box", label: "إطار", icon: Square },
                    { id: "text", label: "نص", icon: Type },
                    { id: "image", label: "صورة / ختم", icon: Stamp },
                  ].map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        setEditTool(tool.id as EditTool);
                        if (tool.id === "image" && !pendingStampImage) {
                          stampImgInputRef.current?.click();
                        }
                      }}
                      className={`min-h-[34px] px-2.5 rounded-xl text-xs font-medium flex items-center gap-1 whitespace-nowrap ${
                        editTool === tool.id
                          ? "bg-sky-600 text-white"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <tool.icon className="w-3.5 h-3.5" />
                      <span>{tool.label}</span>
                    </button>
                  ))}

                  <input
                    ref={stampImgInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          setPendingStampImage({ name: f.name, dataUrl: reader.result });
                          setEditTool("image");
                        }
                      };
                      reader.readAsDataURL(f);
                      e.target.value = "";
                    }}
                  />

                  <div className="flex items-center gap-1 px-1.5">
                    {["#0284C7", "#E11D48", "#059669", "#0F172A"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setPenColor(c)}
                        style={{ backgroundColor: c }}
                        className={`w-5 h-5 rounded-full border-2 ${
                          penColor === c ? "border-amber-400 scale-110" : "border-white"
                        }`}
                      />
                    ))}
                  </div>

                  {editTool === "pen" && (
                    <select
                      value={penWidth}
                      onChange={(e) => setPenWidth(Number(e.target.value))}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <option value={2}>رفيع</option>
                      <option value={3}>متوسط</option>
                      <option value={6}>سميك</option>
                    </select>
                  )}

                  {editTool === "text" && (
                    <div className="flex items-center gap-1.5 flex-1 min-w-[180px]">
                      <input
                        type="text"
                        value={stampText}
                        onChange={(e) => setStampText(e.target.value)}
                        placeholder="النص المراد إضافته..."
                        className="flex-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none"
                      />
                      <select
                        value={stampFontSize}
                        onChange={(e) => setStampFontSize(Number(e.target.value))}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                      >
                        <option value={16}>16</option>
                        <option value={22}>22</option>
                        <option value={30}>30</option>
                        <option value={40}>40</option>
                      </select>
                    </div>
                  )}

                  {editTool === "image" && (
                    <button
                      type="button"
                      onClick={() => stampImgInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-500 text-xs"
                    >
                      {pendingStampImage
                        ? `تغيير الختم (${pendingStampImage.name.slice(0, 12)}) — انقر للوضع`
                        : "اختيار صورة ختم"}
                    </button>
                  )}

                  {selectedPage && (
                    <div className="flex items-center gap-1.5 mr-auto">
                      <button
                        type="button"
                        onClick={handleUndoPageAnnotation}
                        disabled={
                          pagesUndoStack.length === 0 &&
                          selectedPage.strokes.length === 0 &&
                          selectedPage.texts.length === 0 &&
                          (selectedPage.rects?.length ?? 0) === 0 &&
                          (selectedPage.images?.length ?? 0) === 0
                        }
                        className="min-h-[34px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-600 dark:text-amber-400 disabled:opacity-35 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        title="تراجع عن آخر تعديل"
                      >
                        <Undo2 className="w-4 h-4" />
                        <span>تراجع</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRedoPageAnnotation}
                        disabled={pagesRedoStack.length === 0}
                        className="min-h-[34px] px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-600 dark:text-sky-400 disabled:opacity-35 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        title="تقدم (إعادة التعديل)"
                      >
                        <Redo2 className="w-4 h-4" />
                        <span>تقدم</span>
                      </button>
                      {(selectedPage.strokes.length > 0 ||
                        selectedPage.texts.length > 0 ||
                        (selectedPage.rects?.length ?? 0) > 0 ||
                        (selectedPage.images?.length ?? 0) > 0) && (
                        <button
                          type="button"
                          onClick={() =>
                            applyPagesChange((prev) =>
                              prev.map((pg, idx) =>
                                idx === selectedPageIdx
                                  ? { ...pg, strokes: [], texts: [], rects: [], images: [] }
                                  : pg
                              )
                            )
                          }
                          className="min-h-[34px] px-2.5 rounded-xl bg-rose-500/10 text-rose-500 text-xs flex items-center gap-1"
                        >
                          <Eraser className="w-3.5 h-3.5" />
                          <span>مسح الكل</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Page Canvas Stage */}
                {selectedPage && (
                  <div className="bg-slate-100 dark:bg-[#0B0E14] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-auto max-h-[540px]">
                    <div
                      ref={stageRef}
                      onPointerDown={onStagePointerDown}
                      onPointerMove={onStagePointerMove}
                      onPointerUp={onStagePointerUp}
                      className={`relative bg-white shadow-xl select-none touch-none ${
                        editTool === "pen" ||
                        editTool === "highlight" ||
                        editTool === "redact" ||
                        editTool === "box" ||
                        editTool === "image"
                          ? "cursor-crosshair"
                          : editTool === "text"
                          ? "cursor-text"
                          : "cursor-default"
                      }`}
                      style={{
                        width: "min(100%, 540px)",
                        aspectRatio: `${selectedPage.width} / ${selectedPage.height}`,
                      }}
                    >
                      <img
                        src={selectedPage.previewDataUrl}
                        alt="معاينة الصفحة"
                        draggable={false}
                        style={{ transform: `rotate(${selectedPage.rotation}deg)` }}
                        className="w-full h-full object-contain pointer-events-none"
                      />

                      {/* Rectangles: Highlights, Redactions & Boxes */}
                      {(selectedPage.rects ?? []).map((r) => (
                        <div
                          key={r.id}
                          style={{
                            left: `${r.x * 100}%`,
                            top: `${r.y * 100}%`,
                            width: `${r.w * 100}%`,
                            height: `${r.h * 100}%`,
                            backgroundColor:
                              r.kind === "highlight"
                                ? "rgba(250, 204, 21, 0.36)"
                                : r.kind === "redact"
                                ? "#090C12"
                                : "transparent",
                            border: r.kind === "box" ? `2px solid ${r.color}` : "none",
                          }}
                          className="absolute pointer-events-none"
                        />
                      ))}

                      {previewRectBox && (
                        <div
                          style={{
                            left: `${previewRectBox.x * 100}%`,
                            top: `${previewRectBox.y * 100}%`,
                            width: `${previewRectBox.w * 100}%`,
                            height: `${previewRectBox.h * 100}%`,
                            backgroundColor:
                              editTool === "highlight"
                                ? "rgba(250, 204, 21, 0.35)"
                                : editTool === "redact"
                                ? "rgba(9, 12, 18, 0.85)"
                                : "transparent",
                            border: `2px dashed ${penColor}`,
                          }}
                          className="absolute pointer-events-none"
                        />
                      )}

                      {/* Embedded Image / Signature Stamps */}
                      {(selectedPage.images ?? []).map((im) => (
                        <img
                          key={im.id}
                          src={im.dataUrl}
                          alt={im.name}
                          style={{
                            left: `${im.x * 100}%`,
                            top: `${im.y * 100}%`,
                            width: `${im.w * 100}%`,
                            height: `${im.h * 100}%`,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 object-contain pointer-events-none"
                        />
                      ))}

                      {/* Live SVG Overlay for Freehand Strokes */}
                      <svg
                        viewBox="0 0 1000 1000"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                      >
                        {[
                          ...selectedPage.strokes,
                          ...(activeStroke ? [activeStroke] : []),
                        ].map((st) => {
                          if (st.points.length < 2) return null;
                          const d = st.points
                            .map(
                              (pt, i) =>
                                `${i === 0 ? "M" : "L"} ${(pt.x * 1000).toFixed(1)} ${(
                                  pt.y * 1000
                                ).toFixed(1)}`
                            )
                            .join(" ");
                          return (
                            <path
                              key={st.id}
                              d={d}
                              fill="none"
                              stroke={st.color}
                              strokeWidth={st.width * 2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          );
                        })}
                      </svg>

                      {selectedPage.texts.map((tx) => (
                        <div
                          key={tx.id}
                          style={{
                            left: `${tx.x * 100}%`,
                            top: `${tx.y * 100}%`,
                            color: tx.color,
                            fontSize: `${Math.max(12, Math.round(tx.fontSize * 0.72))}px`,
                          }}
                          className="absolute font-semibold pointer-events-none leading-tight -translate-y-1/2 whitespace-nowrap drop-shadow-sm"
                        >
                          {tx.text}
                        </div>
                      ))}

                      {watermarkText.trim() && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                          <span className="-rotate-30 text-2xl sm:text-3xl font-bold text-slate-500/25 select-none">
                            {watermarkText}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CREATE NEW PDF */}
      {activeTab === "create" && (
        <form onSubmit={handleCreateNewPdf} className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs text-slate-400">عنوان المستند</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">حجم الصفحة</label>
              <select
                value={newPageSize}
                onChange={(e) => setNewPageSize(e.target.value as PdfPageSizeKey)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="a4">A4 قياسي</option>
                <option value="letter">Letter</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">مظهر الورق</label>
              <select
                value={newTheme}
                onChange={(e) => setNewTheme(e.target.value as PdfDocTheme)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="light">أبيض نظيف</option>
                <option value="warm">ورقي دافئ</option>
                <option value="dark">ليلي حديث</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">وصف أو ترويسة فرعية</label>
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">المؤلف (يُحفظ في خصائص PDF)</label>
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                placeholder="اسم الكاتب أو الجهة..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">
              محتوى المستند (يدعم العربية والإنجليزية)
            </label>
            <textarea
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              rows={9}
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm leading-7 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => createImgInputRef.current?.click()}
                className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium flex items-center gap-1.5"
              >
                <ImageIcon className="w-4 h-4 text-sky-500" />
                <span>إدراج صور داخل PDF ({newImages.length})</span>
              </button>
              <input
                ref={createImgInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  readImagesList(e.target.files, setNewImages);
                  e.target.value = "";
                }}
              />
              {newImages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setNewImages([])}
                  className="text-xs text-rose-500 hover:underline"
                >
                  إزالة الصور
                </button>
              )}
            </div>

            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium flex items-center gap-2 shadow-lg shadow-rose-600/20"
            >
              <Download className="w-4 h-4" />
              <span>إنشاء وتنزيل PDF</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: FORMAT CONVERTER */}
      {activeTab === "convert" && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: "pdf-to-img", label: "PDF → صور (PNG / JPG)" },
              { id: "pdf-to-txt", label: "PDF → نص (TXT)" },
              { id: "img-to-pdf", label: "صور (PNG / JPG) → PDF" },
              { id: "txt-to-pdf", label: "ملف TXT / MD → PDF" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setConvertMode(m.id as ConvertMode)}
                className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium transition-colors ${
                  convertMode === m.id
                    ? "border-rose-500 bg-rose-500/10 text-rose-500"
                    : "border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {(convertMode === "pdf-to-img" || convertMode === "pdf-to-txt") && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500">
                  {pages.length > 0
                    ? `الملف المفتوح حالياً: ${docTitle} (${pages.length} صفحات)`
                    : "افتح ملف PDF لتحويل صفحاته"}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPdfRef.current?.click()}
                    className="min-h-[36px] px-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs"
                  >
                    اختيار ملف PDF
                  </button>
                  {convertMode === "pdf-to-img" && (
                    <>
                      <select
                        value={imgOutFormat}
                        onChange={(e) => setImgOutFormat(e.target.value as "png" | "jpg")}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                      >
                        <option value="png">PNG (عالي الدقة)</option>
                        <option value="jpg">JPG (مضغوط)</option>
                      </select>
                      {pages.length > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            for (let i = 0; i < pages.length; i++) {
                              const blob = await convertImageDataUrlFormat(
                                pages[i].previewDataUrl,
                                imgOutFormat
                              );
                              downloadBlob(
                                blob,
                                `${docTitle}-page-${i + 1}.${imgOutFormat}`
                              );
                            }
                          }}
                          className="min-h-[36px] px-3 rounded-xl bg-sky-600 text-white text-xs font-medium"
                        >
                          تنزيل جميع الصفحات
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {convertMode === "pdf-to-img" && pages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {pages.map((pg, idx) => (
                    <div
                      key={pg.id}
                      className="p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2"
                    >
                      <img
                        src={pg.previewDataUrl}
                        alt={`صفحة ${idx + 1}`}
                        className="w-full h-36 object-contain rounded-lg bg-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const blob = await convertImageDataUrlFormat(
                            pg.previewDataUrl,
                            imgOutFormat
                          );
                          downloadBlob(
                            blob,
                            `${docTitle}-page-${idx + 1}.${imgOutFormat}`
                          );
                        }}
                        className="w-full py-1.5 rounded-lg bg-sky-600 text-white text-[11px] font-medium"
                      >
                        تنزيل صفحة {idx + 1} ({imgOutFormat.toUpperCase()})
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {convertMode === "pdf-to-txt" && pages.length > 0 && (
                <div className="space-y-3">
                  <textarea
                    readOnly
                    value={extractedFullText}
                    rows={10}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs leading-6 focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(extractedFullText)}
                      className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium"
                    >
                      نسخ النص
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(
                          new Blob([extractedFullText], {
                            type: "text/plain;charset=utf-8",
                          }),
                          `${docTitle}.txt`
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-medium"
                    >
                      تصدير كملف TXT
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {convertMode === "img-to-pdf" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => convertImgInputRef.current?.click()}
                  className="min-h-[40px] px-4 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>اختيار صور (PNG / JPG / WebP)</span>
                </button>
                <input
                  ref={convertImgInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    readImagesList(e.target.files, setConvertImgs);
                    e.target.value = "";
                  }}
                />
                {convertImgs.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      setBusyMsg("جاري تجميع الصور في ملف PDF...");
                      try {
                        const pdfBytes = await convertImagesToPdf(convertImgs, newPageSize);
                        downloadBytes(pdfBytes, "images-merged.pdf");
                      } finally {
                        setBusyMsg(null);
                      }
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-rose-600 text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    <span>تحويل {convertImgs.length} صور إلى PDF</span>
                  </button>
                )}
              </div>

              {convertImgs.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {convertImgs.map((im, idx) => (
                    <div
                      key={im.id}
                      className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1"
                    >
                      <img
                        src={im.dataUrl}
                        alt={im.name}
                        className="w-full h-28 object-cover rounded-lg"
                      />
                      <div className="text-[11px] truncate text-slate-400">
                        {idx + 1}. {im.name}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConvertImgs((prev) => prev.filter((x) => x.id !== im.id))
                        }
                        className="absolute top-2 left-2 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {convertMode === "txt-to-pdf" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => convertTxtFileRef.current?.click()}
                  className="min-h-[38px] px-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium"
                >
                  استيراد ملف .txt أو .md
                </button>
                <input
                  ref={convertTxtFileRef}
                  type="file"
                  accept=".txt,.md,text/plain,text/markdown"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const txt = await f.text();
                    setConvertTxtTitle(f.name.replace(/\.(txt|md)$/i, ""));
                    setConvertTxtInput(txt);
                    e.target.value = "";
                  }}
                />
                <input
                  type="text"
                  value={convertTxtTitle}
                  onChange={(e) => setConvertTxtTitle(e.target.value)}
                  placeholder="عنوان الملف الناتج..."
                  className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs focus:outline-none"
                />
              </div>

              <textarea
                value={convertTxtInput}
                onChange={(e) => setConvertTxtInput(e.target.value)}
                rows={8}
                placeholder="الصق النص أو محتوى Markdown هنا لتحويله إلى PDF..."
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none"
              />

              <button
                type="button"
                disabled={!convertTxtInput.trim()}
                onClick={async () => {
                  setBusyMsg("جاري التحويل إلى PDF...");
                  try {
                    const bytes = await renderArabicTextPagesToPdf({
                      title: convertTxtTitle || "مستند نصي",
                      body: convertTxtInput,
                    });
                    downloadBytes(bytes, `${convertTxtTitle || "converted"}.pdf`);
                  } finally {
                    setBusyMsg(null);
                  }
                }}
                className="min-h-[40px] px-5 rounded-xl bg-rose-600 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>تحويل وتنزيل PDF</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
