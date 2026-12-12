import React from 'react';
import { applyColorDepth, isColorDark, resolvePhotoSrc } from '../utils/colorAnalyzer';

export default function CoverFace({ book, size = 'full', flatCorners = false }) {
  const bg = applyColorDepth(book.coverBg, book.coverDepth || 0);
  const bgTop = applyColorDepth(book.coverBg, book.coverDepth || 0, 0.72);
  const bgBot = applyColorDepth(book.coverBg, book.coverDepth || 0, 0.94);
  const txt = isColorDark(book.coverBg, book.coverDepth || 0) ? '#f8fafc' : '#1c1f24';
  const imgSrc = resolvePhotoSrc(book.coverImg);

  if (size === 'mini') {
    if (book.coverLayout === 'corner') {
      return (
        <div className="w-full h-full p-4 pl-6 flex flex-col justify-between" style={{ background: bg, color: txt }}>
          <div className="flex justify-between items-start gap-2">
            <span className="text-[9px] f-mono opacity-60 truncate">{book.sub}</span>
            <div className="w-[46%] aspect-[3/4] overflow-hidden shadow-sm shrink-0">
              <img src={imgSrc} alt={book.title} className="w-full h-full object-cover object-[50%_26%]" />
            </div>
          </div>
          <div className="f-serif text-base font-bold tracking-wider truncate">{book.title}</div>
        </div>
      );
    }
    if (book.coverLayout === 'center') {
      return (
        <div
          className="w-full h-full p-4 pl-6 flex flex-col justify-between items-center text-center"
          style={{ background: bg, color: txt }}
        >
          <span className="text-[9px] f-mono opacity-55">EDITION</span>
          <div className="w-[62%] aspect-[3/3.6] rounded-t-full overflow-hidden p-1 bg-white shadow">
            <img src={imgSrc} alt={book.title} className="w-full h-full object-cover object-[50%_26%] rounded-t-full" />
          </div>
          <div className="w-full min-w-0">
            <div className="f-serif font-bold text-sm tracking-widest truncate">{book.title}</div>
            <div className="text-[10px] opacity-65 truncate">{book.sub}</div>
          </div>
        </div>
      );
    }
    return (
      <div className="relative w-full h-full p-4 pl-6 flex flex-col justify-between overflow-hidden" style={{ color: txt }}>
        <img src={imgSrc} alt={book.title} className="absolute inset-0 w-full h-full object-cover object-[50%_26%]" />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(180deg, ${bgTop} 0%, transparent 45%, ${bgBot} 100%)` }}
        />
        <span className="relative z-10 text-[9px] f-mono font-semibold truncate">{book.sub}</span>
        <div className="relative z-10 f-serif text-base font-bold tracking-wider truncate">{book.title}</div>
      </div>
    );
  }

  // Full size cover face (symmetric p-7 for flat print PDF, pl-9 on-screen to clear 3D spine crease)
  const cornerCls = flatCorners ? '' : 'rounded-[6px]';
  const padCls = flatCorners ? 'p-7' : 'p-7 pl-9';
  if (book.coverLayout === 'corner') {
    return (
      <div
        className={`relative z-10 w-full h-full ${padCls} ${cornerCls} overflow-hidden flex flex-col justify-between`}
        style={{ background: bg, color: txt }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="text-xs f-mono opacity-65 pt-1 break-words">{book.sub}</div>
          <div className="w-[48%] aspect-[3/4] overflow-hidden shadow-md border border-black/10 shrink-0">
            <img src={imgSrc} alt={book.title} className="w-full h-full object-cover object-[50%_26%]" />
          </div>
        </div>
        <div className="space-y-2 pb-1">
          <div className="w-8 h-[1.5px] bg-current opacity-35" />
          <h2 className="f-serif text-3xl font-bold tracking-[0.12em] leading-none break-words">{book.title}</h2>
          <p className="text-[11px] f-mono opacity-60 tracking-[0.2em]">PRIVATE PHOTO ARCHIVE</p>
        </div>
      </div>
    );
  }

  if (book.coverLayout === 'center') {
    return (
      <div
        className={`relative z-10 w-full h-full ${padCls} ${cornerCls} overflow-hidden flex flex-col justify-between`}
        style={{ background: bg, color: txt }}
      >
        <div className="flex justify-between text-xs f-mono opacity-60">
          <span>{book.sub}</span>
          <span>✦</span>
        </div>
        <div className="my-auto flex flex-col items-center gap-4">
          <div className="w-[62%] aspect-[3/3.6] rounded-t-full p-1.5 bg-white shadow-lg overflow-hidden">
            <img src={imgSrc} alt={book.title} className="w-full h-full object-cover object-[50%_26%] rounded-t-full" />
          </div>
          <h2 className="f-serif text-2xl font-bold tracking-[0.18em] text-center break-words">{book.title}</h2>
        </div>
        <div className="text-center text-[10px] f-mono opacity-45 tracking-[0.18em]">memoryAlbumm</div>
      </div>
    );
  }

  return (
    <div
      className={`relative z-10 w-full h-full ${padCls} ${cornerCls} overflow-hidden flex flex-col justify-between`}
      style={{ background: bg, color: txt }}
    >
      <img src={imgSrc} alt={book.title} className="absolute inset-0 w-full h-full object-cover object-[50%_26%] z-0" />
      <div
        className="absolute inset-0 z-0"
        style={{ background: `linear-gradient(180deg, ${bgTop} 0%, transparent 42%, ${bgBot} 100%)` }}
      />
      <div className="relative z-10 flex justify-between text-xs f-mono font-semibold">
        <span>{book.sub}</span>
        <span>EDITION</span>
      </div>
      <div className="relative z-10">
        <h2 className="f-serif text-3xl font-bold tracking-[0.12em] break-words">{book.title}</h2>
      </div>
    </div>
  );
}
