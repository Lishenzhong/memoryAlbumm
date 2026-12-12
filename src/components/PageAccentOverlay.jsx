import React from 'react';

export default function PageAccentOverlay({ accentId, dark }) {
  if (!accentId || accentId === 'none') return null;

  const col = dark ? 'rgba(255,255,255,0.38)' : 'rgba(24,24,27,0.26)';
  const soft = dark ? 'rgba(255,255,255,0.16)' : 'rgba(24,24,27,0.12)';

  if (accentId === 'stars') {
    const pts = [
      [32, 34, 9], [125, 22, 6], [240, 32, 8], [326, 44, 9],
      [22, 126, 6], [336, 142, 7], [44, 230, 8], [318, 248, 9],
      [26, 336, 7], [334, 344, 6], [46, 438, 9], [152, 464, 7],
      [266, 454, 8], [324, 442, 7]
    ];
    const dots = [
      [78, 66], [186, 44], [288, 78], [62, 184], [298, 196],
      [38, 290], [320, 298], [88, 412], [212, 442], [292, 396]
    ];
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full z-[5]"
        viewBox="0 0 360 492"
        preserveAspectRatio="none"
      >
        <g fill={col}>
          {pts.map(([x, y, r], i) => (
            <path
              key={`s-${i}`}
              d={`M${x} ${y - r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y - r}Z`}
            />
          ))}
          {dots.map(([x, y], i) => (
            <circle key={`d-${i}`} cx={x} cy={y} r="1.4" opacity="0.6" />
          ))}
        </g>
      </svg>
    );
  }

  if (accentId === 'hairline') {
    const crosses = [
      [44, 44], [180, 44], [316, 44], [44, 246],
      [316, 246], [44, 448], [180, 448], [316, 448]
    ];
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full z-[5]"
        viewBox="0 0 360 492"
        preserveAspectRatio="none"
      >
        <g stroke={soft} strokeWidth="0.8" fill="none">
          <rect x="14" y="14" width="332" height="464" strokeDasharray="3 5" />
          <path d="M14 34 L14 14 L34 14" stroke={col} />
          <path d="M326 14 L346 14 L346 34" stroke={col} />
          <path d="M14 458 L14 478 L34 478" stroke={col} />
          <path d="M326 478 L346 478 L346 458" stroke={col} />
          {crosses.map(([x, y], i) => (
            <path key={i} d={`M${x - 4.5} ${y} L${x + 4.5} ${y} M${x} ${y - 4.5} L${x} ${y + 4.5}`} stroke={col} />
          ))}
        </g>
      </svg>
    );
  }

  if (accentId === 'tape') {
    const tapes = [
      'top-3 left-3 -rotate-12 bg-[#e8e3d5]/65',
      'top-4 right-4 rotate-12 bg-[#dedad0]/60',
      'top-[44%] -left-2 rotate-90 bg-[#d4d8d4]/55',
      'top-[48%] -right-2 -rotate-90 bg-[#dcd9d2]/60',
      'bottom-5 left-5 rotate-6 bg-[#e6dfd1]/65',
      'bottom-4 right-5 -rotate-12 bg-[#d7dad8]/60'
    ];
    return (
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
        {tapes.map((cls, i) => (
          <div
            key={i}
            className={`absolute w-14 h-4 ${cls}`}
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg,transparent,transparent 4px,rgba(0,0,0,0.04) 4px,rgba(0,0,0,0.04) 8px)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
            }}
          />
        ))}
      </div>
    );
  }

  if (accentId === 'confetti') {
    // Refined muted print micro-blocks instead of bright candy confetti
    const pieces = [
      [7, 6, '#B8BCB9', 'sq'], [26, 4, '#7D909E', 'dot'], [54, 5, '#A8AF9B', 'bar'],
      [82, 7, '#18181b', 'sq'], [93, 18, '#B8BCB9', 'dot'], [5, 28, '#5C262E', 'bar'],
      [92, 36, '#D6C7B2', 'sq'], [6, 52, '#7D909E', 'dot'], [91, 56, '#A8AF9B', 'bar'],
      [4, 72, '#18181b', 'sq'], [92, 75, '#5C262E', 'dot'], [8, 90, '#7D909E', 'bar'],
      [28, 93, '#A8AF9B', 'sq'], [52, 92, '#D6C7B2', 'dot'], [78, 91, '#18181b', 'sq'],
      [91, 92, '#B8BCB9', 'bar']
    ];
    return (
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
        {pieces.map(([l, t, c, sh], i) => {
          const shapeCls =
            sh === 'dot'
              ? 'w-1.5 h-1.5 rounded-full'
              : sh === 'bar'
              ? 'w-3 h-[2px] rotate-45'
              : 'w-2 h-2 rotate-12';
          return (
            <span
              key={i}
              className={`absolute opacity-45 ${shapeCls}`}
              style={{ left: `${l}%`, top: `${t}%`, background: c }}
            />
          );
        })}
      </div>
    );
  }

  if (accentId === 'lunar') {
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full z-[5]"
        viewBox="0 0 360 492"
        preserveAspectRatio="none"
      >
        <g stroke={col} strokeWidth="0.8" fill="none">
          <ellipse cx="180" cy="246" rx="158" ry="214" strokeDasharray="3 6" opacity="0.45" />
          <path d="M22 110 Q180 42 338 118" strokeDasharray="2 5" opacity="0.45" />
          <path d="M22 390 Q180 458 338 380" strokeDasharray="2 5" opacity="0.45" />
          <circle cx="42" cy="48" r="6" opacity="0.45" />
          <circle cx="42" cy="48" r="1.5" fill={col} />
          <circle cx="316" cy="442" r="5" opacity="0.45" />
        </g>
      </svg>
    );
  }

  if (accentId === 'magazine-stickers') {
    const ink = dark ? '#f5f4f0' : '#18181b';
    const pillBg = dark ? 'rgba(255,255,255,0.1)' : 'rgba(250,249,245,0.88)';
    return (
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden select-none">
        <div
          className="absolute top-3 left-3 w-10 h-10 rounded-full border border-dashed flex flex-col items-center justify-center -rotate-12"
          style={{ borderColor: ink, background: pillBg, color: ink }}
        >
          <span className="f-mono text-[5.5px] font-bold">ALBUM</span>
          <span className="f-mono text-[8.5px] font-black leading-none">2026</span>
        </div>
        <div
          className="absolute top-3.5 right-3.5 px-2 py-1 border rotate-2 flex flex-col items-center"
          style={{ borderColor: ink, background: pillBg, color: ink }}
        >
          <div className="flex gap-[1.5px] h-3">
            <span className="w-[2px] bg-current" />
            <span className="w-[1px] bg-current" />
            <span className="w-[2.5px] bg-current" />
            <span className="w-[1px] bg-current" />
            <span className="w-[2px] bg-current" />
            <span className="w-[1px] bg-current" />
            <span className="w-[2px] bg-current" />
          </div>
          <span className="f-mono text-[5.5px] tracking-[0.2em] mt-0.5">NO.04-RAW</span>
        </div>
        <div className="absolute bottom-5 left-3.5 px-2 py-0.5 bg-zinc-900 text-[#f5f4f0] text-[7.5px] f-mono font-bold tracking-[0.18em]">
          ISO 400 // FILM
        </div>
        <div
          className="absolute bottom-5 right-3.5 px-2 py-0.5 border text-[7.5px] f-mono tracking-[0.16em]"
          style={{ borderColor: ink, background: pillBg, color: ink }}
        >
          ARCHIVE ED.
        </div>
      </div>
    );
  }

  return null;
}
