// Client-side smart high-res WebP compression for fast CDN loading (~250-450KB instead of 5-10MB)
// Keeps print-grade 2200px max edge and preserves GIF animations untouched.

const MAX_EDGE = 2200;
const WEBP_QUALITY = 0.86;
const JPEG_QUALITY = 0.88;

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

export async function compressImageToBlob(fileOrBlob) {
  if (!fileOrBlob) throw new Error('未选择图片');
  const origType = (fileOrBlob.type || '').toLowerCase();

  // Keep GIFs untouched so animations survive
  if (origType === 'image/gif') {
    return { blob: fileOrBlob, mime: 'image/gif' };
  }

  // If already a tiny WebP/JPEG (< 260KB), keep directly without re-encoding
  if ((origType === 'image/webp' || origType === 'image/jpeg') && fileOrBlob.size < 260 * 1024) {
    return { blob: fileOrBlob, mime: origType };
  }

  try {
    const img = await loadImageFromBlob(fileOrBlob);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return { blob: fileOrBlob, mime: origType || 'image/jpeg' };

    const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
    const tw = Math.max(1, Math.round(w * scale));
    const th = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, tw, th);

    // Prefer WebP (smaller & crisper); fallback to JPEG if browser lacks WebP encoder
    let outBlob = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY);
    let outMime = 'image/webp';
    if (!outBlob || outBlob.type !== 'image/webp') {
      outBlob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY);
      outMime = 'image/jpeg';
    }

    // Only keep compressed result if it is valid and smaller (or was resized down)
    if (outBlob && (scale < 1 || outBlob.size < fileOrBlob.size)) {
      return { blob: outBlob, mime: outMime };
    }
    return { blob: fileOrBlob, mime: origType || 'image/jpeg' };
  } catch {
    return { blob: fileOrBlob, mime: origType || 'image/jpeg' };
  }
}

export async function dataUrlToCompressedBlob(dataUrl) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return compressImageToBlob(blob);
}
