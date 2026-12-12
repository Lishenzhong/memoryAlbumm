import { TEMPLATES, getTemplatesForCount } from '../data/presets.js';

export function hexToHsl(hex) {
  if (!hex || !hex.startsWith('#') || hex.length < 7) return [0, 0, 100];
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s * 100, l * 100];
}

export function applyColorDepth(hex, depth = 0, alpha = 1) {
  if (!hex || hex === 'none') {
    return alpha < 1 ? `rgba(255, 255, 255, ${alpha})` : '#FFFFFF';
  }
  if (hex.toUpperCase() === '#FFFFFF' && depth === 0) {
    return alpha < 1 ? `rgba(255, 255, 255, ${alpha})` : '#FFFFFF';
  }
  const [h, s, l] = hexToHsl(hex);
  const newL = Math.max(8, Math.min(98, l - depth * 0.55));
  const newS =
    hex.toUpperCase() === '#FFFFFF' || hex.toUpperCase() === '#1B1C20' || hex.toUpperCase() === '#1A1B1E'
      ? s
      : Math.max(4, Math.min(92, s + depth * 0.55));
  if (alpha < 1) {
    return `hsla(${h.toFixed(1)}, ${newS.toFixed(1)}%, ${newL.toFixed(1)}%, ${alpha})`;
  }
  return `hsl(${h.toFixed(1)}, ${newS.toFixed(1)}%, ${newL.toFixed(1)}%)`;
}

export function isColorDark(hex, depth = 0) {
  if (!hex || hex === 'none' || hex.toUpperCase() === '#FFFFFF') return false;
  return hexToHsl(hex)[2] - depth * 0.55 < 48;
}

const SAMPLE_CACHE = {};
export const SAMPLE_KEYS = ['sea', 'flower', 'sunset', 'cafe', 'picnic', 'forest', 'night'];

// Refined moody film photography sample generator (higher editorial contrast & subtle grain)
export function makeSamplePhoto(key = 'sea') {
  if (SAMPLE_CACHE[key]) return SAMPLE_CACHE[key];
  if (typeof document === 'undefined') return '';
  const w = 640;
  const h = 480;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  let seed = 47;
  for (let i = 0; i < key.length; i++) seed = (seed * 89 + key.charCodeAt(i)) % 99991;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const themes = {
    sea: ['#3d5c73', '#9fb7c7', '#2b475a', '#162530'],
    flower: ['#8f7e77', '#dfd6cf', '#546153', '#262f28'],
    sunset: ['#2b2633', '#9c5a4d', '#dfaa74', '#1b1821'],
    cafe: ['#332721', '#9a7a5c', '#ded0be', '#181310'],
    picnic: ['#5c7685', '#c8d6dc', '#6c7c5e', '#2d3728'],
    forest: ['#5d6f67', '#b9c6bf', '#2a4036', '#121f19'],
    night: ['#11141d', '#242b3b', '#cfa86e', '#08090d']
  };
  const pal = themes[key] || themes.sea;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, pal[0]);
  g.addColorStop(0.54, pal[1]);
  g.addColorStop(0.58, pal[2]);
  g.addColorStop(1, pal[3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural light shaft
  const glow = ctx.createRadialGradient(
    w * (0.28 + rand() * 0.42),
    h * (0.25 + rand() * 0.25),
    12,
    w * 0.5,
    h * 0.44,
    220
  );
  glow.addColorStop(0, 'rgba(255,252,244,0.52)');
  glow.addColorStop(1, 'rgba(255,252,244,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Soft depth silhouette bars
  ctx.fillStyle = 'rgba(12,14,18,0.12)';
  ctx.fillRect(0, h * 0.58, w, h * 0.04);

  for (let i = 0; i < 12; i++) {
    const x = rand() * w;
    const y = h * 0.3 + rand() * h * 0.6;
    const r = 18 + rand() * 58;
    const b = ctx.createRadialGradient(x, y, 2, x, y, r);
    b.addColorStop(0, 'rgba(255,255,255,0.14)');
    b.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = b;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine 35mm analog grain
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  for (let i = 0; i < 720; i++) {
    ctx.fillRect(rand() * w, rand() * h, 1.2, 1.2);
  }

  SAMPLE_CACHE[key] = c.toDataURL('image/jpeg', 0.9);
  return SAMPLE_CACHE[key];
}

const LOCAL_PHOTO_BLOB_CACHE = new Map();
const MAX_LOCAL_BLOB_CACHE = 120;

export function registerLocalPhotoBlob(serverUrl, blob) {
  if (!serverUrl || !blob || typeof URL === 'undefined') return '';
  const existing = LOCAL_PHOTO_BLOB_CACHE.get(serverUrl);
  if (existing) return existing;
  const blobUrl = URL.createObjectURL(blob);
  LOCAL_PHOTO_BLOB_CACHE.set(serverUrl, blobUrl);
  if (LOCAL_PHOTO_BLOB_CACHE.size > MAX_LOCAL_BLOB_CACHE) {
    const oldestKey = LOCAL_PHOTO_BLOB_CACHE.keys().next().value;
    const oldestVal = LOCAL_PHOTO_BLOB_CACHE.get(oldestKey);
    LOCAL_PHOTO_BLOB_CACHE.delete(oldestKey);
    try {
      URL.revokeObjectURL(oldestVal);
    } catch {
      // ignore
    }
  }
  return blobUrl;
}

export function unregisterLocalPhotoBlob(serverUrl) {
  if (!serverUrl) return;
  const blobUrl = LOCAL_PHOTO_BLOB_CACHE.get(serverUrl);
  if (!blobUrl) return;
  LOCAL_PHOTO_BLOB_CACHE.delete(serverUrl);
  try {
    URL.revokeObjectURL(blobUrl);
  } catch {
    // ignore
  }
}

export function resolvePhotoSrc(src) {
  if (!src) return makeSamplePhoto('sea');
  if (src.startsWith('sample:')) {
    return makeSamplePhoto(src.slice(7));
  }
  const cachedBlob = LOCAL_PHOTO_BLOB_CACHE.get(src);
  if (cachedBlob) return cachedBlob;
  return src;
}

export function createPhotoItem(img, caption = '', overrides = {}) {
  return {
    img,
    origImg: img,
    caption,
    border: 'default',
    cardScale: 100,
    tilt: null,
    focalX: 50,
    focalY: 50,
    ctheme: 'plaque',
    cfont: 'serif',
    csize: 11,
    ccolor: 'auto',
    cx: 0,
    cy: 0,
    ...overrides
  };
}

// Canvas analyzer: extracts dominant hue, luminance, and aspect ratio -> matches editorial paper palette
export function analyzePhotosAndSuggestColor(photoSrcs) {
  return new Promise((resolve) => {
    if (!photoSrcs || !photoSrcs.length) {
      return resolve({ hex: '#F7F5F0', toneLabel: '美术馆暖白 · 智能推荐', orientation: 'landscape' });
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 24;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 24, 24);
        const d = ctx.getImageData(0, 0, 24, 24).data;
        let r = 0;
        let g = 0;
        let b = 0;
        const n = d.length / 4;
        for (let i = 0; i < d.length; i += 4) {
          r += d[i];
          g += d[i + 1];
          b += d[i + 2];
        }
        const avgHex =
          '#' +
          [r / n, g / n, b / n]
            .map((v) => Math.round(v).toString(16).padStart(2, '0'))
            .join('');
        const [h, , l] = hexToHsl(avgHex);
        const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.25;
        const orientation = ratio < 0.88 ? 'portrait' : ratio > 1.18 ? 'landscape' : 'square';

        if (l < 24) {
          return resolve({ hex: '#1A1B1E', toneLabel: '暗调夜景 · 智能匹配深炭黑卡', orientation });
        }
        if (h >= 175 && h <= 245) {
          return resolve({ hex: '#C5CFD4', toneLabel: '冷调建筑/海景 · 智能匹配冷雾灰蓝', orientation });
        }
        if (h >= 75 && h < 175) {
          return resolve({ hex: '#E6E0D4', toneLabel: '自然胶片绿 · 智能匹配原色亚麻纸', orientation });
        }
        if (h >= 20 && h < 75) {
          return resolve({ hex: '#EFECE4', toneLabel: '暖调光影 · 智能匹配生宣米白', orientation });
        }
        return resolve({ hex: '#F0F0EC', toneLabel: '克制中性调 · 智能匹配建筑石膏白', orientation });
      } catch {
        return resolve({ hex: '#F7F5F0', toneLabel: '美术馆暖白 · 智能推荐', orientation: 'landscape' });
      }
    };
    img.onerror = () => resolve({ hex: '#F7F5F0', toneLabel: '美术馆暖白', orientation: 'landscape' });
    img.src = resolvePhotoSrc(photoSrcs[0]);
  });
}

export function recommendTemplateForPhotos(count, orientation = 'landscape') {
  const avail = getTemplatesForCount(count);
  let preferred = avail[0]?.id || 'kinfolk-pause';
  if (count === 1) {
    preferred = orientation === 'portrait' ? 'darkroom-poster' : 'tokyo-issue';
  } else if (count === 2) {
    preferred = 'cereal-diptych';
  } else if (count === 3) {
    preferred = 'popeye-catalog';
  } else if (count <= 5) {
    preferred = 'editorial-grid-pro';
  } else {
    preferred = 'contact-sheet';
  }
  return TEMPLATES.find((t) => t.id === preferred) || avail[0];
}
