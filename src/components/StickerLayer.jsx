import React from 'react';
import { X } from 'lucide-react';
import { renderStickerGraphic } from '../data/stickers';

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

        return (
          <div
            key={st.uid}
            onMouseDown={(e) => interactive && onStartStickerDrag?.(e, side, st.uid)}
            onTouchStart={(e) => interactive && onStartStickerDrag?.(e, side, st.uid)}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onSelectSticker?.(side, st.uid, e);
            }}
            className={`pointer-events-auto absolute select-none transition-shadow ${
              interactive ? 'cursor-grab active:cursor-grabbing' : ''
            } ${
              isSel
                ? 'ring-1 ring-[#a99a84] ring-offset-2 ring-offset-[#faf8f4]/80 shadow-sm'
                : interactive
                ? 'hover:ring-1 hover:ring-[#a99a84]/50'
                : ''
            }`}
            style={{
              left: `${st.x ?? 50}%`,
              top: `${st.y ?? 50}%`,
              transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
              opacity
            }}
          >
            {renderStickerGraphic(st.stickerId)}
            {isSel && (
              <button
                type="button"
                title="删除贴纸"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSticker?.(side, st.uid);
                }}
                className="absolute -top-2.5 -right-2.5 w-4 h-4 rounded-full bg-[#fffdf9] border border-[#c8beae] text-[#5c5348] flex items-center justify-center shadow-sm hover:border-red-400 hover:text-red-600"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
