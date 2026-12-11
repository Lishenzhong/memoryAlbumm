import React from 'react';

export const STICKER_CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'industrial', label: '潮标金属' },
  { id: 'film', label: '胶片暗房' },
  { id: 'tactile', label: '胶带邮戳' },
  { id: 'editorial', label: '刊物符号' }
];

// 18 Curated Youth Editorial / Physical Zine Stickers (Zero Cartoon, Razor-Sharp Print Feel)
export const STICKER_CATALOG = [
  { id: 'silver-archive', cat: 'industrial', label: '银色 ARCHIVE 标', defaultWidth: 94 },
  { id: 'barcode-04', cat: 'industrial', label: '工业条形码', defaultWidth: 88 },
  { id: 'chrome-seal', cat: 'industrial', label: '银箔限量圆章', defaultWidth: 64 },
  { id: 'issue-tag', cat: 'industrial', label: 'ISSUE 编码条', defaultWidth: 92 },
  { id: 'spec-tag', cat: 'industrial', label: '210×280 规格标', defaultWidth: 96 },

  { id: 'portra-strip', cat: 'film', label: 'PORTRA 400 胶片标', defaultWidth: 102 },
  { id: 'iso-dark', cat: 'film', label: 'ISO 400 // 35MM', defaultWidth: 94 },
  { id: 'frame-24exp', cat: 'film', label: '04A · 24EXP 齿孔', defaultWidth: 86 },
  { id: 'rec-raw', cat: 'film', label: 'REC ● RAW 取景框', defaultWidth: 78 },

  { id: 'tape-cream', cat: 'tactile', label: '米白撕纸胶带', defaultWidth: 96 },
  { id: 'tape-smoke', cat: 'tactile', label: '雾黑工程胶带', defaultWidth: 96 },
  { id: 'riso-date', cat: 'tactile', label: 'Riso 红印日期戳', defaultWidth: 92 },
  { id: 'post-circle', cat: 'tactile', label: '黑墨圆形邮戳', defaultWidth: 68 },
  { id: 'proof-stamp', cat: 'tactile', label: 'PRINT PROOF 检印', defaultWidth: 86 },

  { id: 'crosshair', cat: 'editorial', label: '印刷对位准星', defaultWidth: 48 },
  { id: 'star-minimal', cat: 'editorial', label: '极简细线星芒', defaultWidth: 46 },
  { id: 'plate-arrow', cat: 'editorial', label: 'PLATE 展签指引', defaultWidth: 84 },
  { id: 'index-01', cat: 'editorial', label: '瑞士序号章 01', defaultWidth: 58 }
];

export function renderStickerGraphic(stickerId) {
  switch (stickerId) {
    case 'silver-archive':
      return (
        <div className="sticker-silver-foil px-3 py-1 rounded-[2px] border border-zinc-500/40 text-zinc-900 font-bold tracking-[0.22em] text-[11px] f-sans select-none whitespace-nowrap">
          ARCHIVE
        </div>
      );

    case 'barcode-04':
      return (
        <div className="bg-[#fbfaf7] border border-zinc-900/20 px-2.5 py-1.5 shadow-sm select-none">
          <svg viewBox="0 0 120 34" className="w-full h-7 block">
            <g fill="#18181b">
              <rect x="2" y="2" width="3" height="22" />
              <rect x="7" y="2" width="1.5" height="22" />
              <rect x="11" y="2" width="4" height="22" />
              <rect x="18" y="2" width="1.5" height="22" />
              <rect x="22" y="2" width="2.5" height="22" />
              <rect x="28" y="2" width="5" height="22" />
              <rect x="36" y="2" width="1.5" height="22" />
              <rect x="40" y="2" width="3" height="22" />
              <rect x="46" y="2" width="2" height="22" />
              <rect x="51" y="2" width="4.5" height="22" />
              <rect x="59" y="2" width="1.5" height="22" />
              <rect x="63" y="2" width="3.5" height="22" />
              <rect x="70" y="2" width="2" height="22" />
              <rect x="75" y="2" width="1.5" height="22" />
              <rect x="79" y="2" width="4" height="22" />
              <rect x="86" y="2" width="2.5" height="22" />
              <rect x="92" y="2" width="1.5" height="22" />
              <rect x="96" y="2" width="5" height="22" />
              <rect x="104" y="2" width="2" height="22" />
              <rect x="109" y="2" width="3.5" height="22" />
              <rect x="115" y="2" width="2" height="22" />
            </g>
            <text x="60" y="32" textAnchor="middle" fontSize="6.5" fontFamily="monospace" fill="#27272a" letterSpacing="2">
              FOLIO / 04-2026
            </text>
          </svg>
        </div>
      );

    case 'chrome-seal':
      return (
        <div className="sticker-silver-foil w-16 h-16 rounded-full border border-zinc-500/45 flex flex-col items-center justify-center text-zinc-900 select-none">
          <div className="w-[54px] h-[54px] rounded-full border border-zinc-800/35 border-dashed flex flex-col items-center justify-center leading-tight">
            <span className="f-mono text-[6px] tracking-[0.22em] opacity-75">LIMITED</span>
            <span className="f-sans text-[10px] font-black tracking-[0.12em]">ED.04</span>
            <span className="f-mono text-[5.5px] tracking-[0.18em] opacity-70">2026</span>
          </div>
        </div>
      );

    case 'issue-tag':
      return (
        <div className="bg-zinc-900 text-[#f7f5f0] px-2.5 py-1 flex items-center gap-1.5 border border-zinc-700 shadow-sm select-none whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e63946]" />
          <span className="f-mono text-[9px] tracking-[0.16em] font-semibold">ISSUE NO.04</span>
        </div>
      );

    case 'spec-tag':
      return (
        <div className="bg-[#fbfaf7]/90 border border-zinc-900/75 px-2 py-0.5 text-zinc-900 f-mono text-[8px] tracking-[0.14em] select-none whitespace-nowrap">
          SPEC // 210×280MM
        </div>
      );

    case 'portra-strip':
      return (
        <div className="bg-[#121316] border-y-2 border-dashed border-white/35 px-2.5 py-1 text-[#f0d28a] f-mono text-[8.5px] tracking-[0.18em] shadow-md select-none whitespace-nowrap">
          KODAK PORTRA 400
        </div>
      );

    case 'iso-dark':
      return (
        <div className="bg-zinc-950/95 text-zinc-100 border border-zinc-700 px-2.5 py-1 f-mono text-[8px] tracking-[0.18em] flex items-center gap-1.5 select-none whitespace-nowrap">
          <span className="text-amber-300">ISO 400</span>
          <span className="opacity-40">//</span>
          <span>35MM</span>
        </div>
      );

    case 'frame-24exp':
      return (
        <div className="bg-zinc-900/90 text-[#f5deb3] px-2 py-1 rounded-[1px] border border-amber-200/30 f-mono text-[8px] tracking-[0.18em] flex items-center gap-1.5 select-none whitespace-nowrap">
          <span className="w-2 h-2.5 border border-amber-200/60 inline-block" />
          <span>04A · 24EXP</span>
        </div>
      );

    case 'rec-raw':
      return (
        <div className="border border-zinc-900/75 bg-white/80 backdrop-blur-[2px] px-2 py-0.5 flex items-center gap-1.5 select-none whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
          <span className="f-mono text-[8.5px] font-bold tracking-[0.18em] text-zinc-900">REC · RAW</span>
        </div>
      );

    case 'tape-cream':
      return (
        <div
          className="w-24 h-6 select-none"
          style={{
            background: 'rgba(235, 228, 212, 0.68)',
            boxShadow: '0 2px 5px rgba(0,0,0,0.08)',
            clipPath: 'polygon(3% 0%, 97% 2%, 100% 25%, 96% 52%, 99% 82%, 95% 100%, 4% 98%, 0% 72%, 3% 44%, 1% 16%)'
          }}
        />
      );

    case 'tape-smoke':
      return (
        <div
          className="w-24 h-6 select-none"
          style={{
            background: 'rgba(32, 34, 38, 0.52)',
            boxShadow: '0 2px 5px rgba(0,0,0,0.14)',
            clipPath: 'polygon(2% 4%, 98% 0%, 96% 32%, 100% 62%, 97% 96%, 3% 100%, 0% 68%, 2% 36%)'
          }}
        />
      );

    case 'riso-date':
      return (
        <div className="border border-[#c9352b]/75 px-2.5 py-0.5 text-[#c9352b] f-mono text-[10px] font-bold tracking-[0.18em] opacity-85 select-none whitespace-nowrap">
          OCT 24 2026
        </div>
      );

    case 'post-circle':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 block select-none opacity-80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="#18181b" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="29" fill="none" stroke="#18181b" strokeWidth="0.8" strokeDasharray="3 2" />
          <line x1="12" y1="33" x2="68" y2="33" stroke="#18181b" strokeWidth="0.8" />
          <line x1="12" y1="47" x2="68" y2="47" stroke="#18181b" strokeWidth="0.8" />
          <text x="40" y="27" textAnchor="middle" fontSize="6.5" fontFamily="monospace" fill="#18181b" letterSpacing="1.6">
            ARCHIVE
          </text>
          <text x="40" y="42.5" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="monospace" fill="#18181b" letterSpacing="1.2">
            2026.12
          </text>
          <text x="40" y="57" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#18181b" letterSpacing="1.6">
            EDITION
          </text>
        </svg>
      );

    case 'proof-stamp':
      return (
        <div className="border-2 border-[#b92e2e]/80 px-2 py-0.5 text-[#b92e2e] f-mono text-[8.5px] font-black tracking-[0.2em] uppercase opacity-85 select-none whitespace-nowrap">
          PRINT PROOF
        </div>
      );

    case 'crosshair':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 block select-none">
          <g stroke="#18181b" strokeWidth="1" fill="none" opacity="0.8">
            <circle cx="24" cy="24" r="12" />
            <circle cx="24" cy="24" r="3" />
            <line x1="24" y1="2" x2="24" y2="46" />
            <line x1="2" y1="24" x2="46" y2="24" />
          </g>
        </svg>
      );

    case 'star-minimal':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 block select-none">
          <path
            d="M24 3 Q24 24 3 24 Q24 24 24 45 Q24 24 45 24 Q24 24 24 3 Z"
            fill="#18181b"
            opacity="0.85"
          />
        </svg>
      );

    case 'plate-arrow':
      return (
        <div className="bg-[#fbfaf7]/90 border-b border-zinc-900 px-2 py-0.5 text-zinc-900 f-mono text-[8.5px] tracking-[0.2em] flex items-center gap-1.5 select-none whitespace-nowrap">
          <span>PLATE</span>
          <span>→</span>
        </div>
      );

    case 'index-01':
      return (
        <div className="w-12 h-12 rounded-full border border-zinc-900 bg-[#fbfaf7]/90 flex flex-col items-center justify-center text-zinc-900 select-none leading-none">
          <span className="f-mono text-[6.5px] tracking-[0.16em] opacity-60">EDIT</span>
          <span className="f-serif text-sm font-bold mt-0.5">01</span>
        </div>
      );

    default:
      return null;
  }
}
