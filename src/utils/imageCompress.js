// Fast mobile-optimized client-side image compression + zero-network local focal detection.
// Cuts 30-photo mobile uploads from ~35MB / minutes down to ~4-5MB / seconds while keeping crisp print quality.
import { detectFocalFromSource } from './focalDetector';

const isLikelyMobile = () =>
  typeof window !== 'undefined' &&
  (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || window.innerWidth <= 768);

const WEBP_QUALITY = 0.82;
const JPEG_QUALITY = 0.83;

// Cache WebP encoder support ONCE (prevents iOS Safari from encoding a slow uncompressed PNG on every photo!)
let cachedWebpSupported = null;
function supportsWebpEncoding() {
  if (cachedWebpSupported !== null) return cachedWebpSupported;
  try {
    const c = document.createElement('canvas');
    c.width = 2;
    c.height = 2;
    const url = c.toDataURL('image/webp');
    cachedWebpSupported = typeof url === 'string' && url.startsWith('data:image/webp');
    c.width = 0;
    c.height = 0;
  } catch {
    cachedWebpSupported = false;
  }
  return cachedWebpSupported;
}

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('无法解析图片'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

export async function compressImageToBlob(fileOrBlob, options = {}) {
  if (!fileOrBlob) throw new Error('未选择图片');
  const origType = (fileOrBlob.type || '').toLowerCase();

  // Keep GIFs untouched so animations survive
  if (origType === 'image/gif') {
    return { blob: fileOrBlob, mime: 'image/gif', focalMeta: null };
  }

  // Mobile batch uploads use 1560px max edge (~110-180KB/photo); desktop uses 1860px (~160-260KB/photo)
  const maxEdge = options.maxEdge || (isLikelyMobile() ? 1560 : 1860);

  // If already a compact WebP/JPEG (< 220KB), still read quick focalMeta once if requested, else pass through
  if ((origType === 'image/webp' || origType === 'image/jpeg') && fileOrBlob.size < 220 * 1024) {
    let focalMeta = null;
    try {
      const img = await loadImageFromBlob(fileOrBlob);
      focalMeta = detectFocalFromSource(img, img.naturalWidth, img.naturalHeight);
    } catch {
      // ignore
    }
    return { blob: fileOrBlob, mime: origType, focalMeta };
  }

  let bitmap = null;
  let canvas = null;
  try {
    let source = null;
    let w = 0;
    let h = 0;

    // Prefer hardware-accelerated createImageBitmap when available (much lighter on mobile RAM)
    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(fileOrBlob);
        source = bitmap;
        w = bitmap.width;
        h = bitmap.height;
      } catch {
        bitmap = null;
      }
    }

    if (!source) {
      const img = await loadImageFromBlob(fileOrBlob);
      source = img;
      w = img.naturalWidth || img.width;
      h = img.naturalHeight || img.height;
    }

    if (!w || !h) return { blob: fileOrBlob, mime: origType || 'image/jpeg', focalMeta: null };

    const scale = Math.min(1, maxEdge / Math.max(w, h));
    const tw = Math.max(1, Math.round(w * scale));
    const th = Math.max(1, Math.round(h * scale));

    canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
    ctx.drawImage(source, 0, 0, tw, th);

    // Compute face-safe focal metadata from the already-drawn canvas (0ms network, ~2ms CPU)
    const focalMeta = detectFocalFromSource(canvas, tw, th);

    const canWebp = supportsWebpEncoding();
    let outBlob = null;
    let outMime = canWebp ? 'image/webp' : 'image/jpeg';

    if (canWebp) {
      outBlob = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY);
      if (!outBlob || outBlob.type !== 'image/webp') {
        cachedWebpSupported = false;
        outBlob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY);
        outMime = 'image/jpeg';
      }
    } else {
      outBlob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY);
      outMime = 'image/jpeg';
    }

    if (outBlob && (scale < 1 || outBlob.size < fileOrBlob.size)) {
      return { blob: outBlob, mime: outMime, focalMeta };
    }
    return { blob: fileOrBlob, mime: origType || 'image/jpeg', focalMeta };
  } catch {
    return { blob: fileOrBlob, mime: origType || 'image/jpeg', focalMeta: null };
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      try {
        bitmap.close();
      } catch {
        // ignore
      }
    }
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

export async function dataUrlToCompressedBlob(dataUrl) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return compressImageToBlob(blob);
}
