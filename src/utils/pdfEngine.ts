import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument, degrees } from "pdf-lib";

// Resolve exact ES module worker shipped in pdfjs-dist/build/
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export interface PdfStrokeAnnotation {
  id: string;
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>; // Normalized 0..1
}

export interface PdfTextAnnotation {
  id: string;
  text: string;
  x: number; // Normalized 0..1
  y: number; // Normalized 0..1
  fontSize: number; // Relative to 600px width
  color: string;
}

export interface PdfRectAnnotation {
  id: string;
  kind: "highlight" | "redact" | "box";
  x: number; // Normalized 0..1 (top-left)
  y: number;
  w: number;
  h: number;
  color: string;
}

export interface PdfImageStampAnnotation {
  id: string;
  name: string;
  dataUrl: string;
  x: number; // Center normalized 0..1
  y: number;
  w: number; // Normalized width 0..1
  h: number; // Normalized height 0..1
}

export interface EditablePdfPage {
  id: string;
  sourceDocIndex: number; // -1 if blank/canvas page
  sourcePageIndex: number;
  width: number;
  height: number;
  rotation: number; // 0, 90, 180, 270
  previewDataUrl: string;
  extractedText: string;
  strokes: PdfStrokeAnnotation[];
  texts: PdfTextAnnotation[];
  rects: PdfRectAnnotation[];
  images: PdfImageStampAnnotation[];
}

export interface PdfDocumentMetadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
}

export type PdfPageSizeKey = "a4" | "letter";
export type PdfDocTheme = "light" | "warm" | "dark";

const PAGE_DIMS: Record<PdfPageSizeKey, { w: number; h: number }> = {
  a4: { w: 595.28, h: 841.89 },
  letter: { w: 612, h: 792 },
};

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadBytes(
  bytes: Uint8Array,
  filename: string,
  mime = "application/pdf"
) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  downloadBlob(new Blob([copy.buffer], { type: mime }), filename);
}

export function parsePageRangeSelection(spec: string, totalPages: number): number[] {
  const clean = spec.trim();
  if (!clean) return Array.from({ length: totalPages }, (_, i) => i);
  const indices = new Set<number>();

  for (const part of clean.split(",")) {
    const token = part.trim();
    if (!token) continue;
    if (token.includes("-")) {
      const [aStr, bStr] = token.split("-").map((s) => s.trim());
      const start = Math.max(1, parseInt(aStr, 10) || 1);
      const end = Math.min(totalPages, parseInt(bStr, 10) || totalPages);
      for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
        indices.add(p - 1);
      }
    } else {
      const single = parseInt(token, 10);
      if (single >= 1 && single <= totalPages) {
        indices.add(single - 1);
      }
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("تعذر تحميل الصورة للتحويل إلى PDF."));
    img.src = src;
  });
}

/**
 * Extracts document metadata & parses all pages using pdfjs-dist.
 */
export async function parsePdfBufferToPages(
  buffer: ArrayBuffer,
  sourceDocIndex: number,
  renderScale = 1.75
): Promise<{ pages: EditablePdfPage[]; metadata: Partial<PdfDocumentMetadata> }> {
  const dataCopy = new Uint8Array(buffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({ data: dataCopy });
  const pdf = await loadingTask.promise;

  let metadata: Partial<PdfDocumentMetadata> = {};
  try {
    const meta = await pdf.getMetadata();
    const info = (meta?.info ?? {}) as Record<string, unknown>;
    metadata = {
      title: typeof info.Title === "string" ? info.Title : undefined,
      author: typeof info.Author === "string" ? info.Author : undefined,
      subject: typeof info.Subject === "string" ? info.Subject : undefined,
      keywords: typeof info.Keywords === "string" ? info.Keywords : undefined,
    };
  } catch {
    metadata = {};
  }

  const pages: EditablePdfPage[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: renderScale });
    const baseViewport = page.getViewport({ scale: 1 });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("تعذر تهيئة محرك الرسم (Canvas) لعرض الصفحة.");

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    let extractedText = "";
    try {
      const textContent = await page.getTextContent();
      extractedText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
    } catch {
      extractedText = "";
    }

    pages.push({
      id: `pg-${sourceDocIndex}-${i}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      sourceDocIndex,
      sourcePageIndex: i - 1,
      width: baseViewport.width,
      height: baseViewport.height,
      rotation: 0,
      previewDataUrl: canvas.toDataURL("image/png"),
      extractedText,
      strokes: [],
      texts: [],
      rects: [],
      images: [],
    });
  }

  return { pages, metadata };
}

/**
 * Renders highlights, permanent black redactions, boxes, image stamps, strokes,
 * Arabic/English text stamps, watermarks, and page numbering onto a PNG layer.
 */
async function renderAnnotationsLayerPng(options: {
  basePreviewDataUrl?: string;
  baseRotation?: number;
  widthPt: number;
  heightPt: number;
  strokes: PdfStrokeAnnotation[];
  texts: PdfTextAnnotation[];
  rects: PdfRectAnnotation[];
  images: PdfImageStampAnnotation[];
  watermark?: string;
  pageNumLabel?: string;
}): Promise<Uint8Array | null> {
  const {
    basePreviewDataUrl,
    baseRotation = 0,
    widthPt,
    heightPt,
    strokes,
    texts,
    rects,
    images,
    watermark,
    pageNumLabel,
  } = options;

  const hasContent =
    Boolean(basePreviewDataUrl) ||
    strokes.length > 0 ||
    texts.length > 0 ||
    rects.length > 0 ||
    images.length > 0 ||
    Boolean(watermark?.trim()) ||
    Boolean(pageNumLabel);

  if (!hasContent) return null;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(600, Math.round(widthPt * 2));
  canvas.height = Math.max(600, Math.round(heightPt * 2));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const w = canvas.width;
  const h = canvas.height;

  // If flattening, draw the source rendered page first so redactions permanently overwrite pixels
  if (basePreviewDataUrl) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    const baseImg = await loadHtmlImage(basePreviewDataUrl);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((baseRotation * Math.PI) / 180);
    const drawW = baseRotation % 180 === 0 ? w : h;
    const drawH = baseRotation % 180 === 0 ? h : w;
    ctx.drawImage(baseImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  // Highlights, Redactions, and Vector Boxes
  for (const r of rects) {
    ctx.save();
    const rx = r.x * w;
    const ry = r.y * h;
    const rw = r.w * w;
    const rh = r.h * h;
    if (r.kind === "highlight") {
      ctx.fillStyle = r.color || "rgba(250, 204, 21, 0.36)";
      ctx.globalAlpha = 0.36;
      ctx.fillRect(rx, ry, rw, rh);
    } else if (r.kind === "redact") {
      ctx.fillStyle = "#090C12";
      ctx.fillRect(rx, ry, rw, rh);
    } else {
      ctx.strokeStyle = r.color || "#0284C7";
      ctx.lineWidth = Math.max(2, w / 280);
      ctx.strokeRect(rx, ry, rw, rh);
    }
    ctx.restore();
  }

  // Embedded image / signature stamps
  for (const im of images) {
    try {
      const imgEl = await loadHtmlImage(im.dataUrl);
      const iw = im.w * w;
      const ih = im.h * h;
      ctx.drawImage(imgEl, im.x * w - iw / 2, im.y * h - ih / 2, iw, ih);
    } catch {}
  }

  // Watermark across diagonal
  if (watermark?.trim()) {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.fillStyle = "rgba(100, 116, 139, 0.24)";
    ctx.font = `700 ${Math.round(w * 0.065)}px "IBM Plex Sans Arabic", "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(watermark.trim(), 0, 0);
    ctx.restore();
  }

  // Freehand strokes
  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width * (w / 600);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x * w, stroke.points[0].y * h);
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Arabic/English text stamps
  for (const item of texts) {
    ctx.save();
    const scaledSize = Math.round(item.fontSize * (w / 600));
    ctx.fillStyle = item.color;
    ctx.font = `600 ${scaledSize}px "IBM Plex Sans Arabic", "Cairo", sans-serif`;
    ctx.direction = /[\u0600-\u06FF]/.test(item.text) ? "rtl" : "ltr";
    ctx.textAlign = /[\u0600-\u06FF]/.test(item.text) ? "right" : "left";
    ctx.textBaseline = "top";
    ctx.fillText(item.text, item.x * w, item.y * h);
    ctx.restore();
  }

  // Auto page numbering footer
  if (pageNumLabel) {
    ctx.save();
    ctx.fillStyle = "rgba(71, 85, 105, 0.85)";
    ctx.font = `600 ${Math.round(w * 0.018)}px "IBM Plex Sans Arabic", "JetBrains Mono", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(pageNumLabel, w / 2, h - w * 0.025);
    ctx.restore();
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png")
  );
  if (!blob) return null;
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Exports edited pages with optional secure flattening (rasterizes page + redactions),
 * custom metadata, page numbering, watermark, and split/merge output.
 */
export async function exportEditedPdfDocument(options: {
  sourceBuffers: ArrayBuffer[];
  pages: EditablePdfPage[];
  watermark?: string;
  includePageNumbers?: boolean;
  flattenSecure?: boolean;
  metadata?: Partial<PdfDocumentMetadata>;
}): Promise<Uint8Array> {
  const {
    sourceBuffers,
    pages,
    watermark,
    includePageNumbers,
    flattenSecure,
    metadata,
  } = options;
  if (pages.length === 0) {
    throw new Error("لا توجد صفحات لتصديرها.");
  }

  const outDoc = await PDFDocument.create();

  if (metadata?.title) outDoc.setTitle(metadata.title);
  if (metadata?.author) outDoc.setAuthor(metadata.author);
  if (metadata?.subject) outDoc.setSubject(metadata.subject);
  if (metadata?.keywords) {
    outDoc.setKeywords(
      metadata.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    );
  }
  outDoc.setCreator("Nadhir Advanced PDF Engine");

  const loadedDocs: PDFDocument[] = [];
  if (!flattenSecure) {
    for (const buf of sourceBuffers) {
      loadedDocs.push(await PDFDocument.load(buf.slice(0), { ignoreEncryption: true }));
    }
  }

  for (let idx = 0; idx < pages.length; idx++) {
    const pg = pages[idx];
    const pageNumLabel = includePageNumbers
      ? `صفحة ${idx + 1} من ${pages.length}`
      : undefined;

    // Secure Flattened Export (or blank canvas page) -> burns redactions & annotations permanently
    if (flattenSecure || pg.sourceDocIndex < 0 || !loadedDocs[pg.sourceDocIndex]) {
      const targetW = pg.rotation % 180 === 0 ? pg.width : pg.height;
      const targetH = pg.rotation % 180 === 0 ? pg.height : pg.width;
      const newPage = outDoc.addPage([targetW, targetH]);
      const flatBytes = await renderAnnotationsLayerPng({
        basePreviewDataUrl: pg.previewDataUrl,
        baseRotation: pg.rotation,
        widthPt: targetW,
        heightPt: targetH,
        strokes: pg.strokes,
        texts: pg.texts,
        rects: pg.rects ?? [],
        images: pg.images ?? [],
        watermark,
        pageNumLabel,
      });
      if (flatBytes) {
        const img = await outDoc.embedPng(flatBytes);
        newPage.drawImage(img, { x: 0, y: 0, width: targetW, height: targetH });
      }
      continue;
    }

    // Vector-preserving copy + transparent annotation overlay
    const [copiedPage] = await outDoc.copyPages(loadedDocs[pg.sourceDocIndex], [
      pg.sourcePageIndex,
    ]);
    if (pg.rotation !== 0) {
      const currentRot = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees((currentRot + pg.rotation) % 360));
    }
    outDoc.addPage(copiedPage);

    const { width, height } = copiedPage.getSize();
    const overlayBytes = await renderAnnotationsLayerPng({
      widthPt: width,
      heightPt: height,
      strokes: pg.strokes,
      texts: pg.texts,
      rects: pg.rects ?? [],
      images: pg.images ?? [],
      watermark,
      pageNumLabel,
    });
    if (overlayBytes) {
      const overlayImg = await outDoc.embedPng(overlayBytes);
      copiedPage.drawImage(overlayImg, {
        x: 0,
        y: 0,
        width,
        height,
      });
    }
  }

  return await outDoc.save();
}

/**
 * Renders full Arabic/RTL + English text, checklist items, and attached images cleanly onto
 * crisp multi-page A4/Letter canvases and packages them into a genuine PDF file.
 */
export async function renderArabicTextPagesToPdf(options: {
  title: string;
  subtitle?: string;
  body: string;
  images?: Array<{ name?: string; dataUrl: string }>;
  pageSize?: PdfPageSizeKey;
  theme?: PdfDocTheme;
  author?: string;
}): Promise<Uint8Array> {
  const pageSize = options.pageSize ?? "a4";
  const theme = options.theme ?? "light";
  const dims = PAGE_DIMS[pageSize];
  const scale = 2;
  const cw = Math.round(dims.w * scale);
  const ch = Math.round(dims.h * scale);

  const palette =
    theme === "dark"
      ? { bg: "#0F172A", text: "#F1F5F9", muted: "#94A3B8", border: "#334155", accent: "#38BDF8" }
      : theme === "warm"
      ? { bg: "#FAF6EE", text: "#1E293B", muted: "#64748B", border: "#E2D9C8", accent: "#B45309" }
      : { bg: "#FFFFFF", text: "#0F172A", muted: "#64748B", border: "#E2E8F0", accent: "#0284C7" };

  const marginX = 96;
  const marginTop = 96;
  const marginBottom = 96;
  const maxLineWidth = cw - marginX * 2;
  const bodyFontSize = 27;
  const lineHeight = 44;

  const pageCanvases: HTMLCanvasElement[] = [];

  const createNewPageCanvas = (pageNum: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("تعذر إنشاء صفحة PDF.");
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, cw, ch);

    ctx.fillStyle = palette.muted;
    ctx.font = `500 20px "IBM Plex Sans Arabic", "JetBrains Mono", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(`صفحة ${pageNum}`, cw / 2, ch - 42);

    pageCanvases.push(canvas);
    return ctx;
  };

  let pageNumber = 1;
  let ctx = createNewPageCanvas(pageNumber);
  let cursorY = marginTop;

  const isArabicDoc = /[\u0600-\u06FF]/.test(`${options.title} ${options.body}`);
  const textAlign: CanvasTextAlign = isArabicDoc ? "right" : "left";
  const anchorX = isArabicDoc ? cw - marginX : marginX;

  const wrapParagraph = (
    context: CanvasRenderingContext2D,
    paragraph: string,
    maxW: number
  ): string[] => {
    if (!paragraph.trim()) return [""];
    const words = paragraph.split(/\s+/);
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (context.measureText(candidate).width <= maxW) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  };

  if (options.title.trim()) {
    ctx.save();
    ctx.fillStyle = palette.text;
    ctx.font = `700 42px "IBM Plex Sans Arabic", "Cairo", sans-serif`;
    ctx.direction = isArabicDoc ? "rtl" : "ltr";
    ctx.textAlign = textAlign;
    ctx.textBaseline = "top";
    const titleLines = wrapParagraph(ctx, options.title.trim(), maxLineWidth);
    for (const tl of titleLines) {
      ctx.fillText(tl, anchorX, cursorY);
      cursorY += 56;
    }
    ctx.restore();
  }

  if (options.subtitle?.trim()) {
    ctx.save();
    ctx.fillStyle = palette.accent;
    ctx.font = `500 22px "IBM Plex Sans Arabic", sans-serif`;
    ctx.direction = isArabicDoc ? "rtl" : "ltr";
    ctx.textAlign = textAlign;
    ctx.textBaseline = "top";
    ctx.fillText(options.subtitle.trim(), anchorX, cursorY + 4);
    cursorY += 40;
    ctx.restore();
  }

  ctx.fillStyle = palette.border;
  ctx.fillRect(marginX, cursorY + 6, maxLineWidth, 2);
  cursorY += 34;

  ctx.font = `400 ${bodyFontSize}px "IBM Plex Sans Arabic", "Cairo", sans-serif`;
  const rawParagraphs = options.body.split("\n");
  for (const para of rawParagraphs) {
    const wrapped = wrapParagraph(ctx, para, maxLineWidth);
    for (const line of wrapped) {
      if (cursorY + lineHeight > ch - marginBottom) {
        pageNumber += 1;
        ctx = createNewPageCanvas(pageNumber);
        cursorY = marginTop;
      }
      ctx.save();
      ctx.fillStyle = palette.text;
      ctx.font = `400 ${bodyFontSize}px "IBM Plex Sans Arabic", "Cairo", sans-serif`;
      ctx.direction = /[\u0600-\u06FF]/.test(line)
        ? "rtl"
        : isArabicDoc
        ? "rtl"
        : "ltr";
      ctx.textAlign = textAlign;
      ctx.textBaseline = "top";
      ctx.fillText(line, anchorX, cursorY);
      ctx.restore();
      cursorY += lineHeight;
    }
  }

  if (options.images && options.images.length > 0) {
    for (const imgObj of options.images) {
      const imgEl = await loadHtmlImage(imgObj.dataUrl);
      const ratio = Math.min(
        maxLineWidth / imgEl.width,
        (ch - marginTop - marginBottom - 60) / imgEl.height,
        1
      );
      const drawW = Math.round(imgEl.width * ratio);
      const drawH = Math.round(imgEl.height * ratio);

      if (cursorY + drawH + 30 > ch - marginBottom) {
        pageNumber += 1;
        ctx = createNewPageCanvas(pageNumber);
        cursorY = marginTop;
      }

      const drawX = isArabicDoc ? cw - marginX - drawW : marginX;
      ctx.drawImage(imgEl, drawX, cursorY + 12, drawW, drawH);
      cursorY += drawH + 36;
    }
  }

  const pdfDoc = await PDFDocument.create();
  if (options.title) pdfDoc.setTitle(options.title);
  if (options.author) pdfDoc.setAuthor(options.author);
  pdfDoc.setCreator("Nadhir Advanced PDF Engine");

  for (const canvas of pageCanvases) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png")
    );
    if (!blob) continue;
    const pngBytes = new Uint8Array(await blob.arrayBuffer());
    const embedded = await pdfDoc.embedPng(pngBytes);
    const pdfPage = pdfDoc.addPage([dims.w, dims.h]);
    pdfPage.drawImage(embedded, { x: 0, y: 0, width: dims.w, height: dims.h });
  }

  return await pdfDoc.save();
}

export async function convertImagesToPdf(
  images: Array<{ name: string; dataUrl: string }>,
  pageSize: PdfPageSizeKey = "a4"
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error("يرجى اختيار صورة واحدة على الأقل.");
  }

  const dims = PAGE_DIMS[pageSize];
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator("Nadhir Advanced PDF Engine");

  for (const item of images) {
    const imgEl = await loadHtmlImage(item.dataUrl);
    const canvas = document.createElement("canvas");
    canvas.width = imgEl.naturalWidth || imgEl.width;
    canvas.height = imgEl.naturalHeight || imgEl.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.drawImage(imgEl, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png")
    );
    if (!blob) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const embedded = await pdfDoc.embedPng(bytes);

    const margin = 28;
    const maxW = dims.w - margin * 2;
    const maxH = dims.h - margin * 2;
    const ratio = Math.min(maxW / embedded.width, maxH / embedded.height, 1);
    const drawW = embedded.width * ratio;
    const drawH = embedded.height * ratio;

    const page = pdfDoc.addPage([dims.w, dims.h]);
    page.drawImage(embedded, {
      x: (dims.w - drawW) / 2,
      y: (dims.h - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return await pdfDoc.save();
}

export async function convertImageDataUrlFormat(
  pngDataUrl: string,
  targetFormat: "png" | "jpg"
): Promise<Blob> {
  const img = await loadHtmlImage(pngDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("تعذر تهيئة محول الصورة.");
  if (targetFormat === "jpg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  const mime = targetFormat === "jpg" ? "image/jpeg" : "image/png";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), mime, 0.94)
  );
  if (!blob) throw new Error("تعذر تصدير الصورة.");
  return blob;
}
