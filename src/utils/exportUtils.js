import { domToPng, domToCanvas } from 'modern-screenshot';
import { toPng, toCanvas } from 'html-to-image';

export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
}

export async function waitImagesDecoded(rootEl) {
  if (!rootEl) return;
  const imgs = Array.from(rootEl.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 4000);
        });
      }
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          // ignore decode error on already-ready images
        }
      }
    })
  );
}

export async function captureElementToCanvas(element, scale = 2) {
  if (!element) throw new Error('未找到可采集的书页区域');
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font readiness failures
    }
  }
  await waitImagesDecoded(element);
  try {
    return await domToCanvas(element, {
      scale,
      backgroundColor: null,
      fetch: {
        bypassingCache: false
      }
    });
  } catch {
    return await toCanvas(element, {
      pixelRatio: scale,
      cacheBust: true,
      backgroundColor: null
    });
  }
}

export async function exportElementToPng(element, filename = 'memoryAlbumm-page.png') {
  if (!element) throw new Error('未找到可导出的书页区域');
  await waitImagesDecoded(element);
  let dataUrl = '';
  try {
    // backgroundColor: null preserves dark/textured/gradient pages faithfully!
    dataUrl = await domToPng(element, {
      scale: 2.5,
      backgroundColor: null
    });
  } catch {
    dataUrl = await toPng(element, {
      pixelRatio: 2.5,
      cacheBust: true,
      backgroundColor: null
    });
  }

  // Convert to Blob for unified desktop File Picker / fallback download
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return saveBlobFile(blob, filename, 'image/png', '保存高清画页');
}

export function triggerAnchorDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Smart cross-platform save:
 * - Mobile: prefers Web Share API with File (opens native iOS/Android Save Video / Share sheet on HTTPS),
 *   gracefully falls back to direct download.
 * - Desktop: prefers File System Access API (`window.showSaveFilePicker`) so user chooses folder & filename,
 *   gracefully falls back to direct download.
 */
export async function saveBlobFile(blob, filename, mimeType = 'video/mp4', shareTitle = 'memoryAlbumm 纪念册') {
  const mobile = isMobileDevice();

  // 1. Mobile Native Share / Save Sheet
  if (mobile && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], filename, { type: mimeType });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: shareTitle
        });
        return { saved: true, method: 'share' };
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { saved: false, cancelled: true, method: 'share' };
      }
      // Fall through to anchor download if share fails (e.g. non-HTTPS HTTP LAN)
    }
  }

  // 2. Desktop Native Save-As File Picker (choose folder + filename freely)
  if (!mobile && typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') {
    try {
      const ext = filename.includes('.') ? `.${filename.split('.').pop()}` : '';
      const acceptMap =
        mimeType === 'application/pdf'
          ? { 'application/pdf': ['.pdf'] }
          : mimeType === 'image/png'
          ? { 'image/png': ['.png'] }
          : mimeType === 'video/webm'
          ? { 'video/webm': ['.webm'] }
          : { 'video/mp4': [ext || '.mp4'] };

      const description =
        mimeType === 'application/pdf'
          ? '印刷装订级 PDF 纪念册'
          : mimeType.startsWith('video/')
          ? '翻书纪念视频'
          : '高清画页图片';

      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [
          {
            description,
            accept: acceptMap
          }
        ]
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { saved: true, method: 'picker' };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { saved: false, cancelled: true, method: 'picker' };
      }
      // Fall through to anchor download
    }
  }

  // 3. Universal Fallback Download
  triggerAnchorDownload(blob, filename);
  return { saved: true, method: 'download' };
}
