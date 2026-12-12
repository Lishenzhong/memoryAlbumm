import React, { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, ChevronLeft, ChevronRight, Star, Check, BookOpen, Images } from 'lucide-react';
import {
  BOOK_THEMES,
  DECOR_MODES,
  DECOR_RICHNESS_OPTIONS,
  generateLazyBookPayload
} from '../data/bookThemes';
import { api } from '../utils/api';
import { SAMPLE_KEYS, resolvePhotoSrc } from '../utils/colorAnalyzer';
import { compressImageToBlob } from '../utils/imageCompress';
import { analyzePhotosFocalMetaBatch, setCachedPhotoFocalMeta } from '../utils/focalDetector';

const MAX_LAZY_PHOTOS = 36;

// Miniature graphic thumbnail illustrating each whole-book theme's distinct aesthetic
function ThemeMiniPreview({ theme }) {
  if (theme.id === 'swiss-editorial') {
    return (
      <div className="h-14 rounded-md bg-[#faf9f6] border border-[#ddd7cc] p-2 flex flex-col justify-between">
        <div className="h-px bg-zinc-900/20 w-full" />
        <div className="grid grid-cols-12 gap-1.5 items-center">
          <div className="col-span-7 h-7 bg-[#d8d2c6] border border-zinc-900/15" />
          <div className="col-span-5 h-5 bg-[#e8e3d9] border border-zinc-900/20" />
        </div>
        <div className="h-px bg-zinc-900/20 w-full" />
      </div>
    );
  }
  if (theme.id === 'vivid-pop') {
    return (
      <div className="h-14 rounded-md bg-[#FFF6CC] border border-zinc-900/75 p-2 relative overflow-hidden flex items-center justify-center gap-1.5">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-[#2563EB]" />
        <div className="w-8 h-7 bg-[#E63946] border-[1.5px] border-zinc-900 shadow-[2px_2px_0_#18181b] -rotate-3" />
        <div className="w-8 h-7 bg-[#10B981] border-[1.5px] border-zinc-900 shadow-[2px_2px_0_#18181b] rotate-3" />
      </div>
    );
  }
  if (theme.id === 'handdrawn-journal') {
    return (
      <div className="h-14 rounded-md tex-cotton border border-[#dcd3c4] p-2 flex items-center justify-center gap-2 relative">
        <div className="w-8 h-8 bg-[#fffdf8] border border-[#5a4e42] rounded-[6px_2px_7px_3px] -rotate-3 relative shadow-sm">
          <div className="w-4 h-1.5 bg-[#e6dbc5]/90 absolute -top-1 left-2 -rotate-6" />
          <div className="m-1 h-4 bg-[#e2d1be] rounded-[2px]" />
        </div>
        <div className="w-7 h-7 bg-[#fffdf8] border border-[#5a4e42] rounded-[3px] rotate-6 shadow-sm p-0.5">
          <div className="w-full h-4 bg-[#d8c7b8]" />
        </div>
      </div>
    );
  }
  if (theme.id === 'y2k-millennium') {
    return (
      <div
        className="h-14 rounded-md border border-slate-400/70 p-1.5 flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #e0ecff 0%, #ede4ff 55%, #dbeafe 100%)' }}
      >
        <div className="w-full h-full rounded-[3px] border border-slate-700/75 bg-white/85 overflow-hidden flex flex-col">
          <div className="h-2.5 bg-gradient-to-r from-blue-400 via-indigo-300 to-slate-200 px-1 flex items-center gap-0.5">
            <span className="w-1 h-1 rounded-full bg-rose-400" />
            <span className="w-1 h-1 rounded-full bg-amber-300" />
            <span className="w-1 h-1 rounded-full bg-emerald-400" />
          </div>
          <div className="flex-1 p-1 grid grid-cols-2 gap-1">
            <div className="bg-slate-200 border border-slate-400/60" />
            <div className="bg-indigo-100 border border-slate-400/60" />
          </div>
        </div>
      </div>
    );
  }
  if (theme.id === 'couples-keepsake') {
    return (
      <div className="h-14 rounded-md bg-[#5C262E] border border-[#441920] p-2 flex items-center justify-center gap-2 relative">
        <div className="absolute inset-1 border border-[#f6efe7]/25 pointer-events-none" />
        <div className="w-6 h-8 rounded-t-full bg-[#f6efe7]/90 p-0.5">
          <div className="w-full h-full rounded-t-full bg-[#b98a8e]" />
        </div>
        <div className="w-6 h-8 rounded-t-full bg-[#f6efe7]/90 p-0.5 mt-1">
          <div className="w-full h-full rounded-t-full bg-[#c9a49c]" />
        </div>
      </div>
    );
  }
  // analog-film
  return (
    <div className="h-14 rounded-md tex-kraft border border-[#cbbda8] p-2 flex items-center justify-center gap-1.5">
      <div className="w-10 h-8 bg-[#16171a] border-y-2 border-dashed border-white/40 p-1 flex items-center justify-center">
        <div className="w-full h-full bg-[#8f7965]" />
      </div>
      <div className="w-10 h-8 bg-[#16171a] border-y-2 border-dashed border-white/40 p-1 flex items-center justify-center">
        <div className="w-full h-full bg-[#6d5f52]" />
      </div>
    </div>
  );
}

export default function LazyBookModal({ open, onClose, onCreatedBook, onToast }) {
  const [photos, setPhotos] = useState([]); // Array of { id, url }
  const [coverIdx, setCoverIdx] = useState(0);
  const [themeId, setThemeId] = useState(BOOK_THEMES[0].id);
  const [decorMode, setDecorMode] = useState('theme'); // 'theme' | 'birthday' | 'daily' | 'travel' | 'couple' | 'cute-y2k' | 'none'
  const [decorRichness, setDecorRichness] = useState('standard'); // 'standard' | 'abundant'
  const [title, setTitle] = useState('');
  const [sub, setSub] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 });
  const [creating, setCreating] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const sessionUploadsRef = useRef(new Set());
  const previewUrlsRef = useRef(new Set());

  const revokeAllPreviews = () => {
    previewUrlsRef.current.forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch {
        // ignore
      }
    });
    previewUrlsRef.current.clear();
  };

  useEffect(() => () => revokeAllPreviews(), []);

  const cleanupDraftUrls = (urls) => {
    const targets = (urls || []).filter((u) => sessionUploadsRef.current.has(u));
    if (!targets.length) return;
    targets.forEach((u) => sessionUploadsRef.current.delete(u));
    api.cleanupUploads(targets).catch(() => {});
  };

  const handleCloseModal = () => {
    if (uploading || creating) return;
    revokeAllPreviews();
    cleanupDraftUrls(Array.from(sessionUploadsRef.current));
    onClose();
  };

  useEffect(() => {
    if (open) {
      revokeAllPreviews();
      sessionUploadsRef.current = new Set();
      setPhotos([]);
      setCoverIdx(0);
      setThemeId(BOOK_THEMES[0].id);
      setDecorMode('theme');
      setDecorRichness('standard');
      setTitle('');
      setSub('');
      setUploading(false);
      setUploadProgress({ done: 0, total: 0 });
      setCreating(false);
      setDragOver(false);
    }
  }, [open]);

  if (!open) return null;

  const selectedTheme = BOOK_THEMES.find((t) => t.id === themeId) || BOOK_THEMES[0];
  const selectedDecor = DECOR_MODES.find((m) => m.id === decorMode) || DECOR_MODES[0];
  const remain = Math.max(0, MAX_LAZY_PHOTOS - photos.length);

  // Pipelined mobile-fast compression (2x CPU-safe) + parallel network upload (5x) with instant local thumbnails
  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    if (remain === 0) {
      onToast?.(`单次一键成书最多支持 ${MAX_LAZY_PHOTOS} 张照片`);
      return;
    }
    const picked = files.slice(0, remain);
    if (files.length > remain) {
      onToast?.(`单次最多 ${MAX_LAZY_PHOTOS} 张，已选取前 ${remain} 张`);
    }

    setUploading(true);
    setUploadProgress({ done: 0, total: picked.length });

    let nextIdx = 0;
    let doneCount = 0;
    let failCount = 0;

    // Limit heavy canvas decodes to 2 at a time (prevents mobile Safari/Android OOM) while allowing 5 concurrent HTTP uploads
    let activeCompresses = 0;
    const compressWaiters = [];
    const acquireCompressSlot = () =>
      new Promise((resolve) => {
        if (activeCompresses < 2) {
          activeCompresses += 1;
          resolve();
        } else {
          compressWaiters.push(resolve);
        }
      });
    const releaseCompressSlot = () => {
      activeCompresses -= 1;
      const next = compressWaiters.shift();
      if (next) {
        activeCompresses += 1;
        next();
      }
    };

    const worker = async () => {
      while (nextIdx < picked.length) {
        const current = nextIdx++;
        const file = picked[current];
        let compressed = null;
        try {
          await acquireCompressSlot();
          try {
            compressed = await compressImageToBlob(file);
          } finally {
            releaseCompressSlot();
          }

          const res = await fetch('/api/uploads', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': compressed.mime },
            body: compressed.blob
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.url) throw new Error(data.error || '上传失败');

          if (compressed.focalMeta) {
            setCachedPhotoFocalMeta(data.url, compressed.focalMeta);
          }
          const previewUrl = URL.createObjectURL(compressed.blob);
          previewUrlsRef.current.add(previewUrl);
          if (data.url.startsWith('/uploads/')) {
            sessionUploadsRef.current.add(data.url);
          }

          const item = {
            id: `lp_${Date.now()}_${current}_${Math.random().toString(36).slice(2, 6)}`,
            url: data.url,
            previewUrl,
            focalMeta: compressed.focalMeta || null
          };
          // Stream each finished photo straight into thumbnail grid with 0ms local preview!
          setPhotos((prev) => [...prev, item].slice(0, MAX_LAZY_PHOTOS));
        } catch {
          failCount += 1;
        } finally {
          doneCount += 1;
          setUploadProgress({ done: doneCount, total: picked.length });
        }
      }
    };

    const concurrency = Math.min(5, picked.length);
    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    if (failCount > 0) {
      onToast?.(`${failCount} 张图片上传失败，其余已导入`);
    }
    setUploading(false);
  };

  const handleFillSamples = (count = 8) => {
    cleanupDraftUrls(Array.from(sessionUploadsRef.current));
    const sampleItems = Array.from({ length: count }, (_, i) => ({
      id: `ls_${Date.now()}_${i}`,
      url: `sample:${SAMPLE_KEYS[i % SAMPLE_KEYS.length]}`
    }));
    setPhotos(sampleItems);
    setCoverIdx(0);
  };

  const movePhoto = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
    if (coverIdx === idx) setCoverIdx(target);
    else if (coverIdx === target) setCoverIdx(idx);
  };

  const removePhoto = (idx) => {
    const target = photos[idx];
    if (target?.previewUrl) {
      previewUrlsRef.current.delete(target.previewUrl);
      try {
        URL.revokeObjectURL(target.previewUrl);
      } catch {
        // ignore
      }
    }
    if (target?.url) {
      cleanupDraftUrls([target.url]);
    }
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
    setCoverIdx((prev) => {
      if (prev === idx) return 0;
      if (prev > idx) return prev - 1;
      return prev;
    });
  };

  const handleGenerateBook = async () => {
    if (!photos.length || creating || uploading) return;
    setCreating(true);
    try {
      const safeCoverIdx = Math.min(coverIdx, photos.length - 1);
      const urls = photos.map((p) => p.url);
      const usedUrls = new Set(urls);
      // Use locally computed focal metadata immediately (0ms network!); only probe any missing (e.g. sample) URLs
      const photoMetaMap = {};
      const missingUrls = [];
      for (const p of photos) {
        if (p.focalMeta) photoMetaMap[p.url] = { ...p.focalMeta, url: p.url };
        else missingUrls.push(p.url);
      }
      if (missingUrls.length) {
        Object.assign(photoMetaMap, await analyzePhotosFocalMetaBatch(missingUrls));
      }
      const payload = generateLazyBookPayload({
        themeId,
        photoUrls: urls,
        photoMetaMap,
        coverImg: photos[safeCoverIdx]?.url || photos[0].url,
        title,
        sub,
        decorMode,
        decorRichness
      });
      const res = await api.createBook(payload);
      // Clean up any leftover unused draft uploads from this session
      const unused = Array.from(sessionUploadsRef.current).filter((u) => !usedUrls.has(u));
      if (unused.length) api.cleanupUploads(unused).catch(() => {});
      sessionUploadsRef.current.clear();
      revokeAllPreviews();
      onCreatedBook(res.book);
    } catch (err) {
      onToast?.(err.message || '一键成书失败，请重试');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#141416]/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !uploading && !creating) handleCloseModal();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#fbfaf7] rounded-[3px] shadow-[0_28px_72px_-16px_rgba(14,14,16,0.38)] border border-[#181715]/18 overflow-hidden flex flex-col text-[#181715]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#181715]/12 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold tracking-wide text-[#181715] f-serif">
                懒人一键成书
              </h2>
              <span className="text-[9.5px] f-mono tracking-[0.18em] text-[#6e6a63] border border-[#181715]/16 bg-white px-2 py-0.5 rounded-[2px]">
                BATCH AUTO-BOOK
              </span>
            </div>
            <p className="text-xs text-[#6e6a63] mt-0.5">
              批量选图 → 挑一套整书主题 → 自动排版成书（丰富贴纸点缀与多变版式，成书后可随时精调或添加配文）
            </p>
          </div>
          <button
            type="button"
            disabled={uploading || creating}
            onClick={handleCloseModal}
            className="w-7 h-7 rounded-[2px] border border-[#181715]/14 bg-white hover:border-[#181715]/50 text-[#5c5852] flex items-center justify-center text-xs transition disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* STEP 1: Batch Upload & Photo Strip */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="f-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#181715] text-[#faf8f4] font-semibold">
                  01
                </span>
                <span className="text-xs font-semibold text-[#181715]">
                  批量导入照片（{photos.length} / {MAX_LAZY_PHOTOS}）
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-[#6e6a63]">快速体验：</span>
                {[6, 12, 18].map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={uploading}
                    onClick={() => handleFillSamples(n)}
                    className="px-2 py-1 rounded-[2px] border border-[#181715]/16 bg-white hover:border-[#181715] text-[#2e2c28] transition"
                  >
                    填入 {n} 张样图
                  </button>
                ))}
              </div>
            </div>

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(e.dataTransfer?.files);
              }}
              className={`rounded-[3px] border border-dashed p-4 transition ${
                dragOver
                  ? 'border-[#181715] bg-[#f1eee8]'
                  : 'border-[#181715]/22 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[3px] bg-[#f4f2ed] border border-[#181715]/14 flex items-center justify-center text-[#181715] shrink-0">
                    <Images className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="font-medium text-[#181715]">
                      拖拽多张照片到这里，或点击右侧批量选择
                    </div>
                    <div className="text-[11px] text-[#6e6a63] mt-0.5">
                      自动高清压缩上传 · 点击缩略图星标可指定为精装封面图
                    </div>
                  </div>
                </div>

                <label
                  className={`cursor-pointer px-4 py-2 rounded-[3px] ui-cta-light text-xs inline-flex items-center gap-1.5 transition shrink-0 ${
                    uploading || remain === 0 ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploading
                      ? `上传中 ${uploadProgress.done}/${uploadProgress.total}...`
                      : photos.length
                      ? `继续添加（余 ${remain} 张）`
                      : '选择本地照片'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploading || remain === 0}
                    className="hidden"
                    onChange={(e) => {
                      handleFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              {/* Thumbnail Grid (Order + Pick Cover, ZERO caption inputs!) */}
              {photos.length > 0 && (
                <div className="mt-4 pt-3.5 border-t border-[#e5dfd3] grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                  {photos.map((p, idx) => {
                    const isCover = idx === Math.min(coverIdx, photos.length - 1);
                    return (
                      <div
                        key={p.id}
                        className={`group relative aspect-square rounded-[2px] overflow-hidden border transition bg-[#f0ede6] ${
                          isCover
                            ? 'border-[#181715] ring-2 ring-[#181715]'
                            : 'border-[#181715]/14'
                        }`}
                      >
                        <img
                          src={p.previewUrl || resolvePhotoSrc(p.url)}
                          alt={`p-${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-[50%_26%]"
                        />
                        <span className="absolute top-1 left-1 px-1 py-0.5 leading-none rounded bg-black/55 text-white f-mono text-[9px]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {isCover && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#2f2923]/85 text-[#faf6ef] text-[9px] font-medium">
                            封面
                          </span>
                        )}
                        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition flex flex-col justify-between p-1">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              title="设为封面"
                              onClick={() => setCoverIdx(idx)}
                              className={`w-5 h-5 rounded flex items-center justify-center transition ${
                                isCover
                                  ? 'bg-amber-400 text-zinc-900'
                                  : 'bg-white/90 text-zinc-700 hover:bg-white'
                              }`}
                            >
                              <Star className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              title="移除"
                              onClick={() => removePhoto(idx)}
                              className="w-5 h-5 rounded bg-white/90 text-red-600 hover:bg-white flex items-center justify-center"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex justify-between">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => movePhoto(idx, -1)}
                              className="w-5 h-5 rounded bg-white/90 text-zinc-800 disabled:opacity-30 flex items-center justify-center"
                              title="前移"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === photos.length - 1}
                              onClick={() => movePhoto(idx, 1)}
                              className="w-5 h-5 rounded bg-white/90 text-zinc-800 disabled:opacity-30 flex items-center justify-center"
                              title="后移"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* STEP 2: Pick One of 6 Distinct Whole-Book Themes */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="f-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#181715] text-[#faf8f4] font-semibold">
                02
              </span>
              <span className="text-xs font-semibold text-[#181715]">
                选择整书内置主题风格（6 套独立美学体系）
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BOOK_THEMES.map((theme) => {
                const active = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setThemeId(theme.id)}
                    className={`text-left p-3 rounded-[3px] border transition relative space-y-2.5 ${
                      active
                        ? 'ui-sel-light ring-1 ring-[#181715]'
                        : 'border-[#181715]/14 bg-white hover:border-[#181715]/50'
                    }`}
                  >
                    <ThemeMiniPreview theme={theme} />

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-[#2e2822]">{theme.name}</div>
                        {active && (
                          <span className="w-4 h-4 rounded-full bg-[#2f2923] text-[#faf6ef] flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#6d6559] leading-snug">{theme.tagline}</div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-[#8f8578] truncate pr-2">{theme.bestFor}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {theme.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ background: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Tasteful Theme & Life-Scenario Embellishment Mode + Richness Control */}
            <div className="p-3.5 rounded-[3px] bg-white border border-[#181715]/14 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] text-[#5c5852]">
                  <span className="font-semibold text-[#181715]">页面艺术字与贴纸模式</span>
                  <span className="text-[#78746c] ml-1.5 hidden sm:inline">
                    整本去重轮换，贴合每页版式留白，不遮挡照片主体，成书后均可自由拖动/删改
                  </span>
                </div>
                {decorMode !== 'none' && (
                  <div className="inline-flex items-center gap-1 text-[10.5px]">
                    <span className="text-[#78746c] mr-0.5">丰富度：</span>
                    {DECOR_RICHNESS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        title={opt.desc}
                        onClick={() => setDecorRichness(opt.id)}
                        className={`px-2 py-0.5 rounded-[3px] border transition whitespace-nowrap ${
                          decorRichness === opt.id
                            ? 'ui-sel-light'
                            : 'border-[#181715]/12 bg-[#fbfaf7] text-[#6e6a63] hover:text-[#181715]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {DECOR_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDecorMode(m.id)}
                    className={`px-2.5 py-1 rounded-[3px] border transition whitespace-nowrap ${
                      decorMode === m.id
                        ? 'ui-sel-light'
                        : 'border-[#181715]/12 bg-[#fbfaf7] text-[#6e6a63] hover:text-[#181715]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="text-[10.5px] text-[#78746c] flex flex-wrap items-center justify-between gap-2 pt-0.5 border-t border-[#181715]/10">
                <span>{selectedDecor.desc}</span>
                {decorMode !== 'none' && (
                  <span className="f-mono text-[10px] opacity-80">
                    {DECOR_RICHNESS_OPTIONS.find((o) => o.id === decorRichness)?.desc}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* STEP 3: Optional Title & Subtitle */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="f-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#181715] text-[#faf8f4] font-semibold">
                03
              </span>
              <span className="text-xs font-semibold text-[#181715]">
                封面书名与副标题（可选，留空自动命名）
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                maxLength={50}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`书名（默认：${selectedTheme.name}）`}
                className="w-full px-3.5 py-2 rounded-[3px] bg-white border border-[#181715]/16 text-xs text-[#181715] focus:outline-none focus:border-[#181715]"
              />
              <input
                type="text"
                maxLength={50}
                value={sub}
                onChange={(e) => setSub(e.target.value)}
                placeholder="副标题 / 日期（可选，如 2026.05 · WEEKEND）"
                className="w-full px-3.5 py-2 rounded-[3px] bg-white border border-[#181715]/16 text-xs text-[#181715] focus:outline-none focus:border-[#181715]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#181715]/12 bg-[#f4f2ed] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-[#6e6a63]">
            当前主题：<span className="font-semibold text-[#181715]">{selectedTheme.name}</span>
            {photos.length > 0 && (
              <span className="ml-2 f-mono opacity-75">· {photos.length} PHOTOS</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={uploading || creating}
              onClick={handleCloseModal}
              className="px-4 py-2 rounded-[3px] border border-[#181715]/18 bg-white text-xs text-[#5c5852] hover:border-[#181715] transition disabled:opacity-40"
            >
              取消
            </button>
            <button
              type="button"
              disabled={!photos.length || uploading || creating}
              onClick={handleGenerateBook}
              className="px-5 py-2 rounded-[3px] ui-cta-light text-xs inline-flex items-center gap-1.5 transition disabled:opacity-40"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{creating ? '正在装帧成书...' : '一键生成整本纪念册 →'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
