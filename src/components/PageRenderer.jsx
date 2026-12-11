import React, { useState, useRef } from 'react';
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
  if (tpl.id === 'full-bleed' || tpl.id === 'darkroom-poster') {
    return { cssBg: '#121316', extraCls: '', dark: true, filter: undefined };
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
    if (e.dataTransfer.types.includes('application/x-flipzine-sticker')) {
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
    const stickerId = e.dataTransfer.getData('application/x-flipzine-sticker');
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
        className={`relative aspect-[3/4.1] overflow-hidden ${side === 'left' ? 'border-b md:border-b-0 border-[#e6dfd3]' : ''} ${
          stickerDragOver ? 'ring-2 ring-inset ring-[#a99b86]' : ''
        }`}
        style={{ background: '#FAF9F6' }}
      >
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center relative">
          {showInteractive ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenUpload?.(side);
              }}
              className="group flex flex-col items-center gap-3 px-6 py-7 rounded-xl border border-dashed border-[#d6cdbe] hover:border-[#b9ad99] hover:bg-[#fffdf9] hover:shadow-sm transition"
            >
              <span className="w-11 h-11 rounded-full bg-[#efe9dd] border border-[#d6cbb9] text-[#3a332b] text-2xl font-light flex items-center justify-center shadow-sm group-hover:scale-105 transition">
                +
              </span>
              <div className="space-y-1">
                <div className="text-xs font-semibold tracking-wider text-[#352f28]">添加本页照片（1～7 张）</div>
                <div className="text-[10px] f-mono tracking-[0.14em] text-[#968c7e]">
                  UPLOAD · CROP · 26 EDITORIAL LAYOUTS
                </div>
              </div>
            </button>
          ) : (
            <span className="text-[10px] f-mono tracking-[0.2em] text-zinc-300">BLANK PAGE</span>
          )}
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
        ? 'z-20 ring-2 ring-[#b5a690] ring-offset-2 ring-offset-[#faf8f4] shadow-[0_12px_28px_-6px_rgba(62,52,38,0.28)] cursor-pointer'
        : 'z-10 hover:ring-1 hover:ring-[#b5a690]/60 cursor-pointer'
      : 'z-10';

    return (
      <div
        onClick={(e) => showInteractive && onSelectPhoto?.(side, pIdx, e)}
        className={`relative ${interactiveCls} transition-all duration-200 ${frameClass} ${
          aspectCls === 'w-full h-full' ? 'w-full h-full' : ''
        }`}
        style={{
          transform: `rotate(${tilt}deg) scale(${cScale})`,
          transformOrigin: 'center'
        }}
      >
        <div className={`${aspectCls} w-full overflow-hidden bg-black/5`}>
          <img
            src={resolvePhotoSrc(ph.img)}
            alt={ph.caption || `photo-${pIdx + 1}`}
            style={{ objectPosition: `${fx}% ${fy}%` }}
            className="w-full h-full object-cover block pointer-events-none select-none"
          />
        </div>
      </div>
    );
  };

  let body = null;

  // ================= 6 NEW HIGH-END EDITORIAL & TRENDY TEMPLATES =================
  if (tpl.id === 'tokyo-issue') {
    body = (
      <div className="w-full h-full p-5 flex flex-col justify-between gap-2.5 min-h-0" style={{ color: ink }}>
        <div className={`border-b ${b20} pb-2 shrink-0 flex items-end justify-between gap-2`}>
          <div className="f-serif text-xl sm:text-2xl font-bold tracking-[0.06em] leading-none">
            ISSUE 04 / ARCHIVE
          </div>
          <span className="f-mono text-[7.5px] tracking-[0.2em] opacity-55 shrink-0">FOLIO ED.</span>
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
          <span className={`border-l ${b20}`}>ZINE</span>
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
      className={`relative aspect-[3/4.1] overflow-hidden ${side === 'left' ? 'border-b md:border-b-0 border-zinc-200/70' : ''} ${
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
