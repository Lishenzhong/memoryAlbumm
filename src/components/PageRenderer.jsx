import React, { useState, useRef } from 'react';
import { X } from 'lucide-react';
import {
  TEMPLATES,
  GRADIENT_PRESETS,
  TEXTURE_PRESETS,
  getTemplatesForCount,
  normalizeCaptionTheme
} from '../data/presets';
import { applyColorDepth, isColorDark, resolvePhotoSrc } from '../utils/colorAnalyzer';
import PageAccentOverlay from './PageAccentOverlay';
import StickerLayer from './StickerLayer';

const GRID_COLS = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4'
};

export function computePageBackground(page, tpl) {
  if (
    tpl.id === 'full-bleed' ||
    tpl.id === 'darkroom-poster' ||
    tpl.id === 'lazy-film-bleed' ||
    tpl.id === 'lazy-couple-bleed'
  ) {
    return { cssBg: '#121316', extraCls: '', dark: true, filter: undefined };
  }
  if (tpl.id === 'lazy-swiss-bleed' || tpl.id === 'lazy-y2k-bleed') {
    return { cssBg: '#16171a', extraCls: '', dark: true, filter: undefined };
  }
  const t = page.bgType || (page.bgHex && page.bgHex !== '#FFFFFF' ? 'solid' : 'white');
  if (t === 'none' || t === 'white') return { cssBg: '#FFFFFF', extraCls: '', dark: false, filter: undefined };
  if (t === 'gradient') {
    const g = GRADIENT_PRESETS.find((x) => x.id === page.bgValue) || GRADIENT_PRESETS[0];
    const depth = page.bgDepth || 0;
    const filter =
      depth !== 0
        ? `saturate(${(1 + depth * 0.015).toFixed(2)}) brightness(${(1 - depth * 0.004).toFixed(2)})`
        : undefined;
    return { cssBg: g.css, extraCls: '', dark: g.dark, filter };
  }
  if (t === 'texture') {
    const tx = TEXTURE_PRESETS.find((x) => x.id === page.bgValue) || TEXTURE_PRESETS[0];
    return { cssBg: '', extraCls: tx.cls, dark: tx.dark, filter: undefined };
  }
  const hex = page.bgHex || page.bgValue || '#F7F5F0';
  const depth = page.bgDepth || 0;
  return { cssBg: applyColorDepth(hex, depth), extraCls: '', dark: isColorDark(hex, depth), filter: undefined };
}

export default function PageRenderer({
  page,
  side,
  pageNum,
  isEditing = false,
  selectedPhotoIdx = 0,
  selectedStickerId = null,
  readOnly = false,
  exportMode = false,
  onOpenUpload,
  onSelectPhoto,
  onDeletePhoto,
  onStartCaptionDrag,
  onSelectSticker,
  onStartStickerDrag,
  onDeleteSticker,
  onDropSticker,
  onPageClick
}) {
  const [stickerDragOver, setStickerDragOver] = useState(false);
  const pageContainerRef = useRef(null);

  const showInteractive = !readOnly && !exportMode;
  const activeEditing = isEditing && showInteractive;

  const handleDragOver = (e) => {
    if (!showInteractive) return;
    if (
      e.dataTransfer.types.includes('application/x-memoryalbumm-sticker') ||
      e.dataTransfer.types.includes('application/x-flipzine-sticker')
    ) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!stickerDragOver) setStickerDragOver(true);
    }
  };

  const handleDragLeave = () => {
    if (stickerDragOver) setStickerDragOver(false);
  };

  const handleDrop = (e) => {
    setStickerDragOver(false);
    if (!showInteractive) return;
    const stickerId =
      e.dataTransfer.getData('application/x-memoryalbumm-sticker') ||
      e.dataTransfer.getData('application/x-flipzine-sticker');
    if (!stickerId) return;
    e.preventDefault();
    const rect = pageContainerRef.current?.getBoundingClientRect();
    let x = 50;
    let y = 50;
    if (rect && rect.width > 0 && rect.height > 0) {
      x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
      y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    }
    onDropSticker?.(side, stickerId, Number(x.toFixed(1)), Number(y.toFixed(1)));
  };

  // Empty page
  if (!page || page.empty || !page.photos || !page.photos.length) {
    return (
      <div
        ref={pageContainerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => showInteractive && onPageClick?.(side)}
        className={`relative aspect-[3/4.1] overflow-hidden ${!exportMode && side === 'left' ? 'border-b md:border-b-0 border-[#e6dfd3]' : ''} ${
          stickerDragOver ? 'ring-2 ring-inset ring-[#a99b86]' : ''
        }`}
        style={{ background: '#FAF9F6' }}
      >
        <StickerLayer
          stickers={page?.stickers || []}
          side={side}
          activeEditing={activeEditing}
          selectedStickerId={selectedStickerId}
          readOnly={readOnly}
          exportMode={exportMode}
          layerFilter="back"
          onSelectSticker={onSelectSticker}
          onStartStickerDrag={onStartStickerDrag}
          onDeleteSticker={onDeleteSticker}
        />

        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center">
          {showInteractive ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenUpload?.(side);
              }}
              className="group flex flex-col items-center gap-3 px-6 py-7 rounded-[3px] border border-dashed border-[#181715]/20 hover:border-[#181715] hover:bg-white transition"
            >
              <span className="w-11 h-11 rounded-[2px] bg-[#181715] text-[#faf8f4] text-2xl font-light flex items-center justify-center group-hover:scale-105 transition">
                +
              </span>
              <div className="space-y-1">
                <div className="text-xs font-semibold tracking-wider text-[#181715]">添加本页照片（1～7 张）</div>
                <div className="text-[10px] f-mono tracking-[0.14em] text-[#78746c]">
                  UPLOAD · CROP · 78 EDITORIAL LAYOUTS
                </div>
              </div>
            </button>
          ) : !exportMode ? (
            <span className="text-[10px] f-mono tracking-[0.2em] text-zinc-300">BLANK PAGE</span>
          ) : null}
          <span
            className={`absolute bottom-2.5 ${side === 'left' ? 'left-3.5' : 'right-3.5'} text-[9px] f-mono text-zinc-300`}
          >
            {String(pageNum).padStart(2, '0')}
          </span>
        </div>

        <StickerLayer
          stickers={page?.stickers || []}
          side={side}
          activeEditing={activeEditing}
          selectedStickerId={selectedStickerId}
          readOnly={readOnly}
          exportMode={exportMode}
          layerFilter="front"
          onSelectSticker={onSelectSticker}
          onStartStickerDrag={onStartStickerDrag}
          onDeleteSticker={onDeleteSticker}
        />
      </div>
    );
  }

  const ps = page.photos;
  const tpl = TEMPLATES.find((t) => t.id === page.templateId) || getTemplatesForCount(ps.length)[0] || TEMPLATES[0];
  const bgInfo = computePageBackground(page, tpl);
  const dark = bgInfo.dark;
  const ink = dark ? '#f5f4f0' : '#18181b';
  const b45 = dark ? 'border-white/45' : 'border-zinc-900/45';
  const b25 = dark ? 'border-white/25' : 'border-zinc-900/25';
  const b20 = dark ? 'border-white/20' : 'border-zinc-900/20';
  const b15 = dark ? 'border-white/15' : 'border-zinc-900/15';
  const accentId = page.accent ?? tpl.defaultAccent;

  // TOP-LAYER EDITORIAL CAPTION (z-40) — 13 Rich Patterned Memos, Trendy Bubbles, Tickets & Editorial Cards!
  const renderCaption = (ph, darkPage, pIdx) => {
    if (!ph || !ph.caption || !ph.caption.trim()) return null;
    const fCls = `f-${ph.cfont || 'serif'}`;
    const hasCustomColor = Boolean(ph.ccolor && ph.ccolor !== 'auto');
    const txtCol = hasCustomColor ? ph.ccolor : darkPage ? '#f5f4f0' : '#18181b';
    const lightCardInk = hasCustomColor && ph.ccolor.toLowerCase() !== '#ffffff' ? ph.ccolor : '#18181b';
    const isEditingThis = activeEditing && selectedPhotoIdx === pIdx && !selectedStickerId;
    const dragCls = activeEditing ? 'cursor-grab active:cursor-grabbing' : '';
    const th = normalizeCaptionTheme(ph.ctheme);

    let pillCls = '';
    let color = txtCol;
    let content = ph.caption;

    if (th === 'memo-grid') {
      pillCls = 'cap-memo-grid';
      color = lightCardInk;
      content = (
        <>
          <div className="flex items-center justify-between gap-2 pb-1 mb-1 border-b border-zinc-900/10 text-[7.5px] f-mono opacity-60">
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c9352b] inline-block" />
              MEMO 0{pIdx + 1}
            </span>
            <span>✦</span>
          </div>
          <div>{ph.caption}</div>
        </>
      );
    } else if (th === 'memo-torn') {
      pillCls = 'cap-memo-torn';
      color = lightCardInk;
      content = (
        <>
          <div
            className="mx-auto mb-1 w-9 h-2 -mt-1.5 opacity-75"
            style={{ background: 'rgba(216, 206, 186, 0.85)', transform: 'rotate(-2deg)' }}
          />
          <div>{ph.caption}</div>
        </>
      );
    } else if (th === 'memo-clip') {
      pillCls = 'cap-memo-clip';
      color = lightCardInk;
      content = (
        <>
          <div className="flex items-center justify-between gap-2 text-[7.5px] f-mono opacity-55 mb-0.5">
            <span>📎 NOTE // 0{pIdx + 1}</span>
            <span>2026</span>
          </div>
          <div>{ph.caption}</div>
        </>
      );
    } else if (th === 'bubble-popeye') {
      pillCls = 'cap-bubble-popeye';
      color = lightCardInk;
      content = (
        <>
          <span className="f-mono text-[8px] font-bold tracking-[0.14em] mr-1 opacity-55">“</span>
          <span>{ph.caption}</span>
          <span className="f-mono text-[8px] font-bold tracking-[0.14em] ml-1 opacity-55">”</span>
        </>
      );
    } else if (th === 'bubble-cloud') {
      pillCls = 'cap-bubble-cloud';
      color = lightCardInk;
      content = (
        <>
          <span className="text-[8px] opacity-45 mr-1">✦</span>
          <span>{ph.caption}</span>
          <span className="text-[8px] opacity-45 ml-1">✦</span>
        </>
      );
    } else if (th === 'bubble-retro') {
      pillCls = 'cap-bubble-retro';
      color = lightCardInk;
      content = (
        <div>
          <div className="bg-zinc-900 text-[#f5f4f0] px-2 py-0.5 flex items-center justify-between gap-3 text-[7px] f-mono">
            <span>NOTE_0{pIdx + 1}.TXT</span>
            <span className="tracking-widest opacity-75">▪ ▪ ×</span>
          </div>
          <div className="px-2.5 py-1.5">{ph.caption}</div>
        </div>
      );
    } else if (th === 'bubble-glass') {
      pillCls = 'cap-bubble-glass';
      color = lightCardInk;
      content = ph.caption;
    } else if (th === 'ticket-stub') {
      pillCls = 'cap-ticket-stub';
      color = lightCardInk;
      content = (
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 border-b border-dashed border-zinc-900/25 pb-0.5 text-[7px] f-mono opacity-60">
            <span>ADMIT ONE · NO.0{pIdx + 1}</span>
            <span>★ ARCHIVE</span>
          </div>
          <div>{ph.caption}</div>
        </div>
      );
    } else if (th === 'stamp-post') {
      pillCls = 'cap-stamp-post';
      color = lightCardInk;
      content = (
        <div className="space-y-0.5">
          <div className="flex items-center justify-between text-[7px] f-mono opacity-55">
            <span>POST // 2026</span>
            <span>≈≈◎</span>
          </div>
          <div>{ph.caption}</div>
        </div>
      );
    } else if (th === 'plaque') {
      pillCls = 'cap-plaque';
      content = (
        <>
          <span className="f-mono text-[8.5px] tracking-[0.18em] opacity-55 block mb-0.5">
            PLATE 0{pIdx + 1} — ARCHIVE
          </span>
          <span>{ph.caption}</span>
        </>
      );
    } else if (th === 'swiss-index') {
      pillCls = 'cap-swiss-index';
      color = lightCardInk;
      content = (
        <>
          <span className="f-mono text-[8px] tracking-[0.2em] opacity-55 mr-1.5">REF.0{pIdx + 1}</span>
          <span>{ph.caption}</span>
        </>
      );
    } else if (th === 'vertical-margin') {
      pillCls = 'cap-vertical-margin';
      content = ph.caption;
    } else {
      // direct-ink
      pillCls = 'cap-direct-ink';
      content = ph.caption;
    }

    return (
      <div className="caption-slot">
        <div
          onMouseDown={(e) => activeEditing && onStartCaptionDrag?.(e, side, pIdx)}
          onTouchStart={(e) => activeEditing && onStartCaptionDrag?.(e, side, pIdx)}
          onClick={(e) => showInteractive && onSelectPhoto?.(side, pIdx, e)}
          className={`caption-pill ${fCls} ${pillCls} ${dragCls} ${
            isEditingThis ? 'outline outline-1 outline-dashed outline-[#9d8e7a]' : ''
          }`}
          style={{
            transform: `translate(${ph.cx || 0}px, ${ph.cy || 0}px)`,
            fontSize: `${ph.csize || 11}px`,
            color
          }}
        >
          {content}
        </div>
      </div>
    );
  };

  // UNIFIED CLICKABLE, RESIZABLE, TILTABLE, FRAMABLE PHOTO (z-10, ALWAYS below z-40 captions!)
  const renderFramedPhoto = (ph, pIdx, aspectCls, defaultBorder = 'clean', defaultTilt = 0) => {
    if (!ph) return null;
    const sel = activeEditing && selectedPhotoIdx === pIdx && !selectedStickerId;
    const b = !ph.border || ph.border === 'default' ? defaultBorder : ph.border;
    const frameClass = b === 'clean' ? 'shadow-[0_10px_22px_-10px_rgba(15,18,24,0.18)]' : `frame-${b}`;
    const tilt = ph.tilt !== null && ph.tilt !== undefined ? ph.tilt : defaultTilt;
    const cScale = ((ph.cardScale ?? 100) / 100).toFixed(2);
    const fx = ph.focalX ?? 50;
    const fy = ph.focalY ?? 50;

    const interactiveCls = showInteractive
      ? sel
        ? 'group z-20 ring-2 ring-[#b5a690] ring-offset-2 ring-offset-[#faf8f4] shadow-[0_12px_28px_-6px_rgba(62,52,38,0.28)] cursor-pointer'
        : 'group z-10 hover:ring-1 hover:ring-[#b5a690]/60 cursor-pointer'
      : 'z-10';

    const fillFull = aspectCls === 'w-full h-full' || aspectCls.includes('h-full');

    return (
      <div
        onClick={(e) => showInteractive && onSelectPhoto?.(side, pIdx, e)}
        className={`relative ${interactiveCls} transition-all duration-200 ${
          fillFull ? 'w-full h-full' : ''
        }`}
        style={{
          transform: `rotate(${tilt}deg) scale(${cScale})`,
          transformOrigin: 'center'
        }}
      >
        <div className={`${frameClass} ${fillFull ? 'w-full h-full' : ''}`}>
          <div className={`${aspectCls} w-full overflow-hidden bg-black/5`}>
            <img
              src={resolvePhotoSrc(ph.img)}
              alt={ph.caption || `photo-${pIdx + 1}`}
              decoding="async"
              onError={(e) => {
                const el = e.currentTarget;
                if (el.dataset.retried) return;
                el.dataset.retried = '1';
                if (ph.img && ph.img.startsWith('/uploads/')) {
                  el.src = `${ph.img}${ph.img.includes('?') ? '&' : '?'}r=${Date.now()}`;
                }
              }}
              style={{ objectPosition: `${fx}% ${fy}%` }}
              className="w-full h-full object-cover block pointer-events-none select-none"
            />
          </div>
        </div>
        {showInteractive && onDeletePhoto && (
          <button
            type="button"
            title={`删除第 ${pIdx + 1} 张照片`}
            aria-label={`删除第 ${pIdx + 1} 张照片`}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDeletePhoto(side, pIdx);
            }}
            className={`absolute top-1.5 right-1.5 z-30 w-6 h-6 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white border-2 border-white flex items-center justify-center shadow-md cursor-pointer transition-opacity ${
              sel
                ? 'opacity-100 pointer-events-auto'
                : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
            }`}
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        )}
      </div>
    );
  };

  let body = null;

  // ================= 15 CLEAN WHOLE-BOOK THEME TEMPLATES (ZERO FAKE COPY) =================
  if (tpl.id === 'lazy-swiss-hero') {
    body = (
      <div className="w-full h-full p-7 flex flex-col justify-between gap-4 min-h-0" style={{ color: ink }}>
        <div className={`border-t ${b20} pt-1.5 flex items-center justify-between text-[8px] f-mono opacity-45 shrink-0`}>
          <span>{String(pageNum).padStart(2, '0')}</span>
          <span className="w-8 h-px bg-current opacity-50" />
        </div>
        <div className="w-[86%] mx-auto my-auto">
          {renderFramedPhoto(ps[0], 0, 'aspect-[4/4.6]', 'museum', 0)}
        </div>
        <div className={`border-b ${b20} pb-1.5 min-h-[14px] shrink-0`}>
          {renderCaption(ps[0], dark, 0)}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-swiss-duo') {
    const idx1 = Math.min(1, ps.length - 1);
    body = (
      <div className="w-full h-full p-6 flex flex-col justify-between gap-3 min-h-0" style={{ color: ink }}>
        <div className={`w-full h-px ${dark ? 'bg-white/20' : 'bg-zinc-900/15'} shrink-0`} />
        <div className="grid grid-cols-12 gap-3.5 items-center my-auto min-h-0">
          <div className="col-span-7 space-y-2 min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[3/4.2]', 'clean', 0)}
            {renderCaption(ps[0], dark, 0)}
          </div>
          <div className="col-span-5 space-y-2 min-w-0 pt-6">
            {renderFramedPhoto(ps[idx1], idx1, 'aspect-[4/3.6]', 'double', 0)}
            {renderCaption(ps[idx1], dark, idx1)}
          </div>
        </div>
        <div className={`w-full h-px ${dark ? 'bg-white/20' : 'bg-zinc-900/15'} shrink-0`} />
      </div>
    );
  } else if (tpl.id === 'lazy-swiss-grid') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className={`grid ${shown.length === 3 ? 'grid-cols-12' : 'grid-cols-2'} gap-3 my-auto min-h-0`}>
          {shown.length === 3 ? (
            <>
              <div className="col-span-12 space-y-1.5 min-w-0">
                {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.4]', 'clean', 0)}
                {renderCaption(shown[0], dark, 0)}
              </div>
              <div className="col-span-6 space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.3]', 'clean', 0)}
                {renderCaption(shown[1], dark, 1)}
              </div>
              <div className="col-span-6 space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-[4/3.3]', 'clean', 0)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            </>
          ) : (
            shown.map((ph, i) => (
              <div key={i} className="space-y-1 min-w-0">
                <div className="text-[7.5px] f-mono opacity-40">0{i + 1}</div>
                {renderFramedPhoto(ph, i, 'aspect-[4/3.6]', 'clean', 0)}
                {renderCaption(ph, dark, i)}
              </div>
            ))
          )}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-block') {
    const accentBars = ['#FACC15', '#FF5A5F', '#10B981', '#2563EB'];
    const barColor = accentBars[pageNum % accentBars.length];
    body = (
      <div className="relative w-full h-full p-6 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div
          className="pointer-events-none absolute top-0 inset-x-0 h-2.5"
          style={{ background: barColor }}
        />
        <div
          className="pointer-events-none absolute bottom-5 right-5 w-14 h-2.5"
          style={{ background: barColor }}
        />
        {ps.length >= 2 ? (
          <div className="space-y-3.5 my-auto min-h-0">
            <div className="w-[86%] space-y-1.5 min-w-0">
              {renderFramedPhoto(ps[0], 0, 'aspect-[16/10.5]', 'vivid', -1.5)}
              {renderCaption(ps[0], dark, 0)}
            </div>
            <div className="w-[78%] ml-auto space-y-1.5 min-w-0">
              {renderFramedPhoto(ps[1], 1, 'aspect-[16/10.2]', 'vivid', 1.5)}
              {renderCaption(ps[1], dark, 1)}
            </div>
          </div>
        ) : (
          <div className="w-[84%] mx-auto space-y-3 my-auto min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[3/3.8]', 'vivid', 0)}
            {renderCaption(ps[0], dark, 0)}
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-collage') {
    const shown = ps.slice(0, 4);
    const tilts = [-2, 2, -1.5, 1.5];
    const accentCorner = pageNum % 2 === 0 ? '#FACC15' : '#FF5A5F';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div
          className="pointer-events-none absolute left-0 top-6 bottom-6 w-2"
          style={{ background: accentCorner }}
        />
        <div className={`grid ${shown.length === 3 ? 'grid-cols-12' : 'grid-cols-2'} gap-3 pl-2 my-auto min-h-0`}>
          {shown.length === 3 ? (
            <>
              <div className="col-span-7 space-y-1.5 min-w-0">
                {renderFramedPhoto(shown[0], 0, 'aspect-[3/4.2]', 'vivid', -1.5)}
                {renderCaption(shown[0], dark, 0)}
              </div>
              <div className="col-span-5 flex flex-col justify-between gap-2.5 min-w-0">
                <div className="space-y-1 min-w-0">
                  {renderFramedPhoto(shown[1], 1, 'aspect-square', 'vivid', 2)}
                  {renderCaption(shown[1], dark, 1)}
                </div>
                <div className="space-y-1 min-w-0">
                  {renderFramedPhoto(shown[2], 2, 'aspect-square', 'vivid', -2)}
                  {renderCaption(shown[2], dark, 2)}
                </div>
              </div>
            </>
          ) : (
            shown.map((ph, i) => (
              <div key={i} className="space-y-1 min-w-0">
                {renderFramedPhoto(ph, i, 'aspect-[4/3.6]', 'vivid', tilts[i % tilts.length])}
                {renderCaption(ph, dark, i)}
              </div>
            ))
          )}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-journal-single') {
    body = (
      <div className="relative w-full h-full p-7 flex flex-col items-center justify-center gap-4 min-h-0" style={{ color: ink }}>
        {/* Tasteful hand-drawn SVG corner flourishes */}
        <svg className="pointer-events-none absolute inset-4 w-[calc(100%-32px)] h-[calc(100%-32px)] opacity-30" viewBox="0 0 320 440" preserveAspectRatio="none">
          <path d="M12 28 Q14 12 30 12 M290 12 Q306 12 308 28 M12 412 Q14 428 30 428 M290 428 Q306 428 308 412" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M24 220 Q28 214 24 208" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <div className="w-[80%] relative">
          {renderFramedPhoto(ps[0], 0, 'aspect-[4/4.4]', 'journal', -1.5)}
        </div>
        <div className="w-[80%] text-center min-w-0">{renderCaption(ps[0], dark, 0)}</div>
      </div>
    );
  } else if (tpl.id === 'lazy-journal-duo') {
    const idx1 = Math.min(1, ps.length - 1);
    body = (
      <div className="relative w-full h-full p-6 flex flex-col justify-between gap-3 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-12 gap-2 items-center my-auto min-h-0">
          <div className="col-span-9 space-y-1.5 min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[4/3.1]', 'washi', -2.5)}
            {renderCaption(ps[0], dark, 0)}
          </div>
          <div className="col-span-3 flex justify-center opacity-35 pointer-events-none">
            <svg viewBox="0 0 36 36" className="w-7 h-7">
              <path d="M18 4 Q19 16 32 18 Q19 20 18 32 Q17 20 4 18 Q17 16 18 4 Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-2 items-center my-auto min-h-0">
          <div className="col-span-3 flex justify-center opacity-35 pointer-events-none">
            <svg viewBox="0 0 36 24" className="w-7 h-5">
              <path d="M3 12 Q10 4 18 12 T33 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="col-span-9 space-y-1.5 min-w-0">
            {renderFramedPhoto(ps[idx1], idx1, 'aspect-[4/3.1]', 'journal', 2.5)}
            {renderCaption(ps[idx1], dark, idx1)}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-journal-collage') {
    const shown = ps.slice(0, 4);
    const frms = ['washi', 'polaroid', 'journal', 'stamp'];
    const tilts = [-2.5, 2.5, 2, -2];
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className={`grid ${shown.length === 3 ? 'grid-cols-12' : 'grid-cols-2'} gap-3 my-auto min-h-0`}>
          {shown.length === 3 ? (
            <>
              <div className="col-span-12 w-[84%] mx-auto space-y-1 min-w-0">
                {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.6]', 'washi', -1.5)}
                {renderCaption(shown[0], dark, 0)}
              </div>
              <div className="col-span-6 space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.4]', 'polaroid', -2.5)}
                {renderCaption(shown[1], dark, 1)}
              </div>
              <div className="col-span-6 space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-[4/3.4]', 'journal', 2.5)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            </>
          ) : (
            shown.map((ph, i) => (
              <div key={i} className="space-y-1 min-w-0">
                {renderFramedPhoto(ph, i, 'aspect-[4/3.3]', frms[i % frms.length], tilts[i % tilts.length])}
                {renderCaption(ph, dark, i)}
              </div>
            ))
          )}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-y2k-window') {
    const chromeBorder = dark ? 'border-slate-300/60 bg-slate-900/55' : 'border-slate-700/75 bg-white/85';
    const titleBarBg = dark
      ? 'bg-gradient-to-r from-indigo-500/80 via-sky-500/75 to-slate-700/80'
      : 'bg-gradient-to-r from-slate-200 via-blue-100 to-indigo-100';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        {/* Subtle Y2K chrome corner sparkles */}
        <svg className="pointer-events-none absolute top-3 right-4 w-5 h-5 opacity-60" viewBox="0 0 24 24">
          <path d="M12 1 Q12 12 1 12 Q12 12 12 23 Q12 12 23 12 Q12 12 12 1 Z" fill="currentColor" />
        </svg>
        <div className={`rounded-[5px] border ${chromeBorder} shadow-[4px_4px_0_rgba(30,41,59,0.22)] overflow-hidden flex flex-col min-h-0`}>
          <div className={`h-5 px-2.5 border-b ${dark ? 'border-slate-400/40' : 'border-slate-700/60'} ${titleBarBg} flex items-center justify-between shrink-0`}>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400 border border-black/20" />
              <span className="w-2 h-2 rounded-full bg-amber-300 border border-black/20" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 border border-black/20" />
            </div>
            <div className="flex items-center gap-1 opacity-60">
              <span className="w-2 h-0.5 bg-current" />
              <span className="w-2 h-2 border border-current" />
            </div>
          </div>
          <div className="p-2.5 space-y-2.5">
            {ps.length >= 2 ? (
              <>
                <div className="space-y-1 min-w-0">
                  {renderFramedPhoto(ps[0], 0, 'aspect-[16/9]', 'y2k', 0)}
                  {renderCaption(ps[0], dark, 0)}
                </div>
                <div className="space-y-1 min-w-0">
                  {renderFramedPhoto(ps[1], 1, 'aspect-[16/9]', 'y2k', 0)}
                  {renderCaption(ps[1], dark, 1)}
                </div>
              </>
            ) : (
              <div className="space-y-2 min-w-0">
                {renderFramedPhoto(ps[0], 0, 'aspect-[4/4.5]', 'y2k', 0)}
                {renderCaption(ps[0], dark, 0)}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-y2k-grid') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none flex items-center justify-between px-1 opacity-55">
          <span className="w-3 h-3 border-t-2 border-l-2 border-current" />
          <span className="w-3 h-3 border-t-2 border-r-2 border-current" />
        </div>
        <div className={`grid ${shown.length === 3 ? 'grid-cols-12' : 'grid-cols-2'} gap-2.5 my-auto min-h-0`}>
          {shown.length === 3 ? (
            <>
              <div className="col-span-12 space-y-1 min-w-0">
                {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.6]', 'y2k', 0)}
                {renderCaption(shown[0], dark, 0)}
              </div>
              <div className="col-span-6 space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.6]', 'y2k', 0)}
                {renderCaption(shown[1], dark, 1)}
              </div>
              <div className="col-span-6 space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-[4/3.6]', 'y2k', 0)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            </>
          ) : (
            shown.map((ph, i) => (
              <div key={i} className="space-y-1 min-w-0">
                {renderFramedPhoto(ph, i, 'aspect-[4/3.7]', 'y2k', 0)}
                {renderCaption(ph, dark, i)}
              </div>
            ))
          )}
        </div>
        <div className="pointer-events-none flex items-center justify-between px-1 opacity-55">
          <span className="w-3 h-3 border-b-2 border-l-2 border-current" />
          <span className="w-3 h-3 border-b-2 border-r-2 border-current" />
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-couple-cinema') {
    body = (
      <div className="relative w-full h-full p-6 flex flex-col justify-center gap-4 min-h-0" style={{ color: ink }}>
        {/* Delicate double-hairline letterpress border */}
        <div className={`pointer-events-none absolute inset-3.5 border ${b20}`} />
        <div className={`pointer-events-none absolute inset-[18px] border ${b15}`} />
        {ps.length >= 2 ? (
          <div className="relative z-10 px-2 space-y-4 my-auto min-h-0">
            <div className="space-y-1.5 min-w-0">
              {renderFramedPhoto(ps[0], 0, 'aspect-[16/9.4]', 'clean', 0)}
              {renderCaption(ps[0], dark, 0)}
            </div>
            <div className="flex justify-center opacity-35 pointer-events-none">
              <span className="w-10 h-px bg-current" />
            </div>
            <div className="space-y-1.5 min-w-0">
              {renderFramedPhoto(ps[1], 1, 'aspect-[16/9.4]', 'clean', 0)}
              {renderCaption(ps[1], dark, 1)}
            </div>
          </div>
        ) : (
          <div className="relative z-10 px-2 space-y-3 my-auto min-h-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[16/10.5]', 'double', 0)}
            <div className="text-center min-w-0">{renderCaption(ps[0], dark, 0)}</div>
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-couple-arch') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="relative w-full h-full p-6 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className={`pointer-events-none absolute inset-3.5 border ${b15}`} />
        {shown.length === 2 ? (
          <div className="relative z-10 grid grid-cols-2 gap-3.5 items-center my-auto min-h-0">
            <div className="space-y-1.5 -mt-3 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[3/4.1]', 'arch', 0)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            <div className="space-y-1.5 mt-4 min-w-0">
              {renderFramedPhoto(shown[1], 1, 'aspect-[3/4.1]', 'arch', 0)}
              {renderCaption(shown[1], dark, 1)}
            </div>
          </div>
        ) : shown.length === 3 ? (
          <div className="relative z-10 grid grid-cols-12 gap-3 items-center my-auto min-h-0">
            <div className="col-span-7 space-y-1.5 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[3/4.3]', 'arch', 0)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            <div className="col-span-5 flex flex-col gap-3 min-w-0">
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-square', 'oval', 0)}
                {renderCaption(shown[1], dark, 1)}
              </div>
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-[4/3.2]', 'double', 0)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-2 gap-3 my-auto min-h-0">
            {shown.map((ph, i) => (
              <div key={i} className="space-y-1 min-w-0">
                {renderFramedPhoto(ph, i, 'aspect-[4/3.7]', i % 2 === 0 ? 'arch' : 'double', 0)}
                {renderCaption(ph, dark, i)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-film-single') {
    const frameCode = `${String(pageNum).padStart(2, '0')}A`;
    body = (
      <div className="w-full h-full p-6 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className="w-[86%] mx-auto space-y-2 my-auto min-w-0">
          <div className="flex items-center justify-between text-[8px] f-mono opacity-55 tracking-[0.2em]">
            <span>▸ {frameCode}</span>
            <span>35MM</span>
          </div>
          {renderFramedPhoto(ps[0], 0, 'aspect-[4/4.2]', 'film-clean', 0)}
          <div className="min-w-0">{renderCaption(ps[0], dark, 0)}</div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-film-strip') {
    const shown = ps.slice(0, 3);
    const baseNum = (pageNum - 1) * 3;
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        {shown.map((ph, i) => {
          const code = `${String(baseNum + i + 1).padStart(2, '0')}A`;
          return (
            <div key={i} className="grid grid-cols-12 gap-2.5 items-center min-w-0">
              <div className="col-span-2 text-right text-[8px] f-mono opacity-50 tracking-widest">
                {code}
              </div>
              <div className="col-span-10 space-y-1 min-w-0">
                {renderFramedPhoto(ph, i, shown.length === 2 ? 'aspect-[16/9.4]' : 'aspect-[16/6.8]', 'film-clean', 0)}
                {renderCaption(ph, dark, i)}
              </div>
            </div>
          );
        })}
      </div>
    );
  } else if (tpl.id === 'lazy-film-contact') {
    const shown = ps.slice(0, 4);
    const baseNum = (pageNum - 1) * 4;
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-2 gap-3 my-auto min-h-0">
          {shown.map((ph, i) => {
            const code = `${String(baseNum + i + 1).padStart(2, '0')}A`;
            return (
              <div key={i} className="space-y-1 min-w-0">
                <div className="text-[7.5px] f-mono opacity-55 tracking-[0.18em]">▸ {code}</div>
                {renderFramedPhoto(ph, i, 'aspect-[4/3.4]', 'film-clean', 0)}
                {renderCaption(ph, dark, i)}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  // ================= 17 ADDITIONAL VARIED LAZY-MODE TEMPLATES =================
  else if (tpl.id === 'lazy-swiss-bleed') {
    body = (
      <div className="relative w-full h-full overflow-hidden">
        <div className="w-full h-full">{renderFramedPhoto(ps[0], 0, 'w-full h-full', 'clean', 0)}</div>
        <div className="pointer-events-none absolute inset-3 border border-white/25 z-20" />
        <span className="pointer-events-none absolute top-4 left-5 z-20 text-[8px] f-mono tracking-[0.22em] text-white/75">
          PL. {String(pageNum).padStart(2, '0')}
        </span>
        {ps[0]?.caption?.trim() && (
          <div className="absolute bottom-5 left-5 right-5 z-40">{renderCaption(ps[0], true, 0)}</div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-swiss-split') {
    const idx1 = Math.min(1, ps.length - 1);
    body = (
      <div className="w-full h-full p-6 flex flex-col justify-between gap-3 min-h-0" style={{ color: ink }}>
        <div className="flex items-center justify-between text-[7.5px] f-mono opacity-45 shrink-0">
          <span>{String(pageNum).padStart(2, '0')}</span>
          <span className="flex-1 mx-3 h-px bg-current opacity-35" />
          <span>PLATE</span>
        </div>
        <div className="grid grid-cols-12 gap-3 items-stretch my-auto min-h-0">
          <div className="col-span-5 flex flex-col justify-start space-y-2 min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[3/4.2]', 'museum', 0)}
            {renderCaption(ps[0], dark, 0)}
          </div>
          <div className="col-span-7 flex flex-col justify-end pt-8 space-y-2 min-w-0 border-l pl-3" style={{ borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(24,24,27,0.12)' }}>
            {renderFramedPhoto(ps[idx1], idx1, 'aspect-[4/4.3]', 'clean', 0)}
            {renderCaption(ps[idx1], dark, idx1)}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-swiss-trio') {
    const shown = ps.slice(0, 3);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-12 gap-3 items-center my-auto min-h-0">
          <div className="col-span-7 space-y-1.5 min-w-0">
            {renderFramedPhoto(shown[0], 0, 'aspect-[3/4.8]', 'museum', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          <div className="col-span-5 flex flex-col gap-3 min-w-0">
            {shown[1] && (
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.6]', 'clean', 0)}
                {renderCaption(shown[1], dark, 1)}
              </div>
            )}
            {shown[2] && (
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-[4/3.6]', 'double', 0)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-swiss-mosaic') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className="space-y-2.5 my-auto min-h-0">
          <div className="space-y-1 min-w-0">
            {renderFramedPhoto(shown[0], 0, 'aspect-[16/10.5]', 'museum', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          <div className="grid grid-cols-3 gap-2 min-w-0">
            {shown.slice(1, 4).map((ph, idx) => (
              <div key={idx + 1} className="space-y-1 min-w-0">
                {renderFramedPhoto(ph, idx + 1, 'aspect-[3/3.6]', 'clean', 0)}
                {renderCaption(ph, dark, idx + 1)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-poster') {
    const cornerCols = ['#2563EB', '#E63946', '#10B981', '#F59E0B'];
    const c1 = cornerCols[pageNum % cornerCols.length];
    const c2 = cornerCols[(pageNum + 2) % cornerCols.length];
    body = (
      <div className="relative w-full h-full p-6 flex flex-col items-center justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none absolute top-4 left-4 w-10 h-3" style={{ background: c1 }} />
        <div className="pointer-events-none absolute bottom-4 right-4 w-3 h-12" style={{ background: c2 }} />
        <div className="pointer-events-none absolute inset-4 border-2 border-zinc-900/15" />
        <div className="w-[82%] space-y-2.5 my-auto min-w-0">
          {renderFramedPhoto(ps[0], 0, 'aspect-[3/3.9]', 'vivid', pageNum % 2 === 0 ? -1.8 : 1.8)}
          {renderCaption(ps[0], dark, 0)}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-diagonal') {
    const idx1 = Math.min(1, ps.length - 1);
    const stripeCol = pageNum % 2 === 0 ? '#FACC15' : '#38BDF8';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none absolute right-0 top-12 w-3 h-28" style={{ background: stripeCol }} />
        <div className="pointer-events-none absolute left-0 bottom-12 w-3 h-24 bg-[#FF5A5F]" />
        <div className="w-[74%] mt-2 space-y-1.5 min-w-0">
          {renderFramedPhoto(ps[0], 0, 'aspect-[4/3.3]', 'vivid', -2.5)}
          {renderCaption(ps[0], dark, 0)}
        </div>
        <div className="w-[74%] ml-auto mb-2 space-y-1.5 min-w-0">
          {renderFramedPhoto(ps[idx1], idx1, 'aspect-[4/3.3]', 'vivid', 2.5)}
          {renderCaption(ps[idx1], dark, idx1)}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-strip') {
    const shown = ps.slice(0, 4);
    const barCol = pageNum % 2 === 0 ? '#10B981' : '#FACC15';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-2.5" style={{ background: barCol }} />
        {shown.length === 3 ? (
          <div className="flex flex-col gap-2.5 my-auto min-h-0">
            {shown.map((ph, i) => (
              <div key={i} className={`w-[88%] ${i === 1 ? 'ml-auto' : ''} space-y-1 min-w-0`}>
                {renderFramedPhoto(ph, i, 'aspect-[16/7.4]', 'vivid', i === 1 ? 1.2 : -1.2)}
                {renderCaption(ph, dark, i)}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5 my-auto min-h-0">
            <div className="space-y-1 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.6]', 'vivid', -1)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            <div className="grid grid-cols-3 gap-2 min-w-0">
              {shown.slice(1, 4).map((ph, idx) => (
                <div key={idx + 1} className="space-y-1 min-w-0">
                  {renderFramedPhoto(ph, idx + 1, 'aspect-[3/3.6]', 'vivid', idx === 1 ? 1.5 : -1.5)}
                  {renderCaption(ph, dark, idx + 1)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-journal-polaroid') {
    body = (
      <div className="relative w-full h-full p-7 flex flex-col items-center justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className={`pointer-events-none absolute inset-4 border border-dashed ${b20}`} />
        <div className="w-[78%] relative space-y-2 my-auto min-w-0">
          <div className="pointer-events-none absolute -top-2.5 left-4 w-12 h-3.5 bg-[#e6dbc5]/80 -rotate-12 z-30 shadow-sm" />
          <div className="pointer-events-none absolute -bottom-1 right-3 w-11 h-3.5 bg-[#d9e2dc]/75 rotate-12 z-30 shadow-sm" />
          {renderFramedPhoto(ps[0], 0, 'aspect-[4/4.3]', 'polaroid', pageNum % 2 === 0 ? -2.2 : 2.2)}
          <div className="text-center">{renderCaption(ps[0], dark, 0)}</div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-journal-scrap') {
    const shown = ps.slice(0, 3);
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <svg className="pointer-events-none absolute inset-3 w-[calc(100%-24px)] h-[calc(100%-24px)] opacity-25" viewBox="0 0 320 440" preserveAspectRatio="none">
          <rect x="6" y="6" width="308" height="428" rx="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 5" />
        </svg>
        {shown.length === 2 ? (
          <div className="relative flex flex-col justify-center gap-2 my-auto min-h-0">
            <div className="w-[76%] space-y-1 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[4/3.6]', 'polaroid', -3)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            <div className="w-[72%] ml-auto -mt-4 space-y-1 min-w-0">
              {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.4]', 'washi', 3)}
              {renderCaption(shown[1], dark, 1)}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-2.5 items-center my-auto min-h-0">
            <div className="col-span-7 space-y-1.5 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[3/4.3]', 'journal', -2)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            <div className="col-span-5 flex flex-col gap-2.5 min-w-0">
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.7]', 'polaroid', 2.5)}
                {renderCaption(shown[1], dark, 1)}
              </div>
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-[4/3.5]', 'stamp', -2.5)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-journal-strip') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        {shown.length === 3 ? (
          <div className="flex flex-col gap-2.5 my-auto min-h-0">
            {shown.map((ph, i) => (
              <div key={i} className={`w-[86%] ${i % 2 === 1 ? 'ml-auto' : ''} space-y-1 min-w-0`}>
                {renderFramedPhoto(ph, i, 'aspect-[16/7.4]', i === 1 ? 'washi' : 'journal', i === 1 ? 1.8 : -1.8)}
                {renderCaption(ph, dark, i)}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5 my-auto min-h-0">
            <div className="w-[88%] mx-auto space-y-1 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.4]', 'washi', -1.5)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            <div className="grid grid-cols-3 gap-2 min-w-0">
              {shown.slice(1, 4).map((ph, idx) => (
                <div key={idx + 1} className="space-y-1 min-w-0">
                  {renderFramedPhoto(ph, idx + 1, 'aspect-[3/3.8]', idx === 1 ? 'polaroid' : 'journal', idx === 1 ? 2 : -2)}
                  {renderCaption(ph, dark, idx + 1)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-y2k-inset') {
    const chromeBorder = dark ? 'border-slate-300/60 bg-slate-900/55' : 'border-slate-700/75 bg-white/85';
    const titleBarBg = dark
      ? 'bg-gradient-to-r from-sky-500/80 via-indigo-500/75 to-fuchsia-500/70'
      : 'bg-gradient-to-r from-sky-100 via-indigo-100 to-pink-100';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2 min-h-0" style={{ color: ink }}>
        <div className={`w-[88%] rounded-[4px] border ${chromeBorder} shadow-[4px_4px_0_rgba(30,41,59,0.22)] overflow-hidden`}>
          <div className={`h-5 px-2 border-b ${dark ? 'border-slate-400/40' : 'border-slate-700/60'} ${titleBarBg} flex items-center justify-between`}>
            <span className="f-mono text-[7px] tracking-widest opacity-80">IMG_0{pageNum}.JPG</span>
            <span className="f-mono text-[8px] opacity-75">▪ ×</span>
          </div>
          <div className="p-2">
            {renderFramedPhoto(ps[0], 0, ps.length >= 2 ? 'aspect-[4/3.8]' : 'aspect-[4/4.6]', 'y2k', 0)}
            {renderCaption(ps[0], dark, 0)}
          </div>
        </div>
        {ps[1] && (
          <div className={`w-[58%] ml-auto -mt-12 relative z-20 rounded-[4px] border ${chromeBorder} shadow-[4px_4px_0_rgba(30,41,59,0.28)] overflow-hidden`}>
            <div className={`h-4 px-2 border-b ${dark ? 'border-slate-400/40' : 'border-slate-700/60'} ${titleBarBg} flex items-center justify-between`}>
              <span className="f-mono text-[6.5px] tracking-widest opacity-80">ZOOM // 2X</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>
            <div className="p-1.5">
              {renderFramedPhoto(ps[1], 1, 'aspect-[4/3.2]', 'y2k', 0)}
              {renderCaption(ps[1], dark, 1)}
            </div>
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-y2k-strip') {
    const shown = ps.slice(0, 3);
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none flex items-center justify-between text-[7.5px] f-mono opacity-60 px-1">
          <span>[ CCD · REC ]</span>
          <span>F/2.8</span>
        </div>
        <div className="flex flex-col gap-2.5 my-auto min-h-0">
          {shown.map((ph, i) => (
            <div key={i} className="space-y-1 min-w-0">
              {renderFramedPhoto(ph, i, shown.length === 2 ? 'aspect-[16/9.6]' : 'aspect-[16/7.1]', 'y2k', 0)}
              {renderCaption(ph, dark, i)}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-couple-oval') {
    body = (
      <div className="relative w-full h-full p-6 flex flex-col justify-center gap-3.5 min-h-0" style={{ color: ink }}>
        <div className={`pointer-events-none absolute inset-3.5 border ${b20}`} />
        {ps.length >= 2 ? (
          <div className="relative z-10 flex flex-col items-center gap-3 my-auto min-h-0">
            <div className="w-[62%] space-y-1 min-w-0">
              {renderFramedPhoto(ps[0], 0, 'aspect-[3/3.3]', 'oval', 0)}
              <div className="text-center">{renderCaption(ps[0], dark, 0)}</div>
            </div>
            <div className="flex items-center gap-2 opacity-40 pointer-events-none">
              <span className="w-8 h-px bg-current" />
              <span className="text-[9px]">✦</span>
              <span className="w-8 h-px bg-current" />
            </div>
            <div className="w-[82%] space-y-1 min-w-0">
              {renderFramedPhoto(ps[1], 1, 'aspect-[16/9.2]', 'double', 0)}
              <div className="text-center">{renderCaption(ps[1], dark, 1)}</div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 w-[72%] mx-auto space-y-3 my-auto min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[3/3.8]', 'oval', 0)}
            <div className="text-center">{renderCaption(ps[0], dark, 0)}</div>
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-couple-panoramic') {
    const shown = ps.slice(0, 3);
    body = (
      <div className="relative w-full h-full p-6 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className={`pointer-events-none absolute inset-3.5 border ${b15}`} />
        <div className="relative z-10 space-y-3 my-auto min-h-0">
          <div className="space-y-1 min-w-0">
            {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.2]', 'double', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          {shown.length === 2 ? (
            <div className="w-[74%] mx-auto space-y-1 min-w-0">
              {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.6]', 'arch', 0)}
              <div className="text-center">{renderCaption(shown[1], dark, 1)}</div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 min-w-0">
              {shown.slice(1, 3).map((ph, idx) => (
                <div key={idx + 1} className="space-y-1 min-w-0">
                  {renderFramedPhoto(ph, idx + 1, 'aspect-[3/3.8]', idx === 0 ? 'arch' : 'oval', 0)}
                  {renderCaption(ph, dark, idx + 1)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-film-bleed') {
    const frameCode = `${String(pageNum).padStart(2, '0')}A`;
    body = (
      <div className="relative w-full h-full p-4 bg-[#121316] flex flex-col justify-between gap-2 min-h-0 text-[#f0d28a]">
        <div className="flex items-center justify-between text-[8px] f-mono tracking-[0.22em] opacity-75 border-b border-dashed border-white/25 pb-1 shrink-0">
          <span>▸ {frameCode}</span>
          <span>35MM · ARCHIVE</span>
        </div>
        <div className="flex-1 min-h-0">
          {renderFramedPhoto(ps[0], 0, 'w-full h-full', 'clean', 0)}
        </div>
        <div className="flex items-center justify-between text-[7.5px] f-mono tracking-[0.2em] opacity-65 border-t border-dashed border-white/25 pt-1 shrink-0">
          <span>EXP {String(pageNum).padStart(2, '0')}</span>
          <span>ISO 400</span>
        </div>
        {ps[0]?.caption?.trim() && (
          <div className="absolute bottom-8 left-6 right-6 z-40">{renderCaption(ps[0], true, 0)}</div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-film-diptych') {
    const idx1 = Math.min(1, ps.length - 1);
    const code1 = `${String(pageNum * 2 - 1).padStart(2, '0')}A`;
    const code2 = `${String(pageNum * 2).padStart(2, '0')}A`;
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-2 gap-3 my-auto min-h-0">
          <div className="space-y-1.5 min-w-0">
            <div className="text-[7.5px] f-mono opacity-55 tracking-[0.18em]">▸ {code1}</div>
            {renderFramedPhoto(ps[0], 0, 'aspect-[3/4.8]', 'film-clean', 0)}
            {renderCaption(ps[0], dark, 0)}
          </div>
          <div className="space-y-1.5 pt-5 min-w-0">
            <div className="text-[7.5px] f-mono opacity-55 tracking-[0.18em]">▸ {code2}</div>
            {renderFramedPhoto(ps[idx1], idx1, 'aspect-[3/4.8]', 'film-clean', 0)}
            {renderCaption(ps[idx1], dark, idx1)}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-film-horizontal') {
    const shown = ps.slice(0, 3);
    const baseNum = (pageNum - 1) * 3;
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className="space-y-2.5 my-auto min-h-0">
          <div className="space-y-1 min-w-0">
            <div className="text-[7.5px] f-mono opacity-55 tracking-[0.18em]">
              ▸ {String(baseNum + 1).padStart(2, '0')}A · WIDE
            </div>
            {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.6]', 'film-clean', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          <div className="grid grid-cols-2 gap-2.5 min-w-0">
            {shown.slice(1, 3).map((ph, idx) => (
              <div key={idx + 1} className="space-y-1 min-w-0">
                <div className="text-[7px] f-mono opacity-50 tracking-[0.16em]">
                  ▸ {String(baseNum + idx + 2).padStart(2, '0')}A
                </div>
                {renderFramedPhoto(ph, idx + 1, 'aspect-[4/3.6]', 'film-clean', 0)}
                {renderCaption(ph, dark, idx + 1)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  // ================= 18 ADDITIONAL HIGH-CRAFT LAZY-MODE TEMPLATES =================
  else if (tpl.id === 'lazy-swiss-offset') {
    const idx1 = Math.min(1, ps.length - 1);
    body = (
      <div className="w-full h-full p-6 flex flex-col justify-between gap-3 min-h-0" style={{ color: ink }}>
        <div className={`border-b ${b20} pb-1.5 flex items-center justify-between text-[7.5px] f-mono opacity-45 shrink-0`}>
          <span>PL. {String(pageNum).padStart(2, '0')}</span>
          <span>OFFSET STUDY</span>
        </div>
        {ps.length >= 2 ? (
          <div className="space-y-3.5 my-auto min-h-0">
            <div className="w-[74%] ml-auto space-y-1 min-w-0">
              {renderFramedPhoto(ps[0], 0, 'aspect-[16/10.5]', 'museum', 0)}
              {renderCaption(ps[0], dark, 0)}
            </div>
            <div className="w-[74%] mr-auto space-y-1 min-w-0">
              {renderFramedPhoto(ps[idx1], idx1, 'aspect-[16/10.5]', 'clean', 0)}
              {renderCaption(ps[idx1], dark, idx1)}
            </div>
          </div>
        ) : (
          <div className="w-[78%] ml-auto my-auto space-y-2 min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[3/4.1]', 'museum', 0)}
            {renderCaption(ps[0], dark, 0)}
          </div>
        )}
        <div className={`border-t ${b15} pt-1.5 flex justify-end text-[7px] f-mono opacity-35 shrink-0`}>
          <span>GRID // 12</span>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-swiss-column') {
    const shown = ps.slice(0, 3);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-3 min-h-0" style={{ color: ink }}>
        <div className={`w-full h-px ${dark ? 'bg-white/20' : 'bg-zinc-900/15'} shrink-0`} />
        <div className={`grid ${shown.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-2.5 items-center my-auto min-h-0`}>
          {shown.map((ph, i) => (
            <div key={i} className={`space-y-1.5 min-w-0 ${i === 1 ? 'pt-5' : i === 2 ? '-mt-4' : ''}`}>
              <div className="text-[7px] f-mono opacity-40">0{i + 1}</div>
              {renderFramedPhoto(ph, i, shown.length === 2 ? 'aspect-[3/4.8]' : 'aspect-[3/5.4]', i === 1 ? 'double' : 'clean', 0)}
              {renderCaption(ph, dark, i)}
            </div>
          ))}
        </div>
        <div className={`w-full h-px ${dark ? 'bg-white/20' : 'bg-zinc-900/15'} shrink-0`} />
      </div>
    );
  } else if (tpl.id === 'lazy-swiss-quad') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-12 gap-2.5 items-stretch my-auto min-h-0">
          <div className="col-span-7 flex flex-col justify-center gap-1.5 min-w-0">
            {renderFramedPhoto(shown[0], 0, 'aspect-[3/4.9]', 'museum', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          <div className="col-span-5 flex flex-col justify-between gap-2 min-w-0">
            {shown.slice(1, 4).map((ph, idx) => (
              <div key={idx + 1} className="space-y-0.5 min-w-0">
                {renderFramedPhoto(ph, idx + 1, 'aspect-[4/3.1]', idx === 1 ? 'double' : 'clean', 0)}
                {renderCaption(ph, dark, idx + 1)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-split') {
    const idx1 = Math.min(1, ps.length - 1);
    const bandColors = ['#2563EB', '#E63946', '#10B981', '#F59E0B'];
    const band = bandColors[pageNum % bandColors.length];
    const accent = bandColors[(pageNum + 1) % bandColors.length];
    body = (
      <div className="relative w-full h-full p-6 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none absolute top-0 left-0 w-16 h-3" style={{ background: band }} />
        <div className="pointer-events-none absolute bottom-0 right-0 w-20 h-3" style={{ background: accent }} />
        {ps.length >= 2 ? (
          <div className="relative flex flex-col gap-3 my-auto min-h-0">
            <div className="w-[82%] ml-auto space-y-1 min-w-0">
              {renderFramedPhoto(ps[0], 0, 'aspect-[16/10.2]', 'vivid', 1.8)}
              {renderCaption(ps[0], dark, 0)}
            </div>
            <div className="w-[82%] mr-auto -mt-3 relative z-20 space-y-1 min-w-0">
              {renderFramedPhoto(ps[idx1], idx1, 'aspect-[16/10.2]', 'vivid', -2)}
              {renderCaption(ps[idx1], dark, idx1)}
            </div>
          </div>
        ) : (
          <div className="w-[88%] mx-auto space-y-2.5 my-auto min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[4/3.6]', 'vivid', pageNum % 2 === 0 ? 1.5 : -1.5)}
            {renderCaption(ps[0], dark, 0)}
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-trio-fan') {
    const shown = ps.slice(0, 3);
    const stripe = pageNum % 2 === 0 ? '#2563EB' : '#E63946';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none absolute top-5 right-0 w-2.5 h-24" style={{ background: stripe }} />
        <div className="w-[74%] mt-1 space-y-1 min-w-0">
          {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.6]', 'vivid', -2.2)}
          {renderCaption(shown[0], dark, 0)}
        </div>
        {shown[1] && (
          <div className="w-[62%] ml-auto -mt-2 relative z-20 space-y-1 min-w-0">
            {renderFramedPhoto(shown[1], 1, 'aspect-[4/3.1]', 'vivid', 2.4)}
            {renderCaption(shown[1], dark, 1)}
          </div>
        )}
        {shown[2] && (
          <div className="w-[78%] mx-auto -mt-1 space-y-1 min-w-0">
            {renderFramedPhoto(shown[2], 2, 'aspect-[16/8.6]', 'vivid', -1.4)}
            {renderCaption(shown[2], dark, 2)}
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-vivid-checker') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="pointer-events-none absolute top-0 inset-x-0 h-2 bg-[#FACC15]" />
        <div className="space-y-3 my-auto min-h-0">
          <div className="grid grid-cols-12 gap-2.5 items-center min-w-0">
            <div className="col-span-7 space-y-1 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[4/3.4]', 'vivid', -1.8)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            {shown[1] && (
              <div className="col-span-5 space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-square', 'vivid', 2.2)}
                {renderCaption(shown[1], dark, 1)}
              </div>
            )}
          </div>
          <div className="grid grid-cols-12 gap-2.5 items-center min-w-0">
            {shown[2] && (
              <div className="col-span-5 space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-square', 'vivid', -2.2)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            )}
            {shown[3] && (
              <div className="col-span-7 space-y-1 min-w-0">
                {renderFramedPhoto(shown[3], 3, 'aspect-[4/3.4]', 'vivid', 1.8)}
                {renderCaption(shown[3], dark, 3)}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-journal-postcard') {
    const idx1 = Math.min(1, ps.length - 1);
    body = (
      <div className="relative w-full h-full p-6 flex flex-col items-center justify-center gap-4 min-h-0" style={{ color: ink }}>
        <div className={`pointer-events-none absolute inset-4 border border-dashed ${b20} rounded-[8px]`} />
        {ps.length >= 2 ? (
          <div className="w-[84%] space-y-4 my-auto min-w-0">
            <div className="space-y-1 min-w-0">
              {renderFramedPhoto(ps[0], 0, 'aspect-[16/10.2]', 'stamp', -1.8)}
              {renderCaption(ps[0], dark, 0)}
            </div>
            <div className="space-y-1 min-w-0">
              {renderFramedPhoto(ps[idx1], idx1, 'aspect-[16/10.2]', 'washi', 1.8)}
              {renderCaption(ps[idx1], dark, idx1)}
            </div>
          </div>
        ) : (
          <div className="w-[86%] space-y-2.5 my-auto min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[4/3.3]', 'stamp', -1.6)}
            <div className="text-center">{renderCaption(ps[0], dark, 0)}</div>
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-journal-cluster') {
    const shown = ps.slice(0, 3);
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-12 gap-2.5 items-center my-auto min-h-0">
          <div className="col-span-5 flex flex-col gap-3 min-w-0">
            <div className="space-y-1 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[4/3.8]', 'polaroid', -3)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            {shown[2] && (
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-square', 'stamp', 2.5)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            )}
          </div>
          {shown[1] && (
            <div className="col-span-7 space-y-1.5 pt-4 min-w-0">
              {renderFramedPhoto(shown[1], 1, 'aspect-[3/4.3]', 'washi', 2)}
              {renderCaption(shown[1], dark, 1)}
            </div>
          )}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-journal-mosaic') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-2 gap-3 items-center my-auto min-h-0">
          <div className="space-y-3 min-w-0">
            <div className="space-y-1 min-w-0">
              {renderFramedPhoto(shown[0], 0, 'aspect-[3/3.6]', 'polaroid', -2.2)}
              {renderCaption(shown[0], dark, 0)}
            </div>
            {shown[2] && (
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[2], 2, 'aspect-[4/3]', 'journal', 2)}
                {renderCaption(shown[2], dark, 2)}
              </div>
            )}
          </div>
          <div className="space-y-3 pt-4 min-w-0">
            {shown[1] && (
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[1], 1, 'aspect-[4/3]', 'washi', 2.2)}
                {renderCaption(shown[1], dark, 1)}
              </div>
            )}
            {shown[3] && (
              <div className="space-y-1 min-w-0">
                {renderFramedPhoto(shown[3], 3, 'aspect-[3/3.6]', 'stamp', -2)}
                {renderCaption(shown[3], dark, 3)}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-y2k-bleed') {
    body = (
      <div className="relative w-full h-full overflow-hidden">
        <div className="w-full h-full">{renderFramedPhoto(ps[0], 0, 'w-full h-full', 'clean', 0)}</div>
        <div className="pointer-events-none absolute inset-3.5 border border-sky-200/45 z-20" />
        <div className="pointer-events-none absolute top-5 left-5 z-20 px-2 py-0.5 rounded-full bg-slate-950/70 border border-sky-300/60 text-sky-200 f-mono text-[7.5px] tracking-[0.2em]">
          ● CCD · {String(pageNum).padStart(2, '0')}
        </div>
        {ps[0]?.caption?.trim() && (
          <div className="absolute bottom-5 left-5 right-5 z-40">{renderCaption(ps[0], true, 0)}</div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-y2k-cascade') {
    const shown = ps.slice(0, 3);
    const chromeBorder = dark ? 'border-slate-300/60 bg-slate-900/60' : 'border-slate-700/75 bg-white/90';
    const titleBarBg = dark
      ? 'bg-gradient-to-r from-sky-500/80 via-indigo-500/75 to-fuchsia-500/70'
      : 'bg-gradient-to-r from-sky-100 via-indigo-100 to-pink-100';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2 min-h-0" style={{ color: ink }}>
        {shown.map((ph, i) => (
          <div
            key={i}
            className={`${i === 0 ? 'w-[80%] mr-auto' : i === 1 ? 'w-[80%] ml-auto -mt-5 relative z-20' : 'w-[82%] mx-auto -mt-4 relative z-30'} rounded-[4px] border ${chromeBorder} shadow-[3px_3px_0_rgba(30,41,59,0.22)] overflow-hidden`}
          >
            <div className={`h-4 px-2 border-b ${dark ? 'border-slate-400/40' : 'border-slate-700/60'} ${titleBarBg} flex items-center justify-between`}>
              <span className="f-mono text-[6.5px] tracking-widest opacity-80">WIN_0{i + 1}.PNG</span>
              <span className="f-mono text-[7px] opacity-70">▪ ×</span>
            </div>
            <div className="p-1.5">
              {renderFramedPhoto(ph, i, shown.length === 2 ? 'aspect-[16/9.6]' : 'aspect-[16/7.2]', 'y2k', 0)}
              {renderCaption(ph, dark, i)}
            </div>
          </div>
        ))}
      </div>
    );
  } else if (tpl.id === 'lazy-y2k-matrix') {
    const shown = ps.slice(0, 4);
    const chromeBorder = dark ? 'border-slate-300/60 bg-slate-900/55' : 'border-slate-700/75 bg-white/85';
    const titleBarBg = dark
      ? 'bg-gradient-to-r from-indigo-500/80 via-sky-500/75 to-slate-700/80'
      : 'bg-gradient-to-r from-slate-200 via-blue-100 to-indigo-100';
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className={`rounded-[4px] border ${chromeBorder} shadow-[3px_3px_0_rgba(30,41,59,0.2)] overflow-hidden`}>
          <div className={`h-4 px-2 border-b ${dark ? 'border-slate-400/40' : 'border-slate-700/60'} ${titleBarBg} flex items-center justify-between`}>
            <span className="f-mono text-[6.5px] tracking-widest opacity-80">MAIN_CAM // 0{pageNum}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
          </div>
          <div className="p-1.5">
            {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.8]', 'y2k', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 min-w-0">
          {shown.slice(1, 4).map((ph, idx) => (
            <div key={idx + 1} className="space-y-1 min-w-0">
              {renderFramedPhoto(ph, idx + 1, 'aspect-[3/3.6]', 'y2k', 0)}
              {renderCaption(ph, dark, idx + 1)}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-couple-bleed') {
    body = (
      <div className="relative w-full h-full overflow-hidden">
        <div className="w-full h-full">{renderFramedPhoto(ps[0], 0, 'w-full h-full', 'clean', 0)}</div>
        <div className="pointer-events-none absolute inset-4 border border-[#f6efe7]/40 z-20" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-[15] bg-gradient-to-t from-black/45 to-transparent" />
        {ps[0]?.caption?.trim() && (
          <div className="absolute bottom-6 left-6 right-6 z-40 text-center">{renderCaption(ps[0], true, 0)}</div>
        )}
      </div>
    );
  } else if (tpl.id === 'lazy-couple-triptych') {
    const shown = ps.slice(0, 3);
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className={`pointer-events-none absolute inset-3.5 border ${b20}`} />
        <div className="relative z-10 grid grid-cols-3 gap-2.5 items-center my-auto min-h-0">
          {shown.map((ph, i) => (
            <div key={i} className={`space-y-1.5 min-w-0 ${i === 1 ? '-mt-4' : 'mt-3'}`}>
              {renderFramedPhoto(ph, i, 'aspect-[3/5.2]', 'arch', 0)}
              {renderCaption(ph, dark, i)}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-couple-gallery') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="relative w-full h-full p-5 flex flex-col justify-center gap-3 min-h-0" style={{ color: ink }}>
        <div className={`pointer-events-none absolute inset-3.5 border ${b15}`} />
        <div className="relative z-10 space-y-3 my-auto min-h-0">
          <div className="space-y-1 min-w-0">
            {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.6]', 'double', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          <div className="grid grid-cols-3 gap-2.5 min-w-0">
            {shown.slice(1, 4).map((ph, idx) => (
              <div key={idx + 1} className="space-y-1 min-w-0">
                {renderFramedPhoto(ph, idx + 1, 'aspect-[3/3.8]', idx === 1 ? 'oval' : 'arch', 0)}
                {renderCaption(ph, dark, idx + 1)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-film-panoramic') {
    const idx1 = Math.min(1, ps.length - 1);
    body = (
      <div className="w-full h-full p-6 flex flex-col justify-center gap-4 min-h-0" style={{ color: ink }}>
        <div className="space-y-4 my-auto min-h-0">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center justify-between text-[7.5px] f-mono opacity-55 tracking-[0.2em]">
              <span>▸ {String(pageNum * 2 - 1).padStart(2, '0')}A</span>
              <span>XPAN 65MM</span>
            </div>
            {renderFramedPhoto(ps[0], 0, 'aspect-[21/9.6]', 'film-clean', 0)}
            {renderCaption(ps[0], dark, 0)}
          </div>
          {ps.length >= 2 && (
            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between text-[7.5px] f-mono opacity-55 tracking-[0.2em]">
                <span>▸ {String(pageNum * 2).padStart(2, '0')}A</span>
                <span>PANORAMA</span>
              </div>
              {renderFramedPhoto(ps[idx1], idx1, 'aspect-[21/9.6]', 'film-clean', 0)}
              {renderCaption(ps[idx1], dark, idx1)}
            </div>
          )}
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-film-trio-stack') {
    const shown = ps.slice(0, 3);
    const baseNum = (pageNum - 1) * 3;
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-12 gap-2.5 items-center my-auto min-h-0">
          <div className="col-span-6 space-y-1 min-w-0">
            <div className="text-[7px] f-mono opacity-55 tracking-[0.18em]">▸ {String(baseNum + 1).padStart(2, '0')}A</div>
            {renderFramedPhoto(shown[0], 0, 'aspect-[3/5.1]', 'film-clean', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          <div className="col-span-6 flex flex-col gap-2.5 min-w-0">
            {shown.slice(1, 3).map((ph, idx) => (
              <div key={idx + 1} className="space-y-1 min-w-0">
                <div className="text-[7px] f-mono opacity-55 tracking-[0.18em]">▸ {String(baseNum + idx + 2).padStart(2, '0')}A</div>
                {renderFramedPhoto(ph, idx + 1, 'aspect-[4/3.3]', 'film-clean', 0)}
                {renderCaption(ph, dark, idx + 1)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'lazy-film-sheet') {
    const shown = ps.slice(0, 4);
    const baseNum = (pageNum - 1) * 4;
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-center gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="space-y-2.5 my-auto min-h-0">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center justify-between text-[7.5px] f-mono opacity-55 tracking-[0.18em]">
              <span>▸ {String(baseNum + 1).padStart(2, '0')}A · MASTER</span>
              <span>35MM PROOF</span>
            </div>
            {renderFramedPhoto(shown[0], 0, 'aspect-[16/9.6]', 'film-clean', 0)}
            {renderCaption(shown[0], dark, 0)}
          </div>
          <div className="grid grid-cols-3 gap-2 min-w-0">
            {shown.slice(1, 4).map((ph, idx) => (
              <div key={idx + 1} className="space-y-1 min-w-0">
                <div className="text-[6.5px] f-mono opacity-50 tracking-[0.16em]">▸ {String(baseNum + idx + 2).padStart(2, '0')}A</div>
                {renderFramedPhoto(ph, idx + 1, 'aspect-[3/3.6]', 'film-clean', 0)}
                {renderCaption(ph, dark, idx + 1)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  // ================= 6 PRESERVED HIGH-END EDITORIAL & TRENDY TEMPLATES =================
  else if (tpl.id === 'tokyo-issue') {
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2.5 min-h-0" style={{ color: ink }}>
        <div className={`border-b ${b20} pb-2 shrink-0 flex items-end justify-between gap-2`}>
          <div className="f-serif text-xl sm:text-2xl font-bold tracking-[0.06em] leading-none">
            ISSUE 04 / ARCHIVE
          </div>
          <span className="f-mono text-[7.5px] tracking-[0.2em] opacity-55 shrink-0">EDITION</span>
        </div>

        <div className={`grid ${ps.length >= 2 ? 'grid-cols-12 gap-2.5' : 'grid-cols-1'} items-center my-auto min-h-0`}>
          {ps.length >= 2 ? (
            <>
              <div className="col-span-7">{renderFramedPhoto(ps[0], 0, 'aspect-[4/4.3]', 'clean', 0)}</div>
              <div className="col-span-5 space-y-2 min-w-0">
                {renderFramedPhoto(ps[1], 1, 'aspect-[3/4]', 'clean', 0)}
                {renderCaption(ps[1], dark, 1)}
              </div>
            </>
          ) : (
            <div>{renderFramedPhoto(ps[0], 0, 'aspect-[4/3.1]', 'clean', 0)}</div>
          )}
        </div>

        <div className={`border-t ${b20} pt-2 shrink-0 space-y-1.5 min-w-0`}>
          <div className="min-w-0">{renderCaption(ps[0], dark, 0)}</div>
          <div className="flex items-center justify-between text-[7.5px] f-mono tracking-[0.18em] opacity-45">
            <span>URBAN SURVEY // 2026</span>
            <span>35°41&apos;N 139°41&apos;E</span>
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'kinfolk-pause') {
    body = (
      <div className="w-full h-full p-7 flex flex-col justify-between min-h-0" style={{ color: ink }}>
        <div className="flex items-center justify-between text-[7.5px] f-mono tracking-[0.24em] opacity-45 shrink-0">
          <span>CHAPTER 0{Math.ceil(pageNum / 2)}</span>
          <span>QUIET STUDY</span>
        </div>
        <div className="w-[76%] ml-auto mr-2 my-auto">
          {renderFramedPhoto(ps[0], 0, 'aspect-[4/3.2]', 'clean', 0)}
        </div>
        <div className="w-[78%] min-w-0 shrink-0">{renderCaption(ps[0], dark, 0)}</div>
      </div>
    );
  } else if (tpl.id === 'darkroom-poster') {
    body = (
      <div className="relative w-full h-full p-0 flex items-center justify-center bg-[#111215] text-[#f5f4f0]">
        {/* Film Edge Strip on Left Margin */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-5 z-20 bg-[#0c0d0f]/90 border-r border-white/10 flex flex-col justify-between items-center py-5 text-[7px] f-mono text-[#e8cb86]/80 tracking-[0.2em]">
          <span style={{ writingMode: 'vertical-rl' }}>PORTRA 400</span>
          <span style={{ writingMode: 'vertical-rl' }}>04A</span>
          <span style={{ writingMode: 'vertical-rl' }}>35MM FILM</span>
        </div>
        <div className="w-full h-full pl-5">{renderFramedPhoto(ps[0], 0, 'w-full h-full', 'clean', 0)}</div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 z-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        <div className="absolute bottom-5 left-8 right-5 z-30 space-y-2 min-w-0">
          <div className="f-sans font-black text-2xl leading-[0.95] tracking-[-0.02em] text-white/95 uppercase pointer-events-none">
            NIGHT
            <br />
            SHIFT
          </div>
          <div className="min-w-0">{renderCaption(ps[0], true, 0)}</div>
        </div>
      </div>
    );
  } else if (tpl.id === 'cereal-diptych') {
    const idx1 = Math.min(1, ps.length - 1);
    const p1 = ps[idx1];
    body = (
      <div className="w-full h-full p-6 grid grid-cols-12 gap-4 items-stretch min-h-0" style={{ color: ink }}>
        <div className="col-span-7 flex flex-col justify-center gap-2.5 min-w-0">
          {renderFramedPhoto(ps[0], 0, 'aspect-[3/4.3]', 'museum', 0)}
          <div className="min-w-0">{renderCaption(ps[0], dark, 0)}</div>
        </div>
        <div className="col-span-5 flex flex-col justify-between py-3 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="text-[8px] f-mono tracking-[0.2em] opacity-45">DETAIL // 02</div>
            {renderFramedPhoto(p1, idx1, 'aspect-[4/3]', 'clean', 0)}
            <div className="min-w-0">{renderCaption(p1, dark, idx1)}</div>
          </div>
          <div className={`border-t ${b20} pt-1.5 text-[7.5px] f-mono tracking-[0.18em] opacity-40`}>
            ARCHITECTURAL
            <br />
            VOLUME IV
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'popeye-catalog') {
    const shown = ps.slice(0, 4);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2.5 min-h-0" style={{ color: ink }}>
        <div className={`flex items-baseline justify-between border-b ${b25} pb-1.5 shrink-0`}>
          <div className="f-sans font-extrabold text-xs tracking-[0.14em] uppercase">CITY ARCHIVE INDEX</div>
          <span className="f-mono text-[8px] tracking-[0.18em] opacity-55">01 — 0{shown.length}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 my-auto min-h-0">
          {shown.map((ph, i) => (
            <div key={i} className="space-y-1 min-w-0">
              <div className="flex items-center justify-between text-[8px] f-mono opacity-55">
                <span>ITEM 0{i + 1}</span>
                <span>FIG.{i + 1}</span>
              </div>
              {renderFramedPhoto(ph, i, 'aspect-[4/3.1]', 'clean', 0)}
              <div className="min-w-0">{renderCaption(ph, dark, i)}</div>
            </div>
          ))}
        </div>

        <div className={`flex items-center justify-between border-t ${b15} pt-1.5 text-[7px] f-mono tracking-[0.18em] opacity-45 shrink-0`}>
          <span>MAGAZINE FOR DAILY ARCHIVE</span>
          <span>TOKYO / EDITION</span>
        </div>
      </div>
    );
  } else if (tpl.id === 'editorial-grid-pro') {
    const bottomCols = GRID_COLS[Math.min(4, Math.max(2, ps.length - 3))] || 'grid-cols-2';
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0" style={{ color: ink }}>
        <div className={`flex justify-between items-center border-b ${b20} pb-1 text-[7.5px] f-mono tracking-[0.2em] opacity-50 shrink-0`}>
          <span>SWISS EDITORIAL GRID</span>
          <span>{ps.length} PLATES</span>
        </div>
        <div className="grid grid-cols-12 gap-2 items-stretch min-h-0">
          <div className="col-span-7 flex flex-col gap-1.5 min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[4/3.6]', 'clean', 0)}
            <div className="min-w-0">{renderCaption(ps[0], dark, 0)}</div>
          </div>
          <div className="col-span-5 flex flex-col justify-between gap-2 min-w-0">
            {renderFramedPhoto(ps[1] || ps[0], Math.min(1, ps.length - 1), 'aspect-[4/3]', 'clean', 0)}
            {renderFramedPhoto(ps[2] || ps[0], Math.min(2, ps.length - 1), 'aspect-[4/3]', 'clean', 0)}
          </div>
        </div>
        {ps.length > 3 && (
          <div className={`grid ${bottomCols} gap-2 pt-1 border-t ${b15} min-w-0`}>
            {ps.slice(3, 7).map((ph, k) => (
              <div key={k} className="space-y-0.5 min-w-0">
                {renderFramedPhoto(ph, k + 3, 'aspect-square', 'clean', 0)}
                <div className="text-[7.5px] f-mono opacity-45 truncate">0{k + 4} · {ph.caption || 'PLATE'}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  // ================= 4 PRESERVED MAGAZINE TEMPLATES =================
  else if (tpl.id === 'mag-leap-summer') {
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-3 min-h-0" style={{ color: ink }}>
        <div className="flex items-start justify-between shrink-0">
          <div className="space-y-1">
            <div className="w-7 h-[2.5px] bg-current" />
            <div className="text-[8px] f-mono tracking-[0.2em] opacity-55 pt-1">ATMOSPHERE SENSE</div>
            <div className="f-serif text-lg font-bold leading-tight tracking-wider">
              LEAP INTO
              <br />
              SUMMER
            </div>
          </div>
          <div className={`border ${b45} px-2 py-1 text-center leading-none bg-white/50`}>
            <div className={`text-[7px] f-mono opacity-60 pb-0.5 border-b ${b25}`}>July</div>
            <div className="f-mono text-sm font-bold pt-0.5">07</div>
            <div className={`f-mono text-sm font-bold border-b ${b25} pb-0.5`}>26</div>
            <div className="text-[6px] opacity-60 pt-0.5">星期六</div>
          </div>
        </div>
        <div className={`grid ${ps.length >= 2 ? 'grid-cols-12 gap-2' : 'grid-cols-1'} items-center my-auto min-h-0`}>
          {ps.length >= 2 ? (
            <>
              <div className="col-span-4">{renderFramedPhoto(ps[1], 1, 'aspect-[3/4.6]', 'clean', 0)}</div>
              <div className="col-span-8">{renderFramedPhoto(ps[0], 0, 'aspect-[4/3.1]', 'clean', 0)}</div>
            </>
          ) : (
            <div>{renderFramedPhoto(ps[0], 0, 'aspect-[16/10.5]', 'clean', 0)}</div>
          )}
        </div>
        <div className="space-y-2 shrink-0 min-w-0">
          <div className={`flex items-center justify-between text-[8px] f-mono opacity-50 border-t ${b20} pt-1.5`}>
            <span>2026</span>
            <span>LEAP INTO SUMMER</span>
            <span>EDITION</span>
          </div>
          <div className="grid grid-cols-12 gap-2 items-end min-w-0">
            <div className="col-span-2 f-mono text-sm font-bold leading-none opacity-80">
              20
              <br />
              26
            </div>
            <div className="col-span-10 min-w-0">{renderCaption(ps[0], dark, 0)}</div>
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'mag-romantic') {
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0" style={{ color: ink }}>
        <div className="flex items-start justify-between shrink-0">
          <div className="f-hand text-2xl tracking-widest leading-tight">
            有你的
            <br />
            <span className="pl-5">快乐</span>
          </div>
          <div className="text-[8px] f-mono opacity-50 text-right pt-1">
            GO ON A
            <br />
            SUMMER DATE
          </div>
        </div>
        <div className="grid grid-cols-12 gap-3 items-center my-auto min-h-0">
          <div className="col-span-4 space-y-2 min-w-0">
            <div className="font-sans font-bold text-xl tracking-tight opacity-75">Summer</div>
            <div className="text-[8px] f-mono tracking-[0.2em] opacity-55">/ROMANTIC/</div>
            <div className="pt-1 min-w-0">{renderCaption(ps[0], dark, 0)}</div>
          </div>
          <div className="col-span-8 min-w-0">{renderFramedPhoto(ps[0], 0, 'aspect-[4/4.6]', 'clean', 0)}</div>
        </div>
        <div className={`grid grid-cols-4 border-t ${b15} pt-1.5 text-[7px] f-mono opacity-45 text-center shrink-0`}>
          <span>ARCHIVE</span>
          <span className={`border-l ${b20}`}>MEMORIES</span>
          <span className={`border-l ${b20}`}>EDITION</span>
          <span className={`border-l ${b20}`}>VOL.01</span>
        </div>
      </div>
    );
  } else if (tpl.id === 'mag-freedom') {
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2.5 min-h-0" style={{ color: ink }}>
        <div className="space-y-1.5 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[7px] f-mono tracking-[0.2em] opacity-60 font-semibold">
              RESPECT FOR
              <br />
              FREEDOM
            </span>
            <div className="space-y-1 opacity-55">
              <div className="w-4 h-[1.5px] bg-current" />
              <div className="w-4 h-[1.5px] bg-current" />
              <div className="w-4 h-[1.5px] bg-current" />
            </div>
          </div>
          <div className="f-hand text-2xl tracking-[0.18em] text-center">敬自由无限</div>
        </div>
        <div className="grid grid-cols-12 gap-3 items-center shrink-0 min-w-0">
          <div className="col-span-9 min-w-0">{renderCaption(ps[0], dark, 0)}</div>
          <div className="col-span-3 flex justify-end">
            <div className={`border ${b45} px-1.5 py-1 text-center leading-none bg-white/50`}>
              <div className="text-[6px] f-mono opacity-60">July</div>
              <div className="f-mono text-xs font-bold">07</div>
              <div className="f-mono text-xs font-bold">26</div>
            </div>
          </div>
        </div>
        <div className={`grid ${ps.length >= 2 ? 'grid-cols-2 gap-2' : 'grid-cols-1'} items-center my-auto min-h-0`}>
          {ps.slice(0, 2).map((ph, i) => (
            <React.Fragment key={i}>
              {renderFramedPhoto(ph, i, ps.length >= 2 ? 'aspect-[4/3.6]' : 'aspect-[16/10]', 'clean', 0)}
            </React.Fragment>
          ))}
        </div>
        <div className={`grid grid-cols-4 border-t ${b15} pt-1.5 text-[7px] f-mono opacity-45 text-center shrink-0`}>
          <span>EDITION</span>
          <span className={`border-l ${b20}`}>JOURNAL</span>
          <span className={`border-l ${b20}`}>GALLERY</span>
          <span className={`border-l ${b20}`}>2026</span>
        </div>
      </div>
    );
  } else if (tpl.id === 'mag-finale') {
    body = (
      <div className="w-full h-full p-5 pr-9 flex flex-col justify-between gap-2.5 min-h-0 relative" style={{ color: ink }}>
        <div className="pointer-events-none absolute right-3.5 top-5 bottom-8 flex flex-col items-center opacity-45">
          <div className="w-px flex-1 bg-current" />
          <div className="w-1.5 h-1.5 rounded-full bg-current my-1" />
          <div className="w-1 h-1 rounded-full border border-current mb-1.5" />
          <div className="text-[6.5px] f-mono tracking-widest" style={{ writingMode: 'vertical-rl' }}>
            SUMMER FINALE
          </div>
        </div>
        <div className="shrink-0 space-y-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <div className="f-hand text-2xl tracking-wider">夏日终曲</div>
            <span className="f-italic text-[10px] opacity-50">Summer</span>
          </div>
          <div className="min-w-0">{renderCaption(ps[0], dark, 0)}</div>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-2.5 min-h-0">
          {ps.slice(0, 3).map((ph, i) => (
            <React.Fragment key={i}>
              {renderFramedPhoto(ph, i, ps.length === 3 ? 'aspect-[16/6.4]' : 'aspect-[16/8.6]', 'clean', 0)}
            </React.Fragment>
          ))}
        </div>
        <div className={`grid grid-cols-4 border-t ${b15} pt-1.5 text-[7px] f-mono opacity-45 text-center shrink-0`}>
          <span>SUMMER</span>
          <span className={`border-l ${b20}`}>LIGHT</span>
          <span className={`border-l ${b20}`}>STORY</span>
          <span className={`border-l ${b20}`}>NO.04</span>
        </div>
      </div>
    );
  }
  // ================= 1 PHOTO PRESERVED TEMPLATES =================
  else if (tpl.id === 'full-bleed') {
    body = (
      <div className="relative w-full h-full p-0 flex items-center justify-center">
        <div className="w-full h-full">{renderFramedPhoto(ps[0], 0, 'w-full h-full', 'clean', 0)}</div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-20 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-6 inset-x-6 flex justify-start min-w-0 z-30">
          {renderCaption(ps[0], true, 0)}
        </div>
      </div>
    );
  } else if (tpl.id === 'white-museum') {
    body = (
      <div className="w-full h-full p-7 flex flex-col justify-center items-center gap-4 min-h-0">
        <div className="w-[82%]">{renderFramedPhoto(ps[0], 0, 'aspect-[4/3.1]', 'museum', 0)}</div>
        <div className="w-[82%] min-w-0">{renderCaption(ps[0], dark, 0)}</div>
      </div>
    );
  } else if (tpl.id === 'arch-window') {
    body = (
      <div className="w-full h-full p-6 flex items-center justify-center gap-4 min-h-0">
        <div className="w-[70%] shrink-0">{renderFramedPhoto(ps[0], 0, 'aspect-[3/4.1]', 'arch', 0)}</div>
        <div className="min-w-0 max-w-[24%]">{renderCaption(ps[0], dark, 0)}</div>
      </div>
    );
  } else if (tpl.id === 'tilted-taped') {
    body = (
      <div className="w-full h-full p-7 flex flex-col items-center justify-center gap-5 min-h-0">
        <div className="w-[74%]">{renderFramedPhoto(ps[0], 0, 'aspect-[4/3.4]', 'washi', -3.5)}</div>
        <div className="w-[80%] min-w-0">{renderCaption(ps[0], dark, 0)}</div>
      </div>
    );
  } else if (tpl.id === 'big-oval') {
    body = (
      <div className="w-full h-full p-6 flex flex-col items-center justify-center gap-4 min-h-0">
        <div className="w-[72%]">{renderFramedPhoto(ps[0], 0, 'aspect-[3/4]', 'oval', 0)}</div>
        <div className="w-[80%] text-center min-w-0">{renderCaption(ps[0], dark, 0)}</div>
      </div>
    );
  }
  // ================= 2 PHOTO PRESERVED TEMPLATES =================
  else if (tpl.id === 'broken-overlap') {
    const idx1 = Math.min(1, ps.length - 1);
    const p1 = ps[idx1];
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0">
        <div className="grid grid-cols-12 gap-3 items-center min-w-0">
          <div className="col-span-7">{renderFramedPhoto(ps[0], 0, 'aspect-[4/3.2]', 'washi', -4)}</div>
          <div className="col-span-5 min-w-0">{renderCaption(ps[0], dark, 0)}</div>
        </div>
        <div className="grid grid-cols-12 gap-3 items-center min-w-0">
          <div className="col-span-5 min-w-0 text-right">{renderCaption(p1, dark, idx1)}</div>
          <div className="col-span-7">{renderFramedPhoto(p1, idx1, 'aspect-[4/3.2]', 'polaroid', 3.5)}</div>
        </div>
      </div>
    );
  } else if (tpl.id === 'dual-oval') {
    const idx1 = Math.min(1, ps.length - 1);
    const p1 = ps[idx1];
    body = (
      <div className="w-full h-full px-6 py-5 flex flex-col justify-between items-center gap-2 min-h-0">
        <div className="w-[66%] space-y-1 min-w-0">
          <div className="text-[9px] f-mono opacity-50">a.</div>
          {renderFramedPhoto(ps[0], 0, 'aspect-[4/2.9]', 'oval', 0)}
          <div className="text-center min-w-0">{renderCaption(ps[0], dark, 0)}</div>
        </div>
        <div className="w-[66%] space-y-1 min-w-0">
          <div className="text-[9px] f-mono opacity-50">b.</div>
          {renderFramedPhoto(p1, idx1, 'aspect-[4/2.9]', 'oval', 0)}
          <div className="text-center min-w-0">{renderCaption(p1, dark, idx1)}</div>
        </div>
      </div>
    );
  } else if (tpl.id === 'asymmetric-weight') {
    const idx1 = Math.min(1, ps.length - 1);
    const p1 = ps[idx1];
    body = (
      <div className="w-full h-full p-6 grid grid-cols-12 gap-3 items-center min-h-0">
        <div className="col-span-8 flex flex-col justify-center gap-2.5 min-w-0">
          {renderFramedPhoto(ps[0], 0, 'aspect-[3/4]', 'double', 0)}
          {renderCaption(ps[0], dark, 0)}
        </div>
        <div className="col-span-4 flex flex-col justify-between h-[82%] min-w-0">
          <div className="space-y-2 min-w-0">
            {renderFramedPhoto(p1, idx1, 'aspect-square', 'stamp', 2.5)}
            {renderCaption(p1, dark, idx1)}
          </div>
          <div className="text-[8px] f-mono opacity-35 text-right">
            NEGATIVE
            <br />
            SPACE
          </div>
        </div>
      </div>
    );
  } else if (tpl.id === 'arch-duo') {
    const idx1 = Math.min(1, ps.length - 1);
    const p1 = ps[idx1];
    body = (
      <div className="w-full h-full p-5 grid grid-cols-2 gap-4 items-center min-h-0">
        <div className="space-y-2 -mt-4 min-w-0">
          {renderFramedPhoto(ps[0], 0, 'aspect-[3/3.9]', 'arch', 0)}
          {renderCaption(ps[0], dark, 0)}
        </div>
        <div className="space-y-2 mt-6 min-w-0">
          {renderFramedPhoto(p1, idx1, 'aspect-[3/3.9]', 'arch', 0)}
          {renderCaption(p1, dark, idx1)}
        </div>
      </div>
    );
  }
  // ================= 3 PHOTO PRESERVED TEMPLATES =================
  else if (tpl.id === 'diagonal-cascade') {
    const tilts = [-4, 3.5, -3];
    const frms = ['washi', 'polaroid', 'washi'];
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0">
        {ps.slice(0, 3).map((ph, i) => {
          const photoOnLeft = i % 2 === 0;
          return (
            <div key={i} className="grid grid-cols-12 gap-3 items-center min-w-0 flex-1">
              {photoOnLeft ? (
                <>
                  <div className="col-span-7">{renderFramedPhoto(ph, i, 'aspect-[16/10.5]', frms[i], tilts[i])}</div>
                  <div className="col-span-5 min-w-0">{renderCaption(ph, dark, i)}</div>
                </>
              ) : (
                <>
                  <div className="col-span-5 min-w-0 text-right">{renderCaption(ph, dark, i)}</div>
                  <div className="col-span-7">{renderFramedPhoto(ph, i, 'aspect-[16/10.5]', frms[i], tilts[i])}</div>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  } else if (tpl.id === 'right-strip') {
    body = (
      <div className="w-full h-full p-5 grid grid-cols-12 gap-4 items-center min-h-0">
        <div className="col-span-5 h-full flex flex-col justify-between py-4 min-w-0">
          <div className="text-[10px] f-mono opacity-45">
            SERIES
            <br />
            01 — 0{Math.min(3, ps.length)}
          </div>
          <div className="min-w-0">{renderCaption(ps[0], dark, 0)}</div>
        </div>
        <div className="col-span-7 flex flex-col justify-between h-full py-1 gap-2 min-w-0 pl-2">
          {ps.slice(0, 3).map((ph, i) => (
            <div key={i} className="relative min-w-0">
              <span className="absolute -left-5 top-0 text-[9px] f-mono opacity-45">(0{i + 1})</span>
              {renderFramedPhoto(ph, i, 'aspect-[16/10.5]', 'museum', 0)}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (tpl.id === 'film-triptych') {
    body = (
      <div className="w-full h-full p-5 grid grid-cols-12 gap-3 items-center min-h-0">
        <div className="col-span-7 flex flex-col justify-between h-full py-1 gap-2 min-w-0">
          {ps.slice(0, 3).map((ph, i) => (
            <React.Fragment key={i}>{renderFramedPhoto(ph, i, 'aspect-[16/9.2]', 'film', 0)}</React.Fragment>
          ))}
        </div>
        <div className="col-span-5 flex flex-col justify-between h-[84%] min-w-0">
          {ps.slice(0, 3).map((ph, i) => (
            <div key={i} className="min-w-0">
              {renderCaption(ph, dark, i)}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (tpl.id === 'broken-trio') {
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2.5 min-h-0">
        <div className="space-y-1.5 min-w-0">
          {renderFramedPhoto(ps[0], 0, 'aspect-[16/9.2]', 'museum', 0)}
          {renderCaption(ps[0], dark, 0)}
        </div>
        <div className="grid grid-cols-2 gap-3.5 min-w-0">
          <div className="space-y-1 min-w-0">
            {renderFramedPhoto(ps[1] || ps[0], Math.min(1, ps.length - 1), 'aspect-[4/3.2]', 'washi', -3)}
            {renderCaption(ps[1] || ps[0], dark, Math.min(1, ps.length - 1))}
          </div>
          <div className="space-y-1 mt-1.5 min-w-0">
            {renderFramedPhoto(ps[2] || ps[0], Math.min(2, ps.length - 1), 'aspect-[4/3.2]', 'polaroid', 3)}
            {renderCaption(ps[2] || ps[0], dark, Math.min(2, ps.length - 1))}
          </div>
        </div>
      </div>
    );
  }
  // ================= 4~7 PHOTO PRESERVED TEMPLATES =================
  else if (tpl.id === 'tilted-collage') {
    const tilts = [-3.5, 3, 2.5, -3, -2, 3.5, -2.5];
    const frms = ['polaroid', 'washi', 'museum', 'polaroid', 'washi', 'stamp', 'polaroid'];
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0">
        <div className="grid grid-cols-2 gap-3 min-w-0">
          {ps.slice(0, 4).map((ph, i) => (
            <div key={i} className="space-y-1 min-w-0">
              {renderFramedPhoto(ph, i, 'aspect-[4/2.9]', frms[i], tilts[i])}
              <div className="text-center min-w-0">{renderCaption(ph, dark, i)}</div>
            </div>
          ))}
        </div>
        {ps.length > 4 && (
          <div className="grid grid-cols-3 gap-2.5 min-w-0">
            {ps.slice(4, 7).map((ph, k) => (
              <div key={k} className="min-w-0">
                {renderFramedPhoto(ph, k + 4, 'aspect-[4/3.2]', frms[k + 4], tilts[k + 4])}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'hero-scatter') {
    const rest = ps.slice(1, 7);
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0">
        <div className="grid grid-cols-12 gap-2.5 items-start min-w-0">
          <div className="col-span-7 space-y-1.5 min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[4/4.2]', 'museum', -1.5)}
            {renderCaption(ps[0], dark, 0)}
          </div>
          <div className="col-span-5 flex flex-col gap-2.5 min-w-0">
            {rest.slice(0, 2).map((ph, k) => (
              <React.Fragment key={k}>
                {renderFramedPhoto(ph, k + 1, 'aspect-square', k === 0 ? 'washi' : 'polaroid', k === 0 ? 3 : -2.5)}
              </React.Fragment>
            ))}
          </div>
        </div>
        {rest.length > 2 && (
          <div className="grid grid-cols-4 gap-2 items-end min-w-0">
            {rest.slice(2).map((ph, k) => (
              <React.Fragment key={k}>
                {renderFramedPhoto(ph, k + 3, 'aspect-square', 'clean', k % 2 ? 2 : -2)}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    );
  } else if (tpl.id === 'contact-sheet') {
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between min-h-0" style={{ color: ink }}>
        <div className="text-[9px] f-mono opacity-55 tracking-[0.2em] shrink-0">
          CONTACT SHEET // {ps.length} FRAMES
        </div>
        <div className="grid grid-cols-3 gap-2 my-auto min-w-0">
          {ps.slice(0, 7).map((ph, i) => (
            <div key={i} className={`space-y-0.5 min-w-0 ${ps.length === 7 && i === 6 ? 'col-span-2' : ''}`}>
              {renderFramedPhoto(ph, i, ps.length === 7 && i === 6 ? 'aspect-[2.3/1]' : 'aspect-[4/3]', 'film', 0)}
              <div className="text-[8.5px] f-mono opacity-65 truncate">
                0{i + 1}A · {ph.caption || ''}
              </div>
            </div>
          ))}
        </div>
        <div className="text-[8.5px] f-mono opacity-40 text-right shrink-0">PORTRA ARCHIVE</div>
      </div>
    );
  } else if (tpl.id === 'swiss-mosaic') {
    const bottomCols = GRID_COLS[Math.min(4, Math.max(1, ps.length - 3))] || 'grid-cols-2';
    body = (
      <div className="w-full h-full p-4 flex flex-col gap-1.5 min-h-0" style={{ color: ink }}>
        <div className="grid grid-cols-12 gap-1.5 flex-1 min-h-0">
          <div className="col-span-7">{renderFramedPhoto(ps[0], 0, 'h-full aspect-[3/4]', 'clean', 0)}</div>
          <div className="col-span-5 grid grid-rows-2 gap-1.5">
            {renderFramedPhoto(ps[1] || ps[0], Math.min(1, ps.length - 1), 'h-full aspect-[4/3]', 'clean', 0)}
            {renderFramedPhoto(ps[2] || ps[0], Math.min(2, ps.length - 1), 'h-full aspect-[4/3]', 'clean', 0)}
          </div>
        </div>
        {ps.length > 3 && (
          <div className={`grid ${bottomCols} gap-1.5`}>
            {ps.slice(3, 7).map((ph, k) => (
              <React.Fragment key={k}>{renderFramedPhoto(ph, k + 3, 'aspect-square', 'clean', 0)}</React.Fragment>
            ))}
          </div>
        )}
        <div className="pt-0.5 flex justify-between items-center gap-2 min-w-0">
          <div className="min-w-0 flex-1">{renderCaption(ps[0], dark, 0)}</div>
          <span className="text-[8px] f-mono opacity-45 shrink-0">SWISS</span>
        </div>
      </div>
    );
  } else {
    // white-gallery-wall
    const shapes = ['arch', 'washi', 'oval', 'polaroid', 'stamp', 'glass', 'double'];
    const tilts = [0, 3, 0, -3, 2, -2, 2];
    const bottomCols = GRID_COLS[Math.min(4, Math.max(2, ps.length - 3))] || 'grid-cols-2';
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2 min-h-0">
        <div className="grid grid-cols-12 gap-2.5 items-center min-w-0">
          <div className="col-span-6 space-y-1.5 min-w-0">
            {renderFramedPhoto(ps[0], 0, 'aspect-[3/3.4]', shapes[0], tilts[0])}
            {renderCaption(ps[0], dark, 0)}
          </div>
          <div className="col-span-6 space-y-2.5 min-w-0">
            {renderFramedPhoto(ps[1] || ps[0], Math.min(1, ps.length - 1), 'aspect-[4/2.9]', shapes[1], tilts[1])}
            {renderFramedPhoto(ps[2] || ps[0], Math.min(2, ps.length - 1), 'aspect-[4/2.9]', shapes[2], tilts[2])}
          </div>
        </div>
        {ps.length > 3 && (
          <div className={`grid ${bottomCols} gap-2 min-w-0`}>
            {ps.slice(3, 7).map((ph, k) => (
              <React.Fragment key={k}>
                {renderFramedPhoto(ph, k + 3, 'aspect-square', shapes[k + 3], tilts[k + 3])}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={pageContainerRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => showInteractive && onPageClick?.(side)}
      className={`relative aspect-[3/4.1] overflow-hidden ${!exportMode && side === 'left' ? 'border-b md:border-b-0 border-zinc-200/70' : ''} ${
        stickerDragOver ? 'ring-2 ring-inset ring-zinc-900' : ''
      }`}
    >
      <div
        className={`absolute inset-0 z-0 ${bgInfo.extraCls}`}
        style={{
          ...(bgInfo.cssBg ? { background: bgInfo.cssBg } : {}),
          ...(bgInfo.filter ? { filter: bgInfo.filter } : {})
        }}
      />
      <PageAccentOverlay accentId={accentId} dark={dark} />

      {/* Back-layer Stickers (below photos) */}
      <StickerLayer
        stickers={page.stickers || []}
        side={side}
        activeEditing={activeEditing}
        selectedStickerId={selectedStickerId}
        readOnly={readOnly}
        exportMode={exportMode}
        layerFilter="back"
        onSelectSticker={onSelectSticker}
        onStartStickerDrag={onStartStickerDrag}
        onDeleteSticker={onDeleteSticker}
      />

      <div
        className={`relative z-10 w-full h-full overflow-hidden ${
          activeEditing ? 'ring-1 ring-inset ring-zinc-900/55' : ''
        }`}
      >
        {body}
        <span
          className={`pointer-events-none absolute bottom-1.5 ${side === 'left' ? 'left-3' : 'right-3'} text-[9px] f-mono opacity-40`}
          style={{ color: dark ? '#ffffff' : '#18181b' }}
        >
          {String(pageNum).padStart(2, '0')}
        </span>
      </div>

      {/* Front-layer Stickers (above photos & captions, draggable anywhere!) */}
      <StickerLayer
        stickers={page.stickers || []}
        side={side}
        activeEditing={activeEditing}
        selectedStickerId={selectedStickerId}
        readOnly={readOnly}
        exportMode={exportMode}
        layerFilter="front"
        onSelectSticker={onSelectSticker}
        onStartStickerDrag={onStartStickerDrag}
        onDeleteSticker={onDeleteSticker}
      />
    </div>
  );
}
