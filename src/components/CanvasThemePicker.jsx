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
        className={`px-2 sm:px-2.5 h-7 rounded-[3px] border text-[11px] inline-flex items-center gap-1.5 transition ${
          darkChrome
            ? 'border-white/15 bg-white/[0.04] text-[#ede8df] hover:border-white/35 hover:bg-white/[0.08]'
            : 'border-[#181715]/15 bg-white/75 text-[#2e2c28] hover:border-[#181715]/45 hover:bg-white'
        }`}
      >
        <span
          className="w-3 h-3 rounded-full border border-black/20 shrink-0"
          style={{ background: current.swatch }}
        />
        <span className="hidden lg:inline whitespace-nowrap">{current.name}</span>
        <Palette className="w-3 h-3 opacity-60 hidden sm:inline lg:hidden" />
      </button>

      {open && (
        <div
          className={`absolute right-0 mt-2 w-[280px] sm:w-[316px] rounded-[3px] border shadow-2xl p-3.5 z-[70] ${
            darkChrome
              ? 'bg-[#17171a] border-white/15 text-[#f2eee7]'
              : 'bg-[#fbfaf7] border-[#181715]/18 text-[#181715]'
          }`}
        >
          <div
            className={`flex items-center justify-between pb-2.5 mb-2.5 border-b ${
              darkChrome ? 'border-white/12' : 'border-[#181715]/10'
            }`}
          >
            <div>
              <div className="text-xs font-semibold tracking-wider f-serif">全局画布桌台主题</div>
              <div className="text-[10px] opacity-55">自动记忆选择，下次打开保持一致</div>
            </div>
            <span className="f-mono text-[9.5px] opacity-50">08 / THEMES</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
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
                  className={`p-1.5 rounded-[3px] border text-left transition relative ${
                    active
                      ? darkChrome
                        ? 'ui-sel-dark'
                        : 'ui-sel-light'
                      : darkChrome
                      ? 'border-white/10 hover:border-white/30 bg-white/[0.03]'
                      : 'border-[#181715]/10 hover:border-[#181715]/35 bg-white/70 hover:bg-white'
                  }`}
                >
                  <div
                    className={`h-8 rounded-[2px] mb-1.5 border border-black/10 relative overflow-hidden ${t.cls}`}
                  >
                    {active && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#181715] text-[#faf8f4] flex items-center justify-center">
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
