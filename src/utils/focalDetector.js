import { resolvePhotoSrc } from './colorAnalyzer';

const FOCAL_META_CACHE = new Map();

export function setCachedPhotoFocalMeta(url, meta) {
  if (url && meta) FOCAL_META_CACHE.set(url, { ...meta, url });
}

export function getCachedPhotoFocalMeta(url) {
  return url ? FOCAL_META_CACHE.get(url) || null : null;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Fallback default focal point based on photo orientation (photography upper-third rule).
 * Prevents portrait/group heads from being sliced off when cropped into square/landscape frames.
 */
function defaultFocalForAspect(aspect) {
  if (aspect < 0.88) {
    // Tall portrait photo: faces & heads almost always sit in upper 20-32%
    return { focalX: 50, focalY: 24 };
  }
  if (aspect <= 1.18) {
    // Square / near-square photo: bias gently upward
    return { focalX: 50, focalY: 34 };
  }
  // Wide landscape / group photo: slight upward bias preserves standing heads
  return { focalX: 50, focalY: 42 };
}

/**
 * Universal YCbCr skin-tone + upper-half subject salience heuristic.
 * Fast (~2ms on 96x96 canvas) and works across all browsers (including iOS Safari & Firefox).
 */
function detectSkinFaceCenter(img, aspect) {
  try {
    const maxDim = 96;
    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const cw = Math.max(16, Math.round(w * scale));
    const ch = Math.max(16, Math.round(h * scale));

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, cw, ch);
    const { data } = ctx.getImageData(0, 0, cw, ch);

    // Scan upper 74% of image where faces reside; weight upper 10%..55% highest
    const maxRow = Math.floor(ch * 0.74);
    let sumX = 0;
    let sumY = 0;
    let sumW = 0;
    let skinPixels = 0;
    let minY = ch;
    const totalScanned = cw * maxRow;

    for (let y = 0; y < maxRow; y++) {
      const ny = y / ch;
      // Bell-like vertical prior favoring face zone (10%..52% from top)
      const rowPrior = ny >= 0.06 && ny <= 0.54 ? 1.45 : ny < 0.06 ? 0.75 : 0.65;
      for (let x = 0; x < cw; x++) {
        const idx = (y * cw + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        // YCbCr skin-tone range (handles diverse skin tones under warm/cool lighting)
        const Y = 0.299 * r + 0.587 * g + 0.114 * b;
        const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        if (Y >= 52 && Y <= 242 && Cb >= 77 && Cb <= 127 && Cr >= 133 && Cr <= 175 && r > g && r > b) {
          skinPixels++;
          const nx = x / cw;
          // Mild horizontal center preference so edge background walls don't pull focal off-subject
          const colPrior = 1 - Math.abs(nx - 0.5) * 0.5;
          const weight = rowPrior * colPrior;
          sumX += nx * weight;
          sumY += ny * weight;
          sumW += weight;
          if (y < minY) minY = y;
        }
      }
    }

    const ratio = skinPixels / Math.max(1, totalScanned);
    // Avoid false positives from tiny noise (<1.2%) or full-frame warm sandy/wood walls (>52%)
    if (ratio < 0.012 || ratio > 0.52 || sumW <= 0) {
      return null;
    }

    const cx = (sumX / sumW) * 100;
    const cy = (sumY / sumW) * 100;
    const topPct = (minY / ch) * 100;

    // Anchor slightly above the skin centroid (blending toward top of head) so forehead/eyes stay safe
    const blendedY = cy * 0.72 + topPct * 0.28;
    const maxY = aspect < 0.88 ? 36 : 44;

    return {
      focalX: Math.round(clamp(cx, 26, 74)),
      focalY: Math.round(clamp(blendedY, 15, maxY)),
      hasFace: true
    };
  } catch {
    return null;
  }
}

/**
 * Fast synchronous focal & orientation analysis from an already-decoded Image / Canvas / ImageBitmap.
 * Runs in ~2ms with ZERO network traffic (ideal during client-side upload compression on mobile).
 */
export function detectFocalFromSource(source, width, height) {
  const w = width || source?.naturalWidth || source?.width || 640;
  const h = height || source?.naturalHeight || source?.height || 480;
  const aspect = Number((w / Math.max(1, h)).toFixed(3));
  const orientation = aspect < 0.88 ? 'portrait' : aspect > 1.18 ? 'landscape' : 'square';

  const skinHit = detectSkinFaceCenter(source, aspect);
  if (skinHit) {
    return {
      aspect,
      orientation,
      focalX: skinHit.focalX,
      focalY: skinHit.focalY,
      hasFace: true
    };
  }
  const def = defaultFocalForAspect(aspect);
  return {
    aspect,
    orientation,
    focalX: def.focalX,
    focalY: def.focalY,
    hasFace: false
  };
}

/**
 * Analyzes a single photo URL for orientation, aspect ratio, and face-safe focal coordinates.
 * Uses local upload-time cache first (0ms, zero network), then Tier 1 FaceDetector -> Tier 2 Skin -> Tier 3 Upper-Third.
 */
export async function analyzePhotoFocalMeta(url) {
  const fallback = { url, aspect: 0.75, orientation: 'portrait', focalX: 50, focalY: 28, hasFace: false };
  if (!url || typeof document === 'undefined') return fallback;

  const cached = FOCAL_META_CACHE.get(url);
  if (cached) return cached;

  try {
    const resolved = resolvePhotoSrc(url);
    if (!resolved) return fallback;
    const img = await loadImageElement(resolved);
    const w = img.naturalWidth || img.width || 640;
    const h = img.naturalHeight || img.height || 480;
    const aspect = Number((w / Math.max(1, h)).toFixed(3));
    const orientation = aspect < 0.88 ? 'portrait' : aspect > 1.18 ? 'landscape' : 'square';

    // Tier 1: Native FaceDetector API (Chromium/Edge/Android when supported)
    if (typeof window !== 'undefined' && typeof window.FaceDetector === 'function') {
      try {
        const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 6 });
        const faces = await detector.detect(img);
        if (Array.isArray(faces) && faces.length > 0) {
          let minX = Infinity;
          let minY = Infinity;
          let maxX = -Infinity;
          let maxY = -Infinity;
          for (const f of faces) {
            const box = f.boundingBox;
            if (!box) continue;
            minX = Math.min(minX, box.x);
            minY = Math.min(minY, box.y);
            maxX = Math.max(maxX, box.x + box.width);
            maxY = Math.max(maxY, box.y + box.height);
          }
          if (Number.isFinite(minX) && maxX > minX && maxY > minY) {
            const centerX = ((minX + maxX) / 2 / w) * 100;
            const targetY = ((minY + (maxY - minY) * 0.36) / h) * 100;
            const hit = {
              url,
              aspect,
              orientation,
              focalX: Math.round(clamp(centerX, 22, 78)),
              focalY: Math.round(clamp(targetY, 12, 46)),
              hasFace: true
            };
            FOCAL_META_CACHE.set(url, hit);
            return hit;
          }
        }
      } catch {
        // Fall through cleanly to Tier 2 heuristic
      }
    }

    // Tier 2 & 3: Universal skin-tone face-zone heuristic + upper-third fallback
    const local = { url, ...detectFocalFromSource(img, w, h) };
    FOCAL_META_CACHE.set(url, local);
    return local;
  } catch {
    return fallback;
  }
}

/**
 * Batch-analyzes photo URLs in parallel (capped concurrency) and returns a url -> meta map.
 */
export async function analyzePhotosFocalMetaBatch(urls = []) {
  const unique = Array.from(new Set((urls || []).filter(Boolean)));
  const result = {};
  if (!unique.length) return result;

  const CONCURRENCY = 6;
  let cursor = 0;

  async function worker() {
    while (cursor < unique.length) {
      const idx = cursor++;
      const u = unique[idx];
      result[u] = await analyzePhotoFocalMeta(u);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, unique.length) }, () => worker()));
  return result;
}
