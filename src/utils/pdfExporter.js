import { applyColorDepth, isColorDark } from './colorAnalyzer.js';

export const MM_TO_PT = 72 / 25.4;

// Exact 3 : 4.1 book proportion (matches on-screen aspect-[3/4.1] = 360x492)
export const SINGLE_PAGE_MM = { widthMm: 210, heightMm: 287 }; // 595.28 x 813.54 pt
export const SPREAD_PAGE_MM = { widthMm: 420, heightMm: 287 }; // 1190.55 x 813.54 pt

const textEncoder = new TextEncoder();

function encodeAscii(str) {
  return textEncoder.encode(str);
}

function escapePdfString(str) {
  return String(str || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .trim() || 'memoryAlbumm';
}

export function mmToPt(mm) {
  return Number((mm * MM_TO_PT).toFixed(2));
}

function concatUint8Arrays(chunks) {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

/**
 * Pure, zero-dependency standard PDF 1.4 binary builder from JPEG pages.
 * Each page entry: { jpegBytes: Uint8Array, pixelWidth, pixelHeight, widthMm, heightMm }
 */
export function buildPdfFromJpegPages(pages, meta = {}) {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('PDF 导出需要至少 1 页内容');
  }

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    if (!(p?.jpegBytes instanceof Uint8Array) || p.jpegBytes.byteLength < 4) {
      throw new Error(`第 ${i + 1} 页图像数据无效`);
    }
    // Verify JPEG Start-Of-Image (SOI) marker 0xFF 0xD8
    if (p.jpegBytes[0] !== 0xff || p.jpegBytes[1] !== 0xd8) {
      throw new Error(`第 ${i + 1} 页不是有效的 JPEG 图像流`);
    }
    if (!Number.isFinite(p.pixelWidth) || p.pixelWidth <= 0 || !Number.isFinite(p.pixelHeight) || p.pixelHeight <= 0) {
      throw new Error(`第 ${i + 1} 页像素尺寸无效`);
    }
    if (!Number.isFinite(p.widthMm) || p.widthMm <= 0 || !Number.isFinite(p.heightMm) || p.heightMm <= 0) {
      throw new Error(`第 ${i + 1} 页物理毫米尺寸无效`);
    }
  }

  const pageCount = pages.length;
  const totalObjects = 3 + pageCount * 3; // 1:Catalog, 2:Pages, 3:Info, then 3 objs per page
  const pageObjIds = [];
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(4 + i * 3 + 2);
  }

  const chunks = [];
  const offsets = new Array(totalObjects + 1).fill(0);
  let byteOffset = 0;

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.byteLength;
  };
  const pushStr = (str) => pushBytes(encodeAscii(str));

  // Header + binary comment (marks binary PDF 1.4 stream cleanly for print RIPs)
  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  // Object 1: Catalog
  offsets[1] = byteOffset;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R /PageLayout /SinglePage >>\nendobj\n');

  // Object 2: Pages
  offsets[2] = byteOffset;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`);

  // Object 3: Document Info
  const titleSafe = escapePdfString(meta.title || 'memoryAlbumm');
  offsets[3] = byteOffset;
  pushStr(
    `3 0 obj\n<< /Title (${titleSafe}) /Creator (memoryAlbumm) /Producer (memoryAlbumm Print PDF Engine 1.4) >>\nendobj\n`
  );

  // Per-page objects: Image XObject, Content Stream, Page Dictionary
  for (let i = 0; i < pageCount; i++) {
    const p = pages[i];
    const imgObjId = 4 + i * 3;
    const contentObjId = imgObjId + 1;
    const pageObjId = imgObjId + 2;

    const wPt = mmToPt(p.widthMm).toFixed(2);
    const hPt = mmToPt(p.heightMm).toFixed(2);

    // Image XObject (DCTDecode raw JPEG)
    offsets[imgObjId] = byteOffset;
    pushStr(
      `${imgObjId} 0 obj\n` +
        `<< /Type /XObject /Subtype /Image /Width ${Math.round(p.pixelWidth)} /Height ${Math.round(p.pixelHeight)} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.byteLength} >>\n` +
        `stream\n`
    );
    pushBytes(p.jpegBytes);
    pushStr('\nendstream\nendobj\n');

    // Content stream placing image flush edge-to-edge at exact millimeter dimensions
    const contentStr = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im0 Do\nQ\n`;
    const contentBytes = encodeAscii(contentStr);
    offsets[contentObjId] = byteOffset;
    pushStr(`${contentObjId} 0 obj\n<< /Length ${contentBytes.byteLength} >>\nstream\n`);
    pushBytes(contentBytes);
    pushStr('endstream\nendobj\n');

    // Page object with exact MediaBox / CropBox / TrimBox
    offsets[pageObjId] = byteOffset;
    pushStr(
      `${pageObjId} 0 obj\n` +
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /CropBox [0 0 ${wPt} ${hPt}] /TrimBox [0 0 ${wPt} ${hPt}] ` +
        `/Resources << /XObject << /Im0 ${imgObjId} 0 R >> /ProcSet [/PDF /ImageC] >> ` +
        `/Contents ${contentObjId} 0 R >>\nendobj\n`
    );
  }

  // Cross-reference table (exact 20-byte entries)
  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjects; id++) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return concatUint8Arrays(chunks);
}

function releaseCanvas(canvas) {
  if (!canvas) return;
  try {
    canvas.width = 0;
    canvas.height = 0;
  } catch {
    // ignore
  }
}

/**
 * Flatten a rendered HTMLCanvasElement onto an opaque background and encode to high-quality JPEG bytes.
 * Prevents rounded corners or alpha pixels from ever turning black in JPEG streams!
 */
export async function canvasToOpaqueJpegBytes(sourceCanvas, { bgColor = '#FFFFFF', quality = 0.94 } = {}) {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const flat = document.createElement('canvas');
  flat.width = width;
  flat.height = height;
  const ctx = flat.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(sourceCanvas, 0, 0, width, height);

  const blob = await new Promise((resolve, reject) => {
    flat.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('无法编码书页为高清 JPEG'))),
      'image/jpeg',
      quality
    );
  });
  releaseCanvas(flat);
  const buf = await blob.arrayBuffer();
  return {
    jpegBytes: new Uint8Array(buf),
    pixelWidth: width,
    pixelHeight: height
  };
}

function composeSideBySideCanvas(leftCanvas, rightCanvas, bgColor = '#FFFFFF') {
  const w = Math.max(leftCanvas.width, rightCanvas.width);
  const h = Math.max(leftCanvas.height, rightCanvas.height);
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(leftCanvas, 0, 0, w, h);
  ctx.drawImage(rightCanvas, w, 0, w, h);
  return canvas;
}

function composeWrapAroundCoverCanvas(frontCoverCanvas, book) {
  const w = frontCoverCanvas.width;
  const h = frontCoverCanvas.height;
  const coverBg = applyColorDepth(book?.coverBg || '#E6E0D4', book?.coverDepth || 0);
  const dark = isColorDark(book?.coverBg || '#E6E0D4', book?.coverDepth || 0);
  const ink = dark ? 'rgba(248, 250, 252, 0.55)' : 'rgba(28, 31, 36, 0.5)';

  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Left half: matching minimalist hardcover back panel with subtle colophon
  ctx.fillStyle = coverBg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = Math.max(1, Math.round(w * 0.0018));
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.89);
  ctx.lineTo(w * 0.58, h * 0.89);
  ctx.stroke();

  ctx.globalAlpha = 0.7;
  ctx.fillStyle = ink;
  ctx.font = `600 ${Math.round(w * 0.024)}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('memoryAlbumm · PRINT EDITION', w * 0.5, h * 0.925);
  ctx.restore();

  // Right half: full front cover flush edge-to-edge
  ctx.drawImage(frontCoverCanvas, w, 0, w, h);

  return canvas;
}

/**
 * Exports Cover + all Spreads into a crisp, zero-glitch, physically-proportional print-ready PDF Blob.
 *
 * Modes:
 * - 'single' (default recommended): 210 × 287 mm (exact 3:4.1) — Cover, P.01, P.02, ... for duplex glue/stitch binding
 * - 'spread': 420 × 287 mm (exact 6:4.1) — Wrap-around Cover, Spread 1-2, Spread 3-4, ... for layflat butterfly binding
 */
export async function exportBookToPdf({
  book,
  coverCanvas,
  spreadCanvases,
  captureCover,
  captureSpreadPage,
  spreadCount,
  mode = 'single',
  quality = 0.94,
  signal,
  onProgress
}) {
  const streaming = typeof captureCover === 'function' && typeof captureSpreadPage === 'function';
  if (!streaming && !coverCanvas) throw new Error('缺少精装封面渲染图');
  const spreads = Array.isArray(spreadCanvases) ? spreadCanvases : [];
  const totalSpreads = streaming ? Math.max(0, Number(spreadCount || 0)) : spreads.length;
  const coverBg = applyColorDepth(book?.coverBg || '#E6E0D4', book?.coverDepth || 0);

  const checkAbort = () => {
    if (signal?.aborted) {
      throw new DOMException('已取消导出 PDF', 'AbortError');
    }
  };

  const pdfPages = [];

  if (mode === 'spread') {
    const totalSteps = 1 + totalSpreads;
    onProgress?.({ pct: streaming ? 8 : 62, label: `正在渲染并编码平摊精装封面 (1/${totalSteps})...` });
    checkAbort();

    const activeCover = streaming ? await captureCover() : coverCanvas;
    checkAbort();
    const wrapCover = composeWrapAroundCoverCanvas(activeCover, book);
    if (streaming) releaseCanvas(activeCover);
    const coverImg = await canvasToOpaqueJpegBytes(wrapCover, { bgColor: coverBg, quality });
    releaseCanvas(wrapCover);
    pdfPages.push({
      ...coverImg,
      widthMm: SPREAD_PAGE_MM.widthMm,
      heightMm: SPREAD_PAGE_MM.heightMm
    });

    for (let i = 0; i < totalSpreads; i++) {
      checkAbort();
      const basePct = streaming ? 8 : 62;
      const spanPct = streaming ? 86 : 32;
      onProgress?.({
        pct: basePct + Math.round(((i + 1) / totalSteps) * spanPct),
        label: `正在渲染并封装跨页 ${i * 2 + 1}-${i * 2 + 2} (${i + 2}/${totalSteps})...`
      });
      const leftCanvas = streaming ? await captureSpreadPage(i, 'left') : spreads[i].left;
      checkAbort();
      const rightCanvas = streaming ? await captureSpreadPage(i, 'right') : spreads[i].right;
      checkAbort();
      const composed = composeSideBySideCanvas(leftCanvas, rightCanvas, '#FFFFFF');
      if (streaming) {
        releaseCanvas(leftCanvas);
        releaseCanvas(rightCanvas);
      }
      const spImg = await canvasToOpaqueJpegBytes(composed, { bgColor: '#FFFFFF', quality });
      releaseCanvas(composed);
      pdfPages.push({
        ...spImg,
        widthMm: SPREAD_PAGE_MM.widthMm,
        heightMm: SPREAD_PAGE_MM.heightMm
      });
    }
  } else {
    const totalSteps = 1 + totalSpreads * 2;
    const basePct = streaming ? 8 : 62;
    const spanPct = streaming ? 86 : 32;
    onProgress?.({ pct: basePct, label: `正在渲染并编码精装封面 (1/${totalSteps})...` });
    checkAbort();

    const activeCover = streaming ? await captureCover() : coverCanvas;
    checkAbort();
    const coverImg = await canvasToOpaqueJpegBytes(activeCover, { bgColor: coverBg, quality });
    if (streaming) releaseCanvas(activeCover);
    pdfPages.push({
      ...coverImg,
      widthMm: SINGLE_PAGE_MM.widthMm,
      heightMm: SINGLE_PAGE_MM.heightMm
    });

    let done = 1;
    for (let i = 0; i < totalSpreads; i++) {
      checkAbort();
      done += 1;
      onProgress?.({
        pct: basePct + Math.round((done / totalSteps) * spanPct),
        label: `正在渲染并封装第 ${i * 2 + 1} 页 (${done}/${totalSteps})...`
      });
      const leftCanvas = streaming ? await captureSpreadPage(i, 'left') : spreads[i].left;
      checkAbort();
      const leftImg = await canvasToOpaqueJpegBytes(leftCanvas, { bgColor: '#FFFFFF', quality });
      if (streaming) releaseCanvas(leftCanvas);
      pdfPages.push({
        ...leftImg,
        widthMm: SINGLE_PAGE_MM.widthMm,
        heightMm: SINGLE_PAGE_MM.heightMm
      });

      checkAbort();
      done += 1;
      onProgress?.({
        pct: basePct + Math.round((done / totalSteps) * spanPct),
        label: `正在渲染并封装第 ${i * 2 + 2} 页 (${done}/${totalSteps})...`
      });
      const rightCanvas = streaming ? await captureSpreadPage(i, 'right') : spreads[i].right;
      checkAbort();
      const rightImg = await canvasToOpaqueJpegBytes(rightCanvas, { bgColor: '#FFFFFF', quality });
      if (streaming) releaseCanvas(rightCanvas);
      pdfPages.push({
        ...rightImg,
        widthMm: SINGLE_PAGE_MM.widthMm,
        heightMm: SINGLE_PAGE_MM.heightMm
      });
    }
  }

  checkAbort();
  onProgress?.({ pct: 96, label: '正在生成标准 PDF 1.4 印刷文件...' });

  const pdfBytes = buildPdfFromJpegPages(pdfPages, {
    title: book?.title || 'memoryAlbumm'
  });
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const dims = mode === 'spread' ? SPREAD_PAGE_MM : SINGLE_PAGE_MM;

  onProgress?.({ pct: 100, label: '印刷级 PDF 已生成' });

  return {
    blob,
    pageCount: pdfPages.length,
    widthMm: dims.widthMm,
    heightMm: dims.heightMm,
    byteLength: pdfBytes.byteLength
  };
}
