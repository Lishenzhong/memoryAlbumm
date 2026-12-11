import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  LayoutGrid,
  Image as ImageIcon,
  Type,
  Sticker,
  Layers,
  Undo2,
  Redo2,
  Pencil,
  Check,
  Download,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Scissors,
  Volume2,
  VolumeX
} from 'lucide-react';
import PageRenderer from './PageRenderer';
import StudioDrawer from './StudioDrawer';
import { bookSound } from '../utils/bookSound';

const RAIL_ITEMS = [
  { id: 'layout', label: '模板', icon: LayoutGrid },
  { id: 'photo', label: '照片', icon: ImageIcon },
  { id: 'type', label: '文字', icon: Type },
  { id: 'sticker', label: '贴纸', icon: Sticker },
  { id: 'paper', label: '纸张', icon: Layers }
];

function getPoint(e) {
  if (e.touches && e.touches.length) {
    return { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  if (e.changedTouches && e.changedTouches.length) {
    return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
  }
  return { x: e.clientX, y: e.clientY };
}

export default function SpreadStudio({
  book,
  spreadIdx,
  editingSide,
  selectedPhotoIdx,
  selectedStickerId,
  readOnly,
  canUndo,
  canRedo,
  saveStatus,
  canvasTheme,
  leftPageRef,
  rightPageRef,
  spreadRef,
  onCloseToCover,
  onUndo,
  onRedo,
  onJumpSpread,
  onAppendSpread,
  onDeleteSpread,
  onOpenExportModal,
  onOpenUploadModal,
  onOpenCropModal,
  onChangeEditingSide,
  onSelectPhoto,
  onSelectPhotoIdx,
  onApplyTemplate,
  onSetPageBg,
  onSetPageDepth,
  onSetPageAccent,
  onUpdatePhoto,
  onResetCaptionPos,
  onDragCaption,
  onSelectSticker,
  onAddSticker,
  onDropSticker,
  onMoveSticker,
  onUpdateSticker,
  onDeleteSticker,
  onToast
}) {
  // Default: Pure Immersive Reading Mode; user clicks "编辑此书" to open studio tools
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeTool, setActiveTool] = useState('layout');
  const [soundOn, setSoundOn] = useState(true);

  // Responsive mobile detection (< 768px -> single-page focus + touch swipe + bottom sheet drawer)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [mobileSide, setMobileSide] = useState('left');
  const [mobileAnim, setMobileAnim] = useState('');

  // True double-sided 3D page flip state on desktop: { fromIdx, toIdx, dir, turning }
  const [flipState, setFlipState] = useState(null);

  const dragCleanupRef = useRef(null);
  const flipTimerRef = useRef(null);
  const swipeStartRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (ev) => setIsMobile(ev.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(flipTimerRef.current);
      if (dragCleanupRef.current) dragCleanupRef.current();
    };
  }, []);

  const darkStudio = Boolean(canvasTheme?.dark);
  const inEdit = isEditMode && !readOnly;

  const spreads = book?.spreads?.length
    ? book.spreads
    : [{ left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }];
  const safeSpreadIdx = Math.min(spreadIdx, spreads.length - 1);

  // Sync editingSide with mobileSide when on mobile
  const activeSide = isMobile ? mobileSide : editingSide || 'left';
  const currentSpread = spreads[safeSpreadIdx];
  const activePage = currentSpread?.[activeSide] || { empty: true, photos: [], stickers: [] };

  // Desktop: TRUE seamless double-sided 3D page flip!
  const startDesktopFlip = useCallback(
    (targetIdx, dir) => {
      if (spreads.length <= 1 || targetIdx === safeSpreadIdx) return;
      if (flipState) {
        // Complete any in-flight flip immediately before starting next
        clearTimeout(flipTimerRef.current);
        onJumpSpread(flipState.toIdx);
        setFlipState(null);
      }

      bookSound.playPageTurn(dir);
      setFlipState({ fromIdx: safeSpreadIdx, toIdx: targetIdx, dir, turning: false });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlipState((prev) => (prev ? { ...prev, turning: true } : null));
        });
      });

      flipTimerRef.current = setTimeout(() => {
        onJumpSpread(targetIdx);
        setFlipState(null);
      }, 690);
    },
    [spreads.length, safeSpreadIdx, flipState, onJumpSpread]
  );

  // Mobile: Smooth single-page-by-single-page navigation (P.01 -> P.02 -> P.03 -> P.04...)
  const turnMobilePage = useCallback(
    (dir) => {
      const totalPages = spreads.length * 2;
      if (totalPages <= 1) return;
      const curLinear = safeSpreadIdx * 2 + (mobileSide === 'right' ? 1 : 0);
      const nextLinear = (curLinear + dir + totalPages) % totalPages;
      const nextSpread = Math.floor(nextLinear / 2);
      const nextSide = nextLinear % 2 === 0 ? 'left' : 'right';

      bookSound.playPageTurn(dir);
      setMobileAnim('');
      requestAnimationFrame(() => setMobileAnim(dir > 0 ? 'mobile-turn-next' : 'mobile-turn-prev'));
      if (nextSpread !== safeSpreadIdx) onJumpSpread(nextSpread);
      setMobileSide(nextSide);
      onChangeEditingSide(nextSide);
    },
    [spreads.length, safeSpreadIdx, mobileSide, onJumpSpread, onChangeEditingSide]
  );

  const handleTurn = useCallback(
    (dir) => {
      if (isMobile) {
        turnMobilePage(dir);
        return;
      }
      const nextIdx = (safeSpreadIdx + dir + spreads.length) % spreads.length;
      startDesktopFlip(nextIdx, dir);
    },
    [isMobile, turnMobilePage, safeSpreadIdx, spreads.length, startDesktopFlip]
  );

  const handleJump = (targetIdx) => {
    if (targetIdx === safeSpreadIdx) return;
    const dir = targetIdx > safeSpreadIdx ? 1 : -1;
    if (isMobile) {
      bookSound.playPageTurn(dir);
      setMobileAnim(dir > 0 ? 'mobile-turn-next' : 'mobile-turn-prev');
      onJumpSpread(targetIdx);
      setMobileSide('left');
      onChangeEditingSide('left');
      return;
    }
    startDesktopFlip(targetIdx, dir);
  };

  // Keyboard ArrowLeft / ArrowRight page turning
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleTurn(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleTurn(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleTurn]);

  if (!book) return null;

  // Touch swipe handlers for mobile reading mode
  const handleBookTouchStart = (e) => {
    if (inEdit || e.touches.length !== 1) return;
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const handleBookTouchEnd = (e) => {
    if (inEdit || !swipeStartRef.current || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
    const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      handleTurn(dx < 0 ? 1 : -1);
    }
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    bookSound.setEnabled(next);
    if (next) bookSound.playPageTurn(1);
    onToast?.(next ? '已开启柔和翻书音效' : '已静音翻书音效');
  };

  const handleEnterEdit = () => {
    if (readOnly) return;
    setIsEditMode(true);
    setActiveTool('layout');
  };

  const handleExitEdit = () => {
    setIsEditMode(false);
    onToast?.('已退出编辑，进入沉浸式翻阅模式');
  };

  const handleToggleTool = (toolId) => {
    if (!inEdit) return;
    setActiveTool((prev) => (prev === toolId ? null : toolId));
  };

  const handleSelectPhotoCanvas = (side, idx, e) => {
    if (!inEdit) return;
    onSelectPhoto(side, idx, e);
    if (isMobile) setMobileSide(side);
    if (activeTool !== 'type' && activeTool !== 'photo') {
      setActiveTool('photo');
    }
  };

  const handleSelectStickerCanvas = (side, uid, e) => {
    if (!inEdit) return;
    onSelectSticker(side, uid, e);
    if (isMobile) setMobileSide(side);
    setActiveTool('sticker');
  };

  // Unified Mouse + Touch Dragging for Captions
  const handleStartCaptionDrag = (e, side, pIdx) => {
    if (!inEdit) return;
    e.stopPropagation();
    const ph = currentSpread[side]?.photos?.[pIdx];
    if (!ph) return;
    const start = getPoint(e);
    const origX = ph.cx || 0;
    const origY = ph.cy || 0;

    const onMove = (ev) => {
      if (ev.cancelable) ev.preventDefault();
      const pt = getPoint(ev);
      const nx = Math.max(-85, Math.min(85, origX + pt.x - start.x));
      const ny = Math.max(-85, Math.min(85, origY + pt.y - start.y));
      onDragCaption(side, pIdx, nx, ny);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      dragCleanupRef.current = null;
    };
    if (dragCleanupRef.current) dragCleanupRef.current();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    dragCleanupRef.current = onUp;
  };

  // Unified Mouse + Touch Dragging for Stickers
  const handleStartStickerDrag = (e, side, uid) => {
    if (!inEdit) return;
    e.stopPropagation();
    onSelectSticker(side, uid, e);
    if (activeTool !== 'sticker') setActiveTool('sticker');

    const pageEl = side === 'left' ? leftPageRef.current : rightPageRef.current;
    const rect = pageEl?.getBoundingClientRect();
    const st = (currentSpread[side]?.stickers || []).find((s) => s.uid === uid);
    if (!rect || !st) return;

    const start = getPoint(e);
    const origX = st.x ?? 50;
    const origY = st.y ?? 50;

    const onMove = (ev) => {
      if (ev.cancelable) ev.preventDefault();
      const pt = getPoint(ev);
      const dxPct = ((pt.x - start.x) / rect.width) * 100;
      const dyPct = ((pt.y - start.y) / rect.height) * 100;
      const nx = Math.max(4, Math.min(96, origX + dxPct));
      const ny = Math.max(4, Math.min(96, origY + dyPct));
      onMoveSticker(side, uid, Number(nx.toFixed(1)), Number(ny.toFixed(1)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      dragCleanupRef.current = null;
    };
    if (dragCleanupRef.current) dragCleanupRef.current();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    dragCleanupRef.current = onUp;
  };

  // Compute exact pages for static base + 3D double-sided turning leaf
  const fromSpread = flipState ? spreads[flipState.fromIdx] : currentSpread;
  const toSpread = flipState ? spreads[flipState.toIdx] : currentSpread;

  const baseLeftSpread = flipState ? (flipState.dir > 0 ? fromSpread : toSpread) : currentSpread;
  const baseLeftIdx = flipState ? (flipState.dir > 0 ? flipState.fromIdx : flipState.toIdx) : safeSpreadIdx;

  const baseRightSpread = flipState ? (flipState.dir > 0 ? toSpread : fromSpread) : currentSpread;
  const baseRightIdx = flipState ? (flipState.dir > 0 ? flipState.toIdx : flipState.fromIdx) : safeSpreadIdx;

  const hasSelectedPhoto =
    inEdit && !selectedStickerId && activePage && !activePage.empty && activePage.photos?.length > 0;

  const currentMobilePageNum = safeSpreadIdx * 2 + (mobileSide === 'right' ? 2 : 1);

  return (
    <div
      className={`h-[calc(100dvh-52px)] w-full flex flex-col overflow-hidden select-none ${
        darkStudio ? 'text-zinc-100' : 'text-zinc-900'
      }`}
    >
      {/* 1. CLEAN STUDIO SUB-BAR */}
      <div
        className={`h-11 px-3 sm:px-4 border-b shrink-0 flex items-center justify-between gap-2 backdrop-blur-md transition ${
          darkStudio
            ? 'bg-[#211e1b]/85 border-[#38332c] text-[#ede7dc]'
            : 'bg-[#faf8f4]/85 border-[#e5dfd3] text-[#352f28]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              bookSound.playCoverMotion(false);
              onCloseToCover();
            }}
            className={`px-2 sm:px-2.5 py-1 rounded-md border text-[11px] sm:text-xs whitespace-nowrap transition ${
              darkStudio
                ? 'border-[#3e3831] bg-[#2a2622] hover:border-[#63594d] text-[#e5dfd4]'
                : 'border-[#dfd8cb] bg-[#fffdf9]/85 hover:border-[#bfb4a2] hover:bg-[#fffdf9] text-[#595147]'
            }`}
          >
            ← 封面
          </button>
          <span className="hidden sm:inline f-serif text-xs font-bold tracking-wider truncate max-w-[160px]">
            {book.title}
          </span>
          <span className="f-mono text-[10px] opacity-55 whitespace-nowrap">
            {isMobile
              ? `P.${String(currentMobilePageNum).padStart(2, '0')} / ${String(spreads.length * 2).padStart(2, '0')}`
              : `P.${String(safeSpreadIdx * 2 + 1).padStart(2, '0')}–${String(safeSpreadIdx * 2 + 2).padStart(2, '0')} / ${String(spreads.length * 2).padStart(2, '0')}`}
          </span>
          {inEdit && (
            <span className="hidden lg:inline text-[10px] f-mono opacity-45 whitespace-nowrap">
              {saveStatus === 'saving' ? 'SAVING...' : saveStatus === 'saved' ? '✓ SAVED' : ''}
            </span>
          )}
        </div>

        {/* Center subtle status label in Immersive Reading Mode */}
        {!inEdit && (
          <div className="hidden md:flex items-center gap-2 text-[10px] f-mono tracking-[0.2em] opacity-45">
            <span>{readOnly ? 'FRIEND ARCHIVE · IMMERSIVE VIEW' : 'IMMERSIVE READING MODE'}</span>
          </div>
        )}

        {/* Right: All Editing Actions (Undo/Redo, Crop) + Sound + Edit/Done + Export unified on Right */}
        <div className="flex items-center gap-1.5 shrink-0">
          {inEdit && (
            <>
              {hasSelectedPhoto && (
                <button
                  type="button"
                  onClick={onOpenCropModal}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium transition ${
                    darkStudio
                      ? 'border-[#4a433b] bg-[#302c27] hover:border-[#6e6457] text-[#f2ece1]'
                      : 'ui-sel-light hover:bg-[#faf6ee]'
                  }`}
                >
                  <Scissors className="w-3 h-3" />
                  <span className="hidden sm:inline">裁剪第 {selectedPhotoIdx + 1} 张</span>
                  <span className="sm:hidden">裁剪</span>
                </button>
              )}

              <div
                className={`flex items-center rounded-md border p-0.5 ${
                  darkStudio ? 'border-[#3d3730] bg-[#292521]' : 'border-[#e3dcd0] bg-[#f4f0e8]'
                }`}
              >
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!canUndo}
                  title="撤销"
                  className="p-1 rounded hover:bg-black/5 disabled:opacity-30"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onRedo}
                  disabled={!canRedo}
                  title="重做"
                  className="p-1 rounded hover:bg-black/5 disabled:opacity-30"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={handleToggleSound}
            title={soundOn ? '关闭翻书音效' : '开启翻书音效'}
            className={`p-1.5 rounded-md border transition ${
              darkStudio
                ? 'border-[#3e3831] bg-[#2a2622] text-[#e5dfd4] hover:border-[#63594d]'
                : 'border-[#dfd8cb] bg-[#fffdf9]/85 text-[#5c5348] hover:border-[#bfb4a2] hover:bg-[#fffdf9]'
            }`}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-45" />}
          </button>

          {!readOnly && (
            <button
              type="button"
              onClick={inEdit ? handleExitEdit : handleEnterEdit}
              className={`px-2.5 sm:px-3 py-1 rounded-md text-[11px] inline-flex items-center gap-1 transition ${
                inEdit
                  ? darkStudio
                    ? 'ui-cta-dark'
                    : 'ui-cta-light'
                  : darkStudio
                  ? 'border border-[#4e463e] bg-[#312c27] text-[#f4efe6] hover:border-[#736758]'
                  : 'ui-sel-light hover:bg-[#faf6ee]'
              }`}
            >
              {inEdit ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3 h-3" />}
              <span>{inEdit ? '完成' : '编辑'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenExportModal}
            className={`px-2 sm:px-2.5 py-1 rounded-md border text-[11px] inline-flex items-center gap-1 transition ${
              darkStudio
                ? 'border-[#3e3831] bg-[#2a2622] text-[#e5dfd4] hover:border-[#63594d]'
                : 'border-[#dfd8cb] bg-[#fffdf9]/85 text-[#5c5348] hover:border-[#bfb4a2] hover:bg-[#fffdf9]'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">导出</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN AREA: Book Canvas on Left/Center + Right-Docked Studio Drawer & Icon Rail (Desktop), or Mobile Bottom Sheet */}
      <div className={`flex-1 min-h-0 flex ${isMobile ? 'flex-col' : 'flex-row'} overflow-hidden`}>
        {/* MAIN BOOK CANVAS STAGE */}
        <main
          onTouchStart={handleBookTouchStart}
          onTouchEnd={handleBookTouchEnd}
          className="flex-1 min-w-0 min-h-0 flex flex-col items-center justify-center p-3 sm:p-6 overflow-hidden relative"
        >
          {/* Floating Left/Right Page-Turn Arrows in Immersive Reading Mode (Desktop) */}
          {!inEdit && !isMobile && spreads.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => handleTurn(-1)}
                title="翻上一页 (←)"
                className={`flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center border backdrop-blur-md transition ${
                  darkStudio
                    ? 'bg-[#2a2520]/80 border-[#4a4239] text-[#ede7dc] hover:bg-[#38322b]'
                    : 'bg-[#fffdf9]/85 border-[#dfd7c9] text-[#574f45] hover:bg-[#fffdf9] hover:border-[#c3b8a5] shadow-[0_6px_16px_-4px_rgba(62,52,38,0.16)]'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleTurn(1)}
                title="翻下一页 (→)"
                className={`flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center border backdrop-blur-md transition ${
                  darkStudio
                    ? 'bg-[#2a2520]/80 border-[#4a4239] text-[#ede7dc] hover:bg-[#38322b]'
                    : 'bg-[#fffdf9]/85 border-[#dfd7c9] text-[#574f45] hover:bg-[#fffdf9] hover:border-[#c3b8a5] shadow-[0_6px_16px_-4px_rgba(62,52,38,0.16)]'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Desktop Edit Side Indicator Pills */}
          {inEdit && !isMobile && (
            <div className="w-full max-w-[840px] flex items-center justify-between mb-2 px-1 shrink-0">
              <button
                type="button"
                onClick={() => onChangeEditingSide('left')}
                className={`px-2.5 py-0.5 rounded-md text-[10.5px] f-mono tracking-wider border transition ${
                  activeSide === 'left'
                    ? darkStudio
                      ? 'ui-sel-dark'
                      : 'ui-sel-light'
                    : darkStudio
                    ? 'border-[#3b352e] bg-[#26221e]/70 text-[#9c9284] hover:text-[#e8e1d5]'
                    : 'border-[#e0d9cc] bg-[#f4f0e8]/80 text-[#7d7468] hover:text-[#352f28]'
                }`}
              >
                LEFT · P.{String(safeSpreadIdx * 2 + 1).padStart(2, '0')}
                {activeSide === 'left' ? ' ●' : ''}
              </button>

              <span className="hidden lg:inline text-[10px] f-mono tracking-[0.18em] opacity-45">
                210 × 280 MM · REAL-TIME PRINT VIEW
              </span>

              <button
                type="button"
                onClick={() => onChangeEditingSide('right')}
                className={`px-2.5 py-0.5 rounded-md text-[10.5px] f-mono tracking-wider border transition ${
                  activeSide === 'right'
                    ? darkStudio
                      ? 'ui-sel-dark'
                      : 'ui-sel-light'
                    : darkStudio
                    ? 'border-[#3b352e] bg-[#26221e]/70 text-[#9c9284] hover:text-[#e8e1d5]'
                    : 'border-[#e0d9cc] bg-[#f4f0e8]/80 text-[#7d7468] hover:text-[#352f28]'
                }`}
              >
                RIGHT · P.{String(safeSpreadIdx * 2 + 2).padStart(2, '0')}
                {activeSide === 'right' ? ' ●' : ''}
              </button>
            </div>
          )}

          {/* ================= MOBILE SINGLE-PAGE PHYSICAL VIEW (< 768px) ================= */}
          {isMobile ? (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <div
                className={`book-scene relative flex items-center justify-center ${mobileAnim}`}
                style={{
                  width: inEdit && activeTool
                    ? 'min(92vw, calc((100dvh - 150px - 38dvh) * 0.72))'
                    : 'min(90vw, 410px, calc((100dvh - 180px) * 0.72))'
                }}
              >
                <div
                  className={`relative w-full rounded-[5px] p-[7px] pb-[10px] ${
                    darkStudio ? 'hardcover-board-dark' : 'hardcover-board'
                  }`}
                >
                  <div className="pointer-events-none absolute top-[8px] bottom-[9px] right-[2px] w-[5px] rounded-r-[1px] paper-stack-right z-20" />
                  <div
                    ref={spreadRef}
                    className="relative rounded-[2px] overflow-hidden bg-white shadow-[0_8px_20px_rgba(12,14,18,0.2)]"
                  >
                    <div ref={mobileSide === 'left' ? leftPageRef : rightPageRef}>
                      <PageRenderer
                        page={currentSpread?.[mobileSide]}
                        side={mobileSide}
                        pageNum={currentMobilePageNum}
                        isEditing={inEdit}
                        selectedPhotoIdx={selectedPhotoIdx}
                        selectedStickerId={selectedStickerId}
                        readOnly={!inEdit}
                        exportMode={!inEdit}
                        onOpenUpload={onOpenUploadModal}
                        onSelectPhoto={handleSelectPhotoCanvas}
                        onStartCaptionDrag={handleStartCaptionDrag}
                        onSelectSticker={handleSelectStickerCanvas}
                        onStartStickerDrag={handleStartStickerDrag}
                        onDeleteSticker={onDeleteSticker}
                        onDropSticker={onDropSticker}
                        onPageClick={() => {}}
                      />
                    </div>
                  </div>
                </div>
              </div>
              {!inEdit && (
                <div className="mt-2.5 text-[10px] f-mono tracking-[0.16em] opacity-55">
                  ← 左右滑动书页翻阅 →
                </div>
              )}
            </div>
          ) : (
            /* ================= DESKTOP DUAL-PAGE 3D HARDCOVER SPREAD (>= 768px) ================= */
            <div
              className="book-scene relative flex items-center justify-center"
              style={{
                width: inEdit
                  ? 'min(100%, 840px, calc((100vh - 204px) * 1.46))'
                  : 'min(90%, 940px, calc((100vh - 172px) * 1.46))'
              }}
            >
              <div
                className={`open-pop relative w-full rounded-[5px] p-[9px] sm:p-[11px] pb-[12px] sm:pb-[14px] ${
                  darkStudio ? 'hardcover-board-dark' : 'hardcover-board'
                }`}
              >
                {/* Stepped Multi-Sheet Paper Edges */}
                <div className="pointer-events-none absolute top-[10px] bottom-[11px] left-[3px] w-[7px] rounded-l-[1px] paper-stack-left z-20" />
                <div className="pointer-events-none absolute top-[10px] bottom-[11px] right-[3px] w-[7px] rounded-r-[1px] paper-stack-right z-20" />
                <div className="pointer-events-none absolute left-[9px] right-[9px] bottom-[6px] h-[5px] rounded-b-[1px] paper-stack-bottom z-20" />

                {/* 3D Spread Container with True Double-Sided Turning Leaf! */}
                <div
                  ref={spreadRef}
                  className="relative grid grid-cols-2 rounded-[2px] bg-white shadow-[0_6px_18px_rgba(12,14,18,0.18)]"
                  style={{ perspective: '2400px', transformStyle: 'preserve-3d' }}
                >
                  {/* Natural Optical Center Spine Shadow + Specular Arch Highlight */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[18%] z-30 spread-gutter-optical" />
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[20%] z-30 spread-gutter-specular" />
                  <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-10 h-3 z-30 spine-notch-top" />
                  <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-3 z-30 spine-notch-bottom" />

                  {/* Base Left Page */}
                  <div ref={leftPageRef} className="overflow-hidden">
                    <PageRenderer
                      page={baseLeftSpread?.left}
                      side="left"
                      pageNum={baseLeftIdx * 2 + 1}
                      isEditing={inEdit && !flipState && activeSide === 'left'}
                      selectedPhotoIdx={selectedPhotoIdx}
                      selectedStickerId={selectedStickerId}
                      readOnly={!inEdit || Boolean(flipState)}
                      exportMode={!inEdit || Boolean(flipState)}
                      onOpenUpload={onOpenUploadModal}
                      onSelectPhoto={handleSelectPhotoCanvas}
                      onStartCaptionDrag={handleStartCaptionDrag}
                      onSelectSticker={handleSelectStickerCanvas}
                      onStartStickerDrag={handleStartStickerDrag}
                      onDeleteSticker={onDeleteSticker}
                      onDropSticker={onDropSticker}
                      onPageClick={(s) => inEdit && onChangeEditingSide(s)}
                    />
                  </div>

                  {/* Base Right Page */}
                  <div ref={rightPageRef} className="overflow-hidden">
                    <PageRenderer
                      page={baseRightSpread?.right}
                      side="right"
                      pageNum={baseRightIdx * 2 + 2}
                      isEditing={inEdit && !flipState && activeSide === 'right'}
                      selectedPhotoIdx={selectedPhotoIdx}
                      selectedStickerId={selectedStickerId}
                      readOnly={!inEdit || Boolean(flipState)}
                      exportMode={!inEdit || Boolean(flipState)}
                      onOpenUpload={onOpenUploadModal}
                      onSelectPhoto={handleSelectPhotoCanvas}
                      onStartCaptionDrag={handleStartCaptionDrag}
                      onSelectSticker={handleSelectStickerCanvas}
                      onStartStickerDrag={handleStartStickerDrag}
                      onDeleteSticker={onDeleteSticker}
                      onDropSticker={onDropSticker}
                      onPageClick={(s) => inEdit && onChangeEditingSide(s)}
                    />
                  </div>

                  {/* TRUE DOUBLE-SIDED 3D TURNING PAGE LEAF (Actual Old Front -> Actual New Back!) */}
                  {flipState && (
                    <div
                      className={`flip-leaf-3d ${
                        flipState.dir > 0 ? 'flip-leaf-next' : 'flip-leaf-prev'
                      } ${flipState.turning ? 'is-turning' : ''}`}
                    >
                      {/* Front Side of Turning Sheet */}
                      <div className="flip-face flip-face-front">
                        <PageRenderer
                          page={flipState.dir > 0 ? fromSpread?.right : fromSpread?.left}
                          side={flipState.dir > 0 ? 'right' : 'left'}
                          pageNum={
                            flipState.dir > 0
                              ? flipState.fromIdx * 2 + 2
                              : flipState.fromIdx * 2 + 1
                          }
                          readOnly
                          exportMode
                        />
                        <div className="flip-shadow-front" />
                      </div>

                      {/* Back Side of Turning Sheet (Revealed past 90 deg!) */}
                      <div
                        className={`flip-face ${
                          flipState.dir > 0 ? 'flip-face-back-next' : 'flip-face-back-prev'
                        }`}
                      >
                        <PageRenderer
                          page={flipState.dir > 0 ? toSpread?.left : toSpread?.right}
                          side={flipState.dir > 0 ? 'left' : 'right'}
                          pageNum={
                            flipState.dir > 0
                              ? flipState.toIdx * 2 + 1
                              : flipState.toIdx * 2 + 2
                          }
                          readOnly
                          exportMode
                        />
                        <div className="flip-shadow-back" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* DESKTOP Right-Docked Studio Drawer + Harmonious Warm Linen Icon Rail */}
        {inEdit && !isMobile && (
          <>
            <StudioDrawer
              activeTool={activeTool}
              darkStudio={darkStudio}
              editingSide={activeSide}
              page={activePage}
              selectedPhotoIdx={selectedPhotoIdx}
              selectedStickerId={selectedStickerId}
              onChangeSide={(s) => onChangeEditingSide(s)}
              onCloseDrawer={() => setActiveTool(null)}
              onSelectPhotoIdx={onSelectPhotoIdx}
              onOpenUploadModal={onOpenUploadModal}
              onOpenCropModal={onOpenCropModal}
              onApplyTemplate={onApplyTemplate}
              onSetPageBg={onSetPageBg}
              onSetPageDepth={onSetPageDepth}
              onSetPageAccent={onSetPageAccent}
              onUpdatePhoto={onUpdatePhoto}
              onResetCaptionPos={onResetCaptionPos}
              onAddSticker={onAddSticker}
              onUpdateSticker={onUpdateSticker}
              onDeleteSticker={onDeleteSticker}
              onToast={onToast}
            />

            <nav
              className={`w-[60px] shrink-0 flex flex-col items-center py-3 gap-1.5 border-l z-30 transition-colors ${
                darkStudio
                  ? 'bg-[#1c1916] text-[#9e9588] border-[#332e28]'
                  : 'bg-[#ede8df] text-[#7a7165] border-[#dfd8cb]'
              }`}
            >
              {RAIL_ITEMS.map((item) => {
                const Icon = item.icon;
                const isAct = activeTool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleTool(item.id)}
                    className={`w-11 py-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition ${
                      isAct
                        ? darkStudio
                          ? 'ui-sel-dark'
                          : 'ui-sel-light'
                        : darkStudio
                        ? 'border-transparent text-[#9e9588] hover:text-[#ebe4d9] hover:bg-[#2a2520]'
                        : 'border-transparent text-[#7a7165] hover:text-[#332c25] hover:bg-[#f7f4ee]/80'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] tracking-wider leading-none">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </>
        )}

        {/* MOBILE Bottom Sheet Drawer + Bottom Icon Dock (Edit Mode on < 768px) */}
        {inEdit && isMobile && (
          <div className="shrink-0 flex flex-col z-40">
            {activeTool && (
              <div className="h-[38dvh] w-full overflow-hidden border-t border-zinc-300/60 shadow-2xl">
                <StudioDrawer
                  mobileSheet
                  activeTool={activeTool}
                  darkStudio={darkStudio}
                  editingSide={activeSide}
                  page={activePage}
                  selectedPhotoIdx={selectedPhotoIdx}
                  selectedStickerId={selectedStickerId}
                  onChangeSide={(s) => {
                    setMobileSide(s);
                    onChangeEditingSide(s);
                  }}
                  onCloseDrawer={() => setActiveTool(null)}
                  onSelectPhotoIdx={onSelectPhotoIdx}
                  onOpenUploadModal={onOpenUploadModal}
                  onOpenCropModal={onOpenCropModal}
                  onApplyTemplate={onApplyTemplate}
                  onSetPageBg={onSetPageBg}
                  onSetPageDepth={onSetPageDepth}
                  onSetPageAccent={onSetPageAccent}
                  onUpdatePhoto={onUpdatePhoto}
                  onResetCaptionPos={onResetCaptionPos}
                  onAddSticker={onAddSticker}
                  onUpdateSticker={onUpdateSticker}
                  onDeleteSticker={onDeleteSticker}
                  onToast={onToast}
                />
              </div>
            )}

            <nav
              className={`h-12 grid grid-cols-5 border-t px-1.5 py-1 gap-1 ${
                darkStudio
                  ? 'bg-[#1c1916] text-[#9e9588] border-[#332e28]'
                  : 'bg-[#ede8df] text-[#7a7165] border-[#dfd8cb]'
              }`}
            >
              {RAIL_ITEMS.map((item) => {
                const Icon = item.icon;
                const isAct = activeTool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleTool(item.id)}
                    className={`rounded-lg border flex flex-col items-center justify-center gap-0.5 text-[10px] transition ${
                      isAct
                        ? darkStudio
                          ? 'ui-sel-dark'
                          : 'ui-sel-light'
                        : 'border-transparent opacity-80'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* 3. MINIMAL BOTTOM NAVIGATOR (Hidden on Mobile when Bottom Edit Dock is open to save vertical room) */}
      {!(inEdit && isMobile) && (
        <footer
          className={`h-11 px-3 sm:px-4 border-t shrink-0 flex items-center justify-between gap-2 backdrop-blur-md ${
            darkStudio
              ? 'bg-[#211e1b]/85 border-[#38332c] text-[#e5dfd4]'
              : 'bg-[#faf8f4]/85 border-[#e5dfd3] text-[#595147]'
          }`}
        >
          <div className="text-[10px] f-mono tracking-[0.14em] opacity-55 hidden md:block">
            {inEdit
              ? '点选照片裁剪/调字 · 拖拽贴纸到书页'
              : '← / → 方向键自然翻页 · 点击右上角「编辑」进入排版'}
          </div>

          <div className="flex items-center gap-1.5 mx-auto md:mx-0">
            <button
              type="button"
              onClick={() => handleTurn(-1)}
              className={`p-1.5 rounded-md border transition ${
                darkStudio
                  ? 'border-[#3e3831] bg-[#2a2622] hover:border-[#63594d]'
                  : 'border-[#dfd8cb] bg-[#fffdf9]/80 hover:border-[#bfb4a2] hover:bg-[#fffdf9]'
              }`}
              title="上一页"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1 overflow-x-auto max-w-[210px] sm:max-w-[380px] py-0.5 px-0.5">
              {spreads.map((sp, i) => {
                const hasContent = !(sp.left?.empty && sp.right?.empty);
                const isCur = i === safeSpreadIdx;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleJump(i)}
                    className={`px-2 sm:px-2.5 py-0.5 rounded-md text-[10.5px] f-mono border transition shrink-0 ${
                      isCur
                        ? darkStudio
                          ? 'ui-sel-dark'
                          : 'ui-sel-light'
                        : darkStudio
                        ? 'border-[#38322b] bg-[#26221e]/80 text-[#9c9284] hover:border-[#554c42]'
                        : 'border-[#e4ddd1] bg-[#f4f0e8]/75 text-[#7a7165] hover:border-[#cdc4b5] hover:text-[#352f28]'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                    {!hasContent && <span className="opacity-45 ml-0.5">·</span>}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleTurn(1)}
              className={`p-1.5 rounded-md border transition ${
                darkStudio
                  ? 'border-[#3e3831] bg-[#2a2622] hover:border-[#63594d]'
                  : 'border-[#dfd8cb] bg-[#fffdf9]/80 hover:border-[#bfb4a2] hover:bg-[#fffdf9]'
              }`}
              title="下一页"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {inEdit ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  bookSound.playPageTurn(1);
                  onAppendSpread();
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] inline-flex items-center gap-1 transition ${
                  darkStudio ? 'ui-cta-dark' : 'ui-cta-light'
                }`}
              >
                <Plus className="w-3 h-3" />
                <span>新跨页</span>
              </button>
              {spreads.length > 1 && (
                <button
                  type="button"
                  onClick={onDeleteSpread}
                  title="删除当前跨页"
                  className="p-1.5 rounded-md border border-transparent text-[#8c8275] hover:text-red-500 hover:border-red-500/30 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div className="w-10 hidden md:block" />
          )}
        </footer>
      )}
    </div>
  );
}
