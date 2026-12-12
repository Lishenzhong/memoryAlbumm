import React from 'react';
import { X } from 'lucide-react';
import { StickerGraphic } from '../data/stickers';

export default function StickerLayer({
  stickers = [],
  side,
  activeEditing = false,
  selectedStickerId = null,
  readOnly = false,
  exportMode = false,
  layerFilter = 'front', // 'front' | 'back'
  onSelectSticker,
  onStartStickerDrag,
  onDeleteSticker
}) {
  const filtered = stickers.filter((s) => (s.layer || 'front') === layerFilter);
  if (!filtered.length) return null;

  const interactive = !readOnly && !exportMode;
  const zCls = layerFilter === 'back' ? 'z-[8]' : 'z-[45]';

  return (
    <div className={`pointer-events-none absolute inset-0 ${zCls} overflow-hidden`}>
      {filtered.map((st) => {
        const isSel = activeEditing && selectedStickerId === st.uid && interactive;
        const scale = ((st.scale ?? 100) / 100).toFixed(2);
        const rotate = st.rotate ?? 0;
        const opacity = (st.opacity ?? 100) / 100;
        const sx = st.x ?? 50;
        const sy = st.y ?? 50;

        // Edge-aware anchor on un-rotated/un-scaled outer container so the delete button
        // stays crisp 20x20px, 100% opacity, and NEVER clipped by page overflow-hidden
        const btnPosCls = `${sy < 16 ? 'bottom-0' : 'top-0'} ${sx > 74 ? 'left-0' : 'right-0'}`;

        return (
          <div
            key={st.uid}
            onMouseDown={(e) => {
              if (!interactive || e.target.closest?.('button')) return;
              onStartStickerDrag?.(e, side, st.uid);
            }}
            onTouchStart={(e) => {
              if (!interactive || e.target.closest?.('button')) return;
              onStartStickerDrag?.(e, side, st.uid);
            }}
            onClick={(e) => {
              if (!interactive || e.target.closest?.('button')) return;
              e.stopPropagation();
              onSelectSticker?.(side, st.uid, e);
            }}
            className={`group absolute select-none ${
              interactive ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
            } ${isSel ? 'z-50' : interactive ? 'hover:z-40' : ''}`}
            style={{
              left: `${sx}%`,
              top: `${sy}%`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <div
              className={`transition-shadow ${
                isSel
                  ? 'ring-2 ring-[#b5a690] ring-offset-2 ring-offset-[#faf8f4]/80 shadow-sm'
                  : interactive
                  ? 'group-hover:ring-1 group-hover:ring-[#a99a84]/60'
                  : ''
              }`}
              style={{
                transform: `rotate(${rotate}deg) scale(${scale})`,
                opacity
              }}
            >
              <StickerGraphic stickerId={st.stickerId} />
            </div>
            {interactive && (
              <button
                type="button"
                title="删除贴纸"
                aria-label="删除贴纸"
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSticker?.(side, st.uid);
                }}
                className={`absolute ${btnPosCls} z-50 w-5 h-5 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white border-2 border-white flex items-center justify-center shadow-md cursor-pointer transition-opacity ${
                  isSel
                    ? 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
                }`}
              >
                <X className="w-3 h-3 stroke-[2.6]" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
