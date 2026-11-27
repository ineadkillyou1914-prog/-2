import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Crop,
  Pencil,
  Redo2,
  RotateCcw,
  Scissors,
  Smile,
  Type,
  Undo2,
  X,
} from "lucide-react";

export interface EditedMediaResult {
  kind: "image" | "video";
  url: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  caption: string;
  qualityLabel: string;
  isEditedCopy: boolean;
  trimStartSec?: number;
  trimEndSec?: number;
}

interface MediaEditorModalProps {
  fileUrl: string;
  fileName: string;
  mediaKind: "image" | "video";
  onClose: () => void;
  onSendEditedMedia: (result: EditedMediaResult) => void;
}

type EditorTool = "crop" | "draw" | "text" | "sticker";
type CropPreset = "original" | "1:1" | "4:3" | "16:9";

const BRUSH_COLORS = ["#38BDF8", "#F43F5E", "#10B981", "#F59E0B", "#FFFFFF"];
const STAMPS = ["🔒", "✨", "⚡", "✓", "◈", "★", "🔥"];

export const MediaEditorModal: React.FC<MediaEditorModalProps> = ({
  fileUrl,
  fileName,
  mediaKind,
  onClose,
  onSendEditedMedia,
}) => {
  const [activeTool, setActiveTool] = useState<EditorTool>(
    mediaKind === "image" ? "draw" : "crop"
  );
  const [cropPreset, setCropPreset] = useState<CropPreset>("original");
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[0]);
  const [brushSize, setBrushSize] = useState(5);
  const [overlayText, setOverlayText] = useState("");
  const [textPosition, setTextPosition] = useState<"top" | "center" | "bottom">("bottom");
  const [caption, setCaption] = useState("");
  const [quality, setQuality] = useState<"أصلية" | "عالية HD" | "خفيفة">("عالية HD");

  // Image canvas & undo/redo snapshot history
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  type StrokeItem = { color: string; size: number; points: Array<{ x: number; y: number }> };
  type StampItem = { symbol: string; x: number; y: number };
  type EditorSnapshot = {
    strokes: StrokeItem[];
    stamps: StampItem[];
    cropPreset: CropPreset;
    overlayText: string;
    textPosition: "top" | "center" | "bottom";
  };
  const [strokes, setStrokes] = useState<StrokeItem[]>([]);
  const [stamps, setStamps] = useState<StampItem[]>([]);
  const [undoStack, setUndoStack] = useState<EditorSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<EditorSnapshot[]>([]);
  const isDrawingRef = useRef(false);

  const captureSnapshot = (): EditorSnapshot => ({
    strokes: strokes.map((s) => ({ ...s, points: [...s.points] })),
    stamps: [...stamps],
    cropPreset,
    overlayText,
    textPosition,
  });

  const pushUndoSnapshot = () => {
    setUndoStack((prev) => [...prev.slice(-29), captureSnapshot()]);
    setRedoStack([]);
  };

  const applySnapshot = (snap: EditorSnapshot) => {
    setStrokes(snap.strokes);
    setStamps(snap.stamps);
    setCropPreset(snap.cropPreset);
    setOverlayText(snap.overlayText);
    setTextPosition(snap.textPosition);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevSnap = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, captureSnapshot()]);
    setUndoStack((u) => u.slice(0, -1));
    applySnapshot(prevSnap);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, captureSnapshot()]);
    setRedoStack((r) => r.slice(0, -1));
    applySnapshot(nextSnap);
  };

  // Video trim state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoDuration, setVideoDuration] = useState(15);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(15);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const srcW = img.naturalWidth || 800;
    const srcH = img.naturalHeight || 600;

    let targetRatio = srcW / srcH;
    if (cropPreset === "1:1") targetRatio = 1;
    else if (cropPreset === "4:3") targetRatio = 4 / 3;
    else if (cropPreset === "16:9") targetRatio = 16 / 9;

    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;
    if (srcW / srcH > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }

    const maxW = 900;
    const outW = Math.min(maxW, Math.round(sw));
    const outH = Math.round(outW / targetRatio);
    canvas.width = outW;
    canvas.height = outH;

    ctx.clearRect(0, 0, outW, outH);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

    // Draw freehand strokes
    for (const s of strokes) {
      if (s.points.length < 2) continue;
      ctx.beginPath();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.moveTo(s.points[0].x * outW, s.points[0].y * outH);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x * outW, s.points[i].y * outH);
      }
      ctx.stroke();
    }

    // Draw stamps
    for (const st of stamps) {
      ctx.font = `${Math.round(outW * 0.08)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(st.symbol, st.x * outW, st.y * outH);
    }

    // Draw text overlay
    if (overlayText.trim()) {
      const fontSize = Math.max(20, Math.round(outW * 0.045));
      ctx.font = `600 ${fontSize}px 'IBM Plex Sans Arabic', sans-serif`;
      ctx.textAlign = "center";
      const yPos =
        textPosition === "top"
          ? fontSize * 1.6
          : textPosition === "center"
          ? outH / 2
          : outH - fontSize * 1.1;

      const textWidth = ctx.measureText(overlayText).width;
      ctx.fillStyle = "rgba(9, 12, 18, 0.72)";
      ctx.fillRect(
        outW / 2 - textWidth / 2 - 18,
        yPos - fontSize * 0.85,
        textWidth + 36,
        fontSize * 1.3
      );
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(overlayText, outW / 2, yPos);
    }
  };

  useEffect(() => {
    if (mediaKind !== "image") return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      renderCanvas();
    };
    img.src = fileUrl;
  }, [fileUrl, mediaKind]);

  useEffect(() => {
    if (mediaKind === "image") {
      renderCanvas();
    }
  }, [cropPreset, strokes, stamps, overlayText, textPosition]);

  const getRelativePoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mediaKind !== "image" || activeTool !== "draw") return;
    pushUndoSnapshot();
    isDrawingRef.current = true;
    const pt = getRelativePoint(e);
    setStrokes((prev) => [...prev, { color: brushColor, size: brushSize, points: [pt] }]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || activeTool !== "draw") return;
    const pt = getRelativePoint(e);
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const updated = { ...last, points: [...last.points, pt] };
      return [...prev.slice(0, -1), updated];
    });
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleStamp = (symbol: string) => {
    pushUndoSnapshot();
    const x = 0.25 + Math.random() * 0.5;
    const y = 0.25 + Math.random() * 0.5;
    setStamps((prev) => [...prev, { symbol, x, y }]);
  };

  const handleConfirm = () => {
    if (mediaKind === "image" && canvasRef.current) {
      const qVal = quality === "أصلية" ? 0.96 : quality === "عالية HD" ? 0.85 : 0.62;
      const dataUrl = canvasRef.current.toDataURL("image/jpeg", qVal);
      const approxBytes = Math.round((dataUrl.length * 3) / 4);
      const baseName = fileName.replace(/\.[^.]+$/, "");
      onSendEditedMedia({
        kind: "image",
        url: dataUrl,
        name: `${baseName}_edited.jpg`,
        sizeBytes: approxBytes,
        mimeType: "image/jpeg",
        caption: caption.trim(),
        qualityLabel: quality,
        isEditedCopy: true,
      });
      return;
    }

    onSendEditedMedia({
      kind: "video",
      url: fileUrl,
      name: fileName.replace(/\.[^.]+$/, "") + "_trimmed.mp4",
      sizeBytes: 2480000,
      mimeType: "video/mp4",
      caption: caption.trim() || overlayText.trim(),
      qualityLabel: quality,
      isEditedCopy: true,
      trimStartSec: trimStart,
      trimEndSec: trimEnd,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-3 sm:px-6 h-14 border-b border-white/10 gap-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] px-3 rounded-xl text-xs sm:text-sm text-slate-200 bg-white/10 hover:bg-white/20 flex items-center gap-1.5"
        >
          <X className="w-4 h-4" />
          <span>إلغاء</span>
        </button>

        {/* Clear High-Contrast Undo & Redo Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            title="تراجع عن آخر تعديل"
            className="min-h-[38px] px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 disabled:opacity-35 disabled:border-white/10 disabled:bg-white/5 disabled:text-slate-400 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
            <span>تراجع</span>
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="تقدم (إعادة التعديل)"
            className="min-h-[38px] px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/50 text-sky-200 disabled:opacity-35 disabled:border-white/10 disabled:bg-white/5 disabled:text-slate-400 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Redo2 className="w-4 h-4" />
            <span>تقدم</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="min-h-[40px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors"
        >
          <Check className="w-4 h-4" />
          <span>تم</span>
        </button>
      </div>

      {/* Main Canvas / Video Stage */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden relative">
        {mediaKind === "image" ? (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="max-h-full max-w-full rounded-xl border border-white/10 touch-none cursor-crosshair shadow-2xl"
          />
        ) : (
          <div className="w-full max-w-2xl flex flex-col items-center gap-4">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
              <video
                ref={videoRef}
                src={fileUrl}
                controls
                onLoadedMetadata={(e) => {
                  const dur = Math.max(1, Math.floor(e.currentTarget.duration || 15));
                  setVideoDuration(dur);
                  setTrimEnd(dur);
                }}
                className="w-full h-full object-contain"
              />
              {overlayText && (
                <div className="absolute bottom-12 inset-x-0 text-center pointer-events-none">
                  <span className="px-4 py-1.5 rounded-lg bg-black/70 text-white text-sm font-medium">
                    {overlayText}
                  </span>
                </div>
              )}
            </div>

            {/* Video Trim Range */}
            <div className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-300 font-mono-tabular">
                <span className="flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-sky-400" />
                  نطاق القص
                </span>
                <span>
                  {trimStart}s — {trimEnd}s (المدة: {Math.max(1, trimEnd - trimStart)}s)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] text-slate-400">بداية المقطع</label>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, trimEnd - 1)}
                    value={trimStart}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setTrimStart(val);
                      if (videoRef.current) videoRef.current.currentTime = val;
                    }}
                    className="w-full accent-sky-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">نهاية المقطع</label>
                  <input
                    type="range"
                    min={Math.min(videoDuration, trimStart + 1)}
                    max={videoDuration}
                    value={trimEnd}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setTrimEnd(val);
                      if (videoRef.current) videoRef.current.currentTime = val;
                    }}
                    className="w-full accent-sky-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editor Tools & Controls Dock */}
      <div className="bg-[#0E131D] border-t border-white/10 p-4 space-y-3">
        {/* Tool Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 max-w-4xl mx-auto">
          <div className="flex items-center gap-1.5">
            {mediaKind === "image" && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTool("draw")}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    activeTool === "draw"
                      ? "bg-sky-600 text-white"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>رسم حر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTool("crop")}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    activeTool === "crop"
                      ? "bg-sky-600 text-white"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  <Crop className="w-3.5 h-3.5" />
                  <span>اقتصاص</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTool("sticker")}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    activeTool === "sticker"
                      ? "bg-sky-600 text-white"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  <Smile className="w-3.5 h-3.5" />
                  <span>ملصقات</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                if (activeTool !== "text") pushUndoSnapshot();
                setActiveTool("text");
              }}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                activeTool === "text"
                  ? "bg-sky-600 text-white"
                  : "bg-white/10 text-slate-300"
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>نص</span>
            </button>
            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              className="min-h-[38px] px-3 rounded-xl text-xs font-semibold bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/35 disabled:opacity-35 disabled:bg-white/5 disabled:border-white/10 disabled:text-slate-400 flex items-center gap-1.5"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>تراجع</span>
            </button>
            <button
              type="button"
              disabled={redoStack.length === 0}
              onClick={handleRedo}
              className="min-h-[38px] px-3 rounded-xl text-xs font-semibold bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/35 disabled:opacity-35 disabled:bg-white/5 disabled:border-white/10 disabled:text-slate-400 flex items-center gap-1.5"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span>تقدم</span>
            </button>
            {mediaKind === "image" && (strokes.length > 0 || stamps.length > 0 || cropPreset !== "original" || overlayText.trim().length > 0) && (
              <button
                type="button"
                onClick={() => {
                  pushUndoSnapshot();
                  setStrokes([]);
                  setStamps([]);
                  setCropPreset("original");
                  setOverlayText("");
                }}
                className="min-h-[38px] px-3 rounded-xl text-xs bg-rose-500/20 border border-rose-400/40 text-rose-200 hover:bg-rose-500/35 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>مسح الكل</span>
              </button>
            )}
          </div>

          {/* Quality selector */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
            {(["خفيفة", "عالية HD", "أصلية"] as const).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuality(q)}
                className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                  quality === q ? "bg-white text-slate-900 font-medium" : "text-slate-300"
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-tool options */}
        <div className="max-w-4xl mx-auto">
          {activeTool === "draw" && mediaKind === "image" && (
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                {BRUSH_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBrushColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      brushColor === c ? "border-white scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`لون ${c}`}
                  />
                ))}
              </div>
              <input
                type="range"
                min={2}
                max={16}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-28 accent-sky-500"
              />
            </div>
          )}

          {activeTool === "crop" && mediaKind === "image" && (
            <div className="flex items-center gap-2">
              {(["original", "1:1", "4:3", "16:9"] as CropPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    if (cropPreset !== p) pushUndoSnapshot();
                    setCropPreset(p);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular ${
                    cropPreset === p
                      ? "bg-sky-600 text-white"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  {p === "original" ? "أصلي" : p}
                </button>
              ))}
            </div>
          )}

          {activeTool === "sticker" && mediaKind === "image" && (
            <div className="flex items-center gap-2">
              {STAMPS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStamp(st)}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-lg flex items-center justify-center"
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {activeTool === "text" && (
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                value={overlayText}
                onChange={(e) => setOverlayText(e.target.value)}
                placeholder="أضف نصاً فوق الصورة أو الفيديو..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none"
              />
              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
                {(
                  [
                    { id: "top", label: "أعلى" },
                    { id: "center", label: "وسط" },
                    { id: "bottom", label: "أسفل" },
                  ] as const
                ).map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setTextPosition(pos.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs ${
                      textPosition === pos.id ? "bg-sky-600 text-white" : "text-slate-300"
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Caption input */}
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="أضف تعليقاً مرفقاً مع النسخة المعدّلة..."
            className="w-full mt-2 px-3.5 py-2.5 rounded-xl bg-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};
