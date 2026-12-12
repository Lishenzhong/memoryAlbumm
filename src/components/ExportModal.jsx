import React, { useState, useRef, useEffect } from 'react';
import {
  Download,
  FileText,
  FileImage,
  Film,
  Volume2,
  VolumeX,
  Smartphone,
  Monitor,
  Share2,
  FolderDown,
  RotateCcw,
  BookOpen,
  Columns2
} from 'lucide-react';
import CoverFace from './CoverFace';
import PageRenderer from './PageRenderer';
import {
  exportElementToPng,
  captureElementToCanvas,
  saveBlobFile,
  isMobileDevice
} from '../utils/exportUtils';

export default function ExportModal({
  open,
  book,
  spreadIdx,
  leftPageRef,
  rightPageRef,
  spreadRef,
  onClose,
  onToast
}) {
  const [busy, setBusy] = useState('');
  const [aspect, setAspect] = useState('16:9'); // '16:9' | '9:16'
  const [includeSound, setIncludeSound] = useState(true);
  const [pdfMode, setPdfMode] = useState('single'); // 'single' (210x287mm) | 'spread' (420x287mm)

  const [pdfState, setPdfState] = useState({
    status: 'idle', // 'idle' | 'rendering' | 'ready' | 'error'
    pct: 0,
    label: '',
    error: ''
  });
  const [pdfResult, setPdfResult] = useState(null); // { blob, filename, pageCount, widthMm, heightMm, byteLength }

  const [videoState, setVideoState] = useState({
    status: 'idle', // 'idle' | 'rendering' | 'ready' | 'error'
    pct: 0,
    label: '',
    error: ''
  });
  const [videoResult, setVideoResult] = useState(null); // { blob, url, filename, mimeType, durationSec, hasAudio }
  const [mountCaptureStage, setMountCaptureStage] = useState(false);

  const captureRootRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!open) {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      setMountCaptureStage(false);
      setPdfState({ status: 'idle', pct: 0, label: '', error: '' });
      setPdfResult(null);
      setVideoState({ status: 'idle', pct: 0, label: '', error: '' });
      setVideoResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return null;
      });
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (videoResult?.url) URL.revokeObjectURL(videoResult.url);
    };
  }, [videoResult]);

  if (!open || !book) return null;

  const spreads = book.spreads?.length
    ? book.spreads
    : [{ left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }];
  const safeTitle = (book.title || 'memoryAlbumm').replace(/[^\w\u4e00-\u9fa5-]+/g, '_');
  const mobile = isMobileDevice();
  const isRenderingAny = pdfState.status === 'rendering' || videoState.status === 'rendering';

  const captureWholeBookCanvases = async (scale, controller, onStep) => {
    setMountCaptureStage(true);
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await new Promise((r) => setTimeout(r, 90));

      if (controller.signal.aborted) throw new DOMException('已取消', 'AbortError');
      const stage = captureRootRef.current;
      if (!stage) throw new Error('未能挂载整书采集画布');

      const coverNode = stage.querySelector('[data-capture="cover"]');
      const totalNodes = 1 + spreads.length * 2;
      let capturedCount = 0;

      onStep(capturedCount, totalNodes, `正在高精渲染精装封面 (1/${totalNodes})...`);
      const coverCanvas = await captureElementToCanvas(coverNode, scale);
      capturedCount += 1;

      const spreadCanvases = [];
      for (let i = 0; i < spreads.length; i++) {
        if (controller.signal.aborted) throw new DOMException('已取消', 'AbortError');
        const leftNode = stage.querySelector(`[data-capture="spread-${i}-left"]`);
        const rightNode = stage.querySelector(`[data-capture="spread-${i}-right"]`);

        onStep(capturedCount, totalNodes, `正在渲染第 ${i * 2 + 1} 页 (${capturedCount + 1}/${totalNodes})...`);
        const leftCanvas = await captureElementToCanvas(leftNode, scale);
        capturedCount += 1;

        if (controller.signal.aborted) throw new DOMException('已取消', 'AbortError');
        onStep(capturedCount, totalNodes, `正在渲染第 ${i * 2 + 2} 页 (${capturedCount + 1}/${totalNodes})...`);
        const rightCanvas = await captureElementToCanvas(rightNode, scale);
        capturedCount += 1;

        spreadCanvases.push({ left: leftCanvas, right: rightCanvas });
      }
      return { coverCanvas, spreadCanvases };
    } finally {
      setMountCaptureStage(false);
    }
  };

  const handleCancelActiveJob = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setMountCaptureStage(false);
    setPdfState({ status: 'idle', pct: 0, label: '', error: '' });
    setVideoState({ status: 'idle', pct: 0, label: '', error: '' });
  };

  const handleSavePdfBlob = async (resultObj) => {
    const target = resultObj || pdfResult;
    if (!target) return;
    try {
      const res = await saveBlobFile(
        target.blob,
        target.filename,
        'application/pdf',
        `${book.title} · memoryAlbumm 印刷装订 PDF`
      );
      if (!res?.cancelled) {
        onToast?.(
          res.method === 'share'
            ? '已调起系统分享/保存 PDF'
            : res.method === 'picker'
            ? `已保存印刷 PDF：${target.filename}`
            : `已开始下载 PDF：${target.filename}`
        );
      }
    } catch (err) {
      onToast?.(err?.message || '保存 PDF 失败');
    }
  };

  const handleStartPdfExport = async () => {
    if (isRenderingAny) return;
    setPdfResult(null);
    const controller = new AbortController();
    abortRef.current = controller;

    setPdfState({ status: 'rendering', pct: 4, label: '正在准备印刷级高分辨率画页...' });
    setMountCaptureStage(true);

    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await new Promise((r) => setTimeout(r, 90));

      if (controller.signal.aborted) throw new DOMException('已取消', 'AbortError');
      const stage = captureRootRef.current;
      if (!stage) throw new Error('未能挂载整书采集画布');

      // Desktop: 3x (1080x1476 crisp print); Mobile: 2.5x (900x1230 safe for Safari canvas RAM)
      // Streamed page-by-page so each canvas is released right after JPEG encoding!
      const captureScale = mobile ? 2.5 : 3;
      const { exportBookToPdf } = await import('../utils/pdfExporter');
      const res = await exportBookToPdf({
        book,
        spreadCount: spreads.length,
        captureCover: () => captureElementToCanvas(stage.querySelector('[data-capture="cover"]'), captureScale),
        captureSpreadPage: (idx, side) =>
          captureElementToCanvas(stage.querySelector(`[data-capture="spread-${idx}-${side}"]`), captureScale),
        mode: pdfMode,
        signal: controller.signal,
        onProgress: ({ pct, label }) => {
          setPdfState({ status: 'rendering', pct, label });
        }
      });

      const modeTag = pdfMode === 'spread' ? 'layflat-420x287mm' : 'print-210x287mm';
      const filename = `${safeTitle}-${modeTag}.pdf`;
      const resultObj = {
        blob: res.blob,
        filename,
        pageCount: res.pageCount,
        widthMm: res.widthMm,
        heightMm: res.heightMm,
        byteLength: res.byteLength
      };

      setPdfResult(resultObj);
      setPdfState({ status: 'ready', pct: 100, label: '印刷装订级 PDF 已就绪' });

      // Automatically trigger save/download right away for smooth one-click experience
      await handleSavePdfBlob(resultObj);
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setPdfState({ status: 'idle', pct: 0, label: '', error: '' });
        return;
      }
      setPdfState({
        status: 'error',
        pct: 0,
        label: '',
        error: err?.message || 'PDF 生成失败，请重试'
      });
    } finally {
      setMountCaptureStage(false);
      abortRef.current = null;
    }
  };

  const handleStartFlipbookVideo = async () => {
    if (isRenderingAny) return;

    setVideoResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });

    const controller = new AbortController();
    abortRef.current = controller;

    setVideoState({ status: 'rendering', pct: 4, label: '正在准备整本书页渲染...' });

    try {
      const { coverCanvas, spreadCanvases } = await captureWholeBookCanvases(
        2,
        controller,
        (done, total, label) => {
          setVideoState({
            status: 'rendering',
            pct: 8 + Math.round((done / total) * 26),
            label
          });
        }
      );

      const { exportFlipbookVideo } = await import('../utils/flipbookVideoExporter');
      const res = await exportFlipbookVideo({
        bookTitle: book.title || 'memoryAlbumm',
        coverCanvas,
        spreadCanvases,
        aspect,
        includeSound,
        signal: controller.signal,
        onProgress: ({ pct, label }) => {
          setVideoState({ status: 'rendering', pct, label });
        }
      });

      const aspectTag = aspect === '9:16' ? '9x16' : '16x9';
      const filename = `${safeTitle}-flipbook-${aspectTag}.${res.ext}`;
      const previewUrl = URL.createObjectURL(res.blob);

      setVideoResult({
        blob: res.blob,
        url: previewUrl,
        filename,
        mimeType: res.mimeType,
        durationSec: res.durationSec,
        hasAudio: res.hasAudio
      });
      setVideoState({ status: 'ready', pct: 100, label: '翻书视频已生成，可立即预览保存' });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setVideoState({ status: 'idle', pct: 0, label: '', error: '' });
        return;
      }
      setVideoState({
        status: 'error',
        pct: 0,
        label: '',
        error: err?.message || '翻书视频生成失败，请重试'
      });
    } finally {
      abortRef.current = null;
    }
  };

  const handleSaveVideo = async () => {
    if (!videoResult) return;
    try {
      const res = await saveBlobFile(
        videoResult.blob,
        videoResult.filename,
        videoResult.mimeType,
        `${book.title} · memoryAlbumm 翻书纪念视频`
      );
      if (!res?.cancelled) {
        onToast?.(
          res.method === 'share'
            ? '已调起系统分享/保存面板'
            : res.method === 'picker'
            ? `已保存至指定位置：${videoResult.filename}`
            : `已开始下载：${videoResult.filename}`
        );
      }
    } catch (err) {
      onToast?.(err?.message || '保存视频失败');
    }
  };

  const handleExportPng = async (key, el, suffix) => {
    if (!el) {
      onToast?.('手机端请先翻到对应页面后再导出单页 PNG');
      return;
    }
    setBusy(key);
    try {
      const res = await exportElementToPng(el, `${safeTitle}-${suffix}.png`);
      if (!res?.cancelled) {
        onToast?.(`已导出高清图片：${safeTitle}-${suffix}.png`);
        onClose();
      }
    } catch (err) {
      onToast?.(err.message || '导出 PNG 失败');
    } finally {
      setBusy('');
    }
  };

  const formatMb = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#141416]/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isRenderingAny) onClose();
      }}
    >
      <div className="w-full max-w-[560px] max-h-[92vh] bg-[#fbfaf7] rounded-[3px] shadow-[0_28px_72px_-18px_rgba(14,14,16,0.38)] border border-[#181715]/18 overflow-hidden flex flex-col text-[#181715]">
        {/* Editorial Header */}
        <div className="px-6 py-4 border-b border-[#181715]/12 flex items-center justify-between shrink-0">
          <div>
            <div className="f-mono text-[9.5px] tracking-[0.22em] text-[#78746c]">
              EXPORT &amp; PRINT PRODUCTION
            </div>
            <h3 className="text-base font-semibold text-[#181715] f-serif tracking-wide mt-0.5">
              导出印刷装订 PDF · 翻书视频与画页
            </h3>
            <p className="text-[11px] text-[#6e6a63] mt-0.5">
              《{book.title}》 · 封面 + 全书 {spreads.length * 2} 页（{spreads.length} 跨页）
            </p>
          </div>
          <button
            type="button"
            disabled={isRenderingAny}
            onClick={onClose}
            className="w-7 h-7 rounded-[2px] border border-[#181715]/14 bg-white hover:border-[#181715]/50 text-[#5c5852] flex items-center justify-center text-xs transition disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {/* ==================== 1. PRINT-SHOP PROPORTIONAL PDF EXPORT ==================== */}
          <div className="p-4 rounded-[3px] bg-white border border-[#181715]/15 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-[2px] bg-[#181715] text-[#faf8f4] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#181715] tracking-wide">
                    印刷装订级 PDF（等比例实体还原 · 零错位）
                  </div>
                  <div className="text-[11px] text-[#6e6a63]">
                    高清矢量级栅格封装封面、底纹与全部贴纸，下载后可直接交打印店双面印制装订
                  </div>
                </div>
              </div>
              <span className="text-[9.5px] f-mono px-1.5 py-0.5 rounded-[2px] border border-[#181715]/20 text-[#181715] shrink-0">
                PDF 1.4
              </span>
            </div>

            {/* Print Binding Mode Picker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isRenderingAny}
                onClick={() => {
                  setPdfMode('single');
                  setPdfResult(null);
                  setPdfState({ status: 'idle', pct: 0, label: '', error: '' });
                }}
                className={`p-2.5 rounded-[3px] border text-left transition space-y-1 ${
                  pdfMode === 'single'
                    ? 'ui-sel-light'
                    : 'border-[#181715]/12 bg-[#fbfaf7] text-[#5c5852] hover:border-[#181715]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>单页印刷装订版</span>
                  </span>
                  <span className="text-[9px] f-mono px-1 py-0.5 rounded-[2px] bg-[#181715] text-[#faf8f4]">
                    推荐
                  </span>
                </div>
                <div className="text-[10px] f-mono opacity-75">210 × 287 mm（精确 3:4.1）</div>
                <div className="text-[10px] opacity-65 leading-snug">
                  封面 + 第 1 页 + 第 2 页… 适合胶装 / 锁线双面打印
                </div>
              </button>

              <button
                type="button"
                disabled={isRenderingAny}
                onClick={() => {
                  setPdfMode('spread');
                  setPdfResult(null);
                  setPdfState({ status: 'idle', pct: 0, label: '', error: '' });
                }}
                className={`p-2.5 rounded-[3px] border text-left transition space-y-1 ${
                  pdfMode === 'spread'
                    ? 'ui-sel-light'
                    : 'border-[#181715]/12 bg-[#fbfaf7] text-[#5c5852] hover:border-[#181715]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold">
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>跨页平摊对裱版</span>
                  </span>
                  <span className="text-[9px] f-mono opacity-60">蝴蝶装</span>
                </div>
                <div className="text-[10px] f-mono opacity-75">420 × 287 mm（精确 6:4.1）</div>
                <div className="text-[10px] opacity-65 leading-snug">
                  环绕封面 + 跨页 1-2 + 跨页 3-4… 适合平摊画册对裱
                </div>
              </button>
            </div>

            {/* PDF Progress */}
            {pdfState.status === 'rendering' && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#4c4842] truncate pr-2">{pdfState.label}</span>
                  <span className="f-mono font-semibold text-[#181715]">{pdfState.pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-[1px] bg-[#181715]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#181715] transition-all duration-200"
                    style={{ width: `${Math.max(4, pdfState.pct)}%` }}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCancelActiveJob}
                    className="text-[11px] text-[#6e6a63] hover:text-red-600 underline"
                  >
                    取消导出
                  </button>
                </div>
              </div>
            )}

            {pdfState.status === 'error' && (
              <div className="px-3 py-2 rounded-[3px] bg-red-50 border border-red-200 text-red-700 text-xs">
                {pdfState.error}
              </div>
            )}

            {pdfState.status === 'ready' && pdfResult && (
              <div className="p-3 rounded-[3px] bg-[#f5f3ee] border border-[#181715]/14 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="f-mono text-[#181715] font-medium truncate pr-2">
                    ✓ {pdfResult.filename}
                  </span>
                  <span className="f-mono text-[10px] text-[#6e6a63] shrink-0">
                    {pdfResult.pageCount}P · {pdfResult.widthMm}×{pdfResult.heightMm}mm · {formatMb(pdfResult.byteLength)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSavePdfBlob(pdfResult)}
                    className="flex-1 py-2 px-3 rounded-[3px] ui-cta-light text-xs inline-flex items-center justify-center gap-1.5 transition"
                  >
                    {mobile ? <Share2 className="w-3.5 h-3.5" /> : <FolderDown className="w-3.5 h-3.5" />}
                    <span>{mobile ? '保存 / 分享 PDF 文件' : '再次保存 PDF 到本地'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPdfResult(null);
                      setPdfState({ status: 'idle', pct: 0, label: '', error: '' });
                    }}
                    className="px-3 py-2 rounded-[3px] border border-[#181715]/18 bg-white text-xs text-[#4c4842] hover:border-[#181715] transition"
                  >
                    重选规格
                  </button>
                </div>
              </div>
            )}

            {(pdfState.status === 'idle' || pdfState.status === 'error') && (
              <button
                type="button"
                disabled={Boolean(busy) || isRenderingAny}
                onClick={handleStartPdfExport}
                className="w-full py-2.5 px-4 rounded-[3px] ui-cta-light text-xs inline-flex items-center justify-center gap-2 transition disabled:opacity-45"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  导出并下载整本 PDF（
                  {pdfMode === 'spread'
                    ? `跨页平摊 420×287mm · ${1 + spreads.length} 印张`
                    : `单页装订 210×287mm · ${1 + spreads.length * 2} 页`}
                  ）
                </span>
              </button>
            )}
          </div>

          {/* ==================== 2. WHOLE-BOOK FLIPBOOK VIDEO (MP4) ==================== */}
          <div className="p-4 rounded-[3px] bg-white border border-[#181715]/15 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-[2px] border border-[#181715]/18 bg-[#fbfaf7] flex items-center justify-center text-[#181715] shrink-0">
                  <Film className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#181715] tracking-wide">
                    整本翻书纪念视频（MP4）
                  </div>
                  <div className="text-[11px] text-[#6e6a63]">
                    精装封面展示 → 翻开封面 → 逐页实体光学翻书，照片全程清晰无畸变
                  </div>
                </div>
              </div>
              <span className="text-[9.5px] f-mono px-1.5 py-0.5 rounded-[2px] border border-[#181715]/18 text-[#5c5852] shrink-0">
                MP4
              </span>
            </div>

            {videoState.status !== 'ready' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="grid grid-cols-2 gap-1 text-[11px]">
                  <button
                    type="button"
                    disabled={isRenderingAny}
                    onClick={() => setAspect('16:9')}
                    className={`py-1.5 px-2 rounded-[3px] border inline-flex items-center justify-center gap-1 transition ${
                      aspect === '16:9'
                        ? 'ui-sel-light'
                        : 'border-[#181715]/12 bg-[#fbfaf7] text-[#6e6a63] hover:border-[#181715]/40'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>16:9 横屏</span>
                  </button>
                  <button
                    type="button"
                    disabled={isRenderingAny}
                    onClick={() => setAspect('9:16')}
                    className={`py-1.5 px-2 rounded-[3px] border inline-flex items-center justify-center gap-1 transition ${
                      aspect === '9:16'
                        ? 'ui-sel-light'
                        : 'border-[#181715]/12 bg-[#fbfaf7] text-[#6e6a63] hover:border-[#181715]/40'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>9:16 竖屏</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isRenderingAny}
                  onClick={() => setIncludeSound((v) => !v)}
                  className={`px-3 py-1.5 rounded-[3px] border text-[11px] inline-flex items-center justify-center gap-1.5 transition ${
                    includeSound
                      ? 'ui-sel-light'
                      : 'border-[#181715]/12 bg-[#fbfaf7] text-[#6e6a63]'
                  }`}
                >
                  {includeSound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{includeSound ? '柔和翻书音效：开启' : '柔和翻书音效：静音'}</span>
                </button>
              </div>
            )}

            {videoState.status === 'rendering' && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#4c4842] truncate pr-2">{videoState.label}</span>
                  <span className="f-mono font-semibold text-[#181715]">{videoState.pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-[1px] bg-[#181715]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#181715] transition-all duration-200"
                    style={{ width: `${Math.max(4, videoState.pct)}%` }}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCancelActiveJob}
                    className="text-[11px] text-[#6e6a63] hover:text-red-600 underline"
                  >
                    取消生成
                  </button>
                </div>
              </div>
            )}

            {videoState.status === 'error' && (
              <div className="px-3 py-2 rounded-[3px] bg-red-50 border border-red-200 text-red-700 text-xs">
                {videoState.error}
              </div>
            )}

            {videoState.status === 'ready' && videoResult && (
              <div className="space-y-3">
                <div className="rounded-[2px] overflow-hidden border border-[#181715]/16 bg-[#141416] flex items-center justify-center">
                  <video
                    src={videoResult.url}
                    controls
                    playsInline
                    loop
                    className="w-full max-h-[240px] object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#6e6a63]">
                  <span className="f-mono truncate pr-2">
                    {videoResult.filename} · {videoResult.durationSec.toFixed(1)}s
                    {videoResult.hasAudio ? ' · 含音效' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoState({ status: 'idle', pct: 0, label: '', error: '' });
                      setVideoResult((prev) => {
                        if (prev?.url) URL.revokeObjectURL(prev.url);
                        return null;
                      });
                    }}
                    className="inline-flex items-center gap-1 underline hover:text-[#181715] shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>换比例重做</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSaveVideo}
                  className="w-full py-2.5 px-4 rounded-[3px] ui-cta-light text-xs inline-flex items-center justify-center gap-2 transition"
                >
                  {mobile ? <Share2 className="w-4 h-4" /> : <FolderDown className="w-4 h-4" />}
                  <span>{mobile ? '保存到手机相册 / 分享视频' : '选择本地文件夹并保存视频'}</span>
                </button>
              </div>
            )}

            {(videoState.status === 'idle' || videoState.status === 'error') && (
              <button
                type="button"
                disabled={Boolean(busy) || isRenderingAny}
                onClick={handleStartFlipbookVideo}
                className="w-full py-2.5 px-4 rounded-[3px] border border-[#181715] bg-[#fbfaf7] hover:bg-[#181715] hover:text-[#faf8f4] text-[#181715] text-xs font-medium tracking-wider inline-flex items-center justify-center gap-1.5 transition disabled:opacity-45"
              >
                <Film className="w-3.5 h-3.5" />
                <span>生成整本翻书视频（{aspect === '9:16' ? '9:16 竖屏' : '16:9 横屏'}）</span>
              </button>
            )}
          </div>

          {/* ==================== 3. SINGLE PAGE / SPREAD 2.5x PNG ==================== */}
          <div className="space-y-2.5">
            <div className="text-[10.5px] f-mono tracking-[0.16em] text-[#6e6a63] uppercase">
              SINGLE PLATES · 2.5× 高清画页导出
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={Boolean(busy) || isRenderingAny}
                onClick={() => handleExportPng('left', leftPageRef.current, `P${spreadIdx * 2 + 1}`)}
                className="p-3 rounded-[3px] bg-white border border-[#181715]/14 hover:border-[#181715] text-left space-y-1 transition disabled:opacity-45"
              >
                <FileImage className="w-3.5 h-3.5 text-[#181715]" />
                <div className="text-[11.5px] font-semibold text-[#181715]">
                  {busy === 'left' ? '导出中...' : `左页 P${spreadIdx * 2 + 1}`}
                </div>
                <div className="text-[10px] text-[#78746c]">2.5× PNG</div>
              </button>

              <button
                type="button"
                disabled={Boolean(busy) || isRenderingAny}
                onClick={() => handleExportPng('right', rightPageRef.current, `P${spreadIdx * 2 + 2}`)}
                className="p-3 rounded-[3px] bg-white border border-[#181715]/14 hover:border-[#181715] text-left space-y-1 transition disabled:opacity-45"
              >
                <FileImage className="w-3.5 h-3.5 text-[#181715]" />
                <div className="text-[11.5px] font-semibold text-[#181715]">
                  {busy === 'right' ? '导出中...' : `右页 P${spreadIdx * 2 + 2}`}
                </div>
                <div className="text-[10px] text-[#78746c]">2.5× PNG</div>
              </button>

              <button
                type="button"
                disabled={Boolean(busy) || isRenderingAny}
                onClick={() => handleExportPng('spread', spreadRef.current, `Spread-${spreadIdx + 1}`)}
                className="p-3 rounded-[3px] bg-white border border-[#181715]/14 hover:border-[#181715] text-left space-y-1 transition disabled:opacity-45"
              >
                <Download className="w-3.5 h-3.5 text-[#181715]" />
                <div className="text-[11.5px] font-semibold text-[#181715]">
                  {busy === 'spread' ? '渲染中...' : '当前双页跨页'}
                </div>
                <div className="text-[10px] text-[#78746c]">含中缝光影</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Offscreen High-Fidelity Capture Stage (Mounted only while capturing pages for PDF or Video!) */}
      {mountCaptureStage && (
        <div
          ref={captureRootRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-12000px',
            top: 0,
            pointerEvents: 'none',
            zIndex: -1
          }}
        >
          <div
            data-capture="cover"
            style={{ width: '360px', height: '492px', overflow: 'hidden' }}
          >
            <CoverFace book={book} size="full" flatCorners />
          </div>

          {spreads.map((sp, i) => (
            <React.Fragment key={i}>
              <div
                data-capture={`spread-${i}-left`}
                style={{ width: '360px', height: '492px', overflow: 'hidden' }}
              >
                <PageRenderer page={sp.left} side="left" pageNum={i * 2 + 1} readOnly exportMode />
              </div>
              <div
                data-capture={`spread-${i}-right`}
                style={{ width: '360px', height: '492px', overflow: 'hidden' }}
              >
                <PageRenderer page={sp.right} side="right" pageNum={i * 2 + 2} readOnly exportMode />
              </div>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
