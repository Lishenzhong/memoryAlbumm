import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';
import { CANVAS_THEMES } from '../data/presets';

export default function CanvasThemePicker({ themeId, onSelectTheme, darkChrome = false }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const current = CANVAS_THEMES.find((t) => t.id === themeId) || CANVAS_THEMES[0];

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="切换全局画布桌台主题（自动记忆）"
        className={`px-2 sm:px-2.5 py-1 rounded-md border text-xs inline-flex items-center gap-1.5 transition ${
          darkChrome
            ? 'border-[#3e3831] bg-[#2a2622] text-[#e5dfd4] hover:border-[#63594d]'
            : 'border-[#dfd8cb] bg-[#fffdf9]/85 text-[#595147] hover:border-[#bfb4a2] hover:bg-[#fffdf9]'
        }`}
      >
        <span
          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
          style={{ background: current.swatch }}
        />
        <span className="hidden lg:inline whitespace-nowrap">{current.name}</span>
        <Palette className="w-3 h-3 opacity-60 hidden sm:inline lg:hidden" />
      </button>

      {open && (
        <div
          className={`absolute right-0 mt-2 w-[280px] sm:w-[310px] rounded-xl border shadow-2xl p-3 z-[70] ${
            darkChrome
              ? 'bg-[#24211d] border-[#3d3730] text-[#ede7dc]'
              : 'bg-[#f5f2eb] border-[#dfd8cb] text-[#2f2923]'
          }`}
        >
          <div
            className={`flex items-center justify-between pb-2 mb-2 border-b ${
              darkChrome ? 'border-[#3d3730]' : 'border-[#e3dcd0]'
            }`}
          >
            <div>
              <div className="text-xs font-semibold tracking-wider">全局画布桌台主题</div>
              <div className="text-[10px] opacity-60">自动记忆选择，下次打开保持一致</div>
            </div>
            <span className="f-mono text-[9.5px] opacity-55">8 THEMES</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {CANVAS_THEMES.map((t) => {
              const active = t.id === current.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectTheme(t.id);
                    setOpen(false);
                  }}
                  className={`p-1.5 rounded-lg border text-left transition relative ${
                    active
                      ? darkChrome
                        ? 'ui-sel-dark'
                        : 'ui-sel-light'
                      : darkChrome
                      ? 'border-[#38322b] hover:border-[#554c42] bg-[#2a2621]/60'
                      : 'border-[#e4ddd1] hover:border-[#cdc4b5] bg-[#faf8f4]/60 hover:bg-[#fffdf9]'
                  }`}
                >
                  <div
                    className={`h-8 rounded mb-1 border border-black/10 relative overflow-hidden ${t.cls}`}
                  >
                    {active && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#fffdf9] border border-[#c8beae] text-[#3a332b] shadow-sm flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-medium truncate">{t.name}</div>
                  <div className="text-[9.5px] opacity-55 truncate">{t.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
