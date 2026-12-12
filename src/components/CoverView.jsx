import React, { useState, useEffect } from 'react';
import { Pencil, Check } from 'lucide-react';
import { EDITORIAL_PAPER_SWATCHES, DOPAMINE_GROUPS } from '../data/presets';
import { api } from '../utils/api';
import CoverFace from './CoverFace';

export default function CoverView({
  book,
  readOnly,
  isFriendBook = false,
  darkCanvas = false,
  saveStatus,
  onBackShelf,
  onOpenSpread,
  onUpdateCover,
  onToast
}) {
  const [uploading, setUploading] = useState(false);
  const [paletteTab, setPaletteTab] = useState('editorial'); // 'editorial' | 'dopamine'
  const [editingCover, setEditingCover] = useState(false);

  useEffect(() => {
    if (readOnly && editingCover) {
      setEditingCover(false);
    }
  }, [readOnly, editingCover]);

  if (!book) return null;
  const d = book.coverDepth || 0;
  const showStudio = !readOnly && editingCover;

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImageFile(file);
      onUpdateCover({ coverImg: res.url });
      onToast?.('封面主图已更新');
    } catch (err) {
      onToast?.(err.message || '上传封面失败');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-52px)] px-4 sm:px-8 py-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div
          className={`${
            showStudio ? 'lg:col-span-7' : 'lg:col-span-12'
          } flex flex-col items-center justify-center space-y-6 py-4`}
        >
          <div className="w-full flex items-center justify-between max-w-md">
            <button
              type="button"
              onClick={onBackShelf}
              className={`px-3.5 h-8 rounded-[3px] border text-xs tracking-wider transition ${
                darkCanvas
                  ? 'bg-white/[0.04] border-white/18 text-[#ede8df] hover:border-white/45'
                  : 'bg-white/80 border-[#181715]/18 hover:border-[#181715] text-[#2e2c28]'
              }`}
            >
              ← 返回书架
            </button>
            {readOnly ? (
              <span
                className={`px-3 py-1 rounded-[2px] border text-[10px] f-mono tracking-[0.16em] ${
                  darkCanvas
                    ? 'bg-white/[0.05] border-white/18 text-[#ede8df]'
                    : 'bg-white/80 border-[#181715]/18 text-[#524e47]'
                }`}
              >
                FRIEND ARCHIVE · READ ONLY
              </span>
            ) : (
              <div className="flex items-center gap-2">
                {isFriendBook && (
                  <span
                    className={`px-2 py-0.5 rounded-[2px] border text-[10px] f-mono tracking-wider ${
                      darkCanvas
                        ? 'bg-emerald-950/60 border-emerald-700/50 text-emerald-300'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}
                  >
                    CO-EDIT
                  </span>
                )}
                {showStudio && (
                  <span className={`text-[10.5px] f-mono ${darkCanvas ? 'text-[#a39d93]' : 'text-[#78746c]'}`}>
                    {saveStatus === 'saving' ? 'SAVING...' : saveStatus === 'saved' ? '✓ SAVED' : ''}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setEditingCover((v) => !v)}
                  className={`px-3.5 h-8 rounded-[3px] text-xs inline-flex items-center gap-1.5 transition ${
                    showStudio
                      ? darkCanvas
                        ? 'ui-cta-dark'
                        : 'ui-cta-light'
                      : darkCanvas
                      ? 'bg-white/[0.04] border border-white/18 text-[#ede8df] hover:border-white/45'
                      : 'border border-[#181715]/22 bg-white text-[#181715] hover:border-[#181715]'
                  }`}
                >
                  {showStudio ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3 h-3" />}
                  <span>{showStudio ? '完成定制' : '定制封面'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="book-scene">
            <div
              onClick={onOpenSpread}
              className="closed-book cursor-pointer w-[260px] sm:w-[340px] aspect-[3/4.1] rounded-[4px] select-none shadow-[0_34px_72px_-16px_rgba(12,14,18,0.44)]"
            >
              <div className="spine-crease z-20" />
              <div className="page-thickness" />
              <CoverFace book={book} size="full" />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSpread}
            className={`px-7 py-2.5 rounded-[3px] text-xs tracking-[0.18em] transition ${
              darkCanvas ? 'ui-cta-dark' : 'ui-cta-light'
            }`}
          >
            点击精装封面 · 翻开内页 →
          </button>
        </div>

        {showStudio && (
          <aside className="lg:col-span-5 bg-[#fbfaf7] border border-[#181715]/16 shadow-[0_20px_48px_-20px_rgba(14,14,16,0.22)] rounded-[3px] p-5 sm:p-6 space-y-4 text-[#181715]">
            <div className="border-b border-[#181715]/12 pb-3 flex items-baseline justify-between">
              <div>
                <div className="text-[11px] font-semibold tracking-[0.2em] text-[#181715] f-mono">
                  COVER EDITION STUDIO
                </div>
                <div className="text-xs text-[#6e6a63] mt-0.5">
                  定制实体精装封面布纹底色、版式、刊名与主图
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs gap-2 border-b border-[#181715]/10 pb-2">
                <div className="flex items-center gap-4 text-[11px]">
                  {[
                    ['editorial', '出版纸色'],
                    ['dopamine', '多巴胺配色']
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPaletteTab(k)}
                      className={`pb-1 border-b-2 transition ${
                        paletteTab === k
                          ? 'border-[#181715] text-[#181715] font-semibold'
                          : 'border-transparent text-[#78746c] hover:text-[#181715]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateCover({ coverBg: '#FFFFFF', coverDepth: 0 })}
                  className={`px-2.5 py-1 rounded-[2px] border text-[10.5px] transition ${
                    book.coverBg === '#FFFFFF'
                      ? 'ui-sel-light'
                      : 'border-[#181715]/15 bg-white text-[#5c5852] hover:border-[#181715]/45'
                  }`}
                >
                  纯白
                </button>
              </div>

              {paletteTab === 'editorial' ? (
                <div className="grid grid-cols-8 gap-1.5">
                  {EDITORIAL_PAPER_SWATCHES.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      title={`${c.name} ${c.hex}`}
                      onClick={() => onUpdateCover({ coverBg: c.hex })}
                      className={`h-6 rounded-[2px] border border-black/15 transition ${
                        book.coverBg === c.hex ? 'ring-2 ring-offset-1 ring-[#181715] scale-105' : ''
                      }`}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  {DOPAMINE_GROUPS.map((grp) => (
                    <div key={grp.name} className="p-1.5 rounded-[3px] bg-white border border-[#181715]/12 space-y-1">
                      <div className="text-[9.5px] text-[#6e6a63] text-center truncate">{grp.name}</div>
                      <div className="flex justify-center gap-1">
                        {grp.colors.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            title={`${grp.name} ${hex}`}
                            onClick={() => onUpdateCover({ coverBg: hex })}
                            className={`w-5 h-5 rounded-full border border-black/15 transition ${
                              book.coverBg === hex ? 'ring-2 ring-offset-1 ring-[#181715] scale-110' : ''
                            }`}
                            style={{ background: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-1 space-y-1">
                <div className="flex justify-between text-xs text-[#6e6a63]">
                  <span>封面底色深浅度</span>
                  <span className="f-mono text-[#181715]">
                    {d === 0 ? '标准 (0)' : d > 0 ? `加深 +${d}` : `变浅 ${d}`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-35"
                  max="35"
                  value={d}
                  onChange={(e) => onUpdateCover({ coverDepth: Number(e.target.value) })}
                  className="w-full h-1 bg-[#181715]/15 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                ['corner', '右上画窗'],
                ['center', '居中拱门'],
                ['full', '满幅画报']
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateCover({ coverLayout: id })}
                  className={`py-2 rounded-[3px] text-xs border transition ${
                    book.coverLayout === id
                      ? 'ui-sel-light'
                      : 'border-[#181715]/14 bg-white text-[#5c5852] hover:border-[#181715]/45'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={book.title}
                onChange={(e) => onUpdateCover({ title: e.target.value })}
                placeholder="刊物书名"
                className="w-full px-3 py-2 rounded-[3px] bg-white border border-[#181715]/18 text-xs text-[#181715] focus:outline-none focus:border-[#181715]"
              />
              <input
                type="text"
                value={book.sub}
                onChange={(e) => onUpdateCover({ sub: e.target.value })}
                placeholder="期号 / 副标题"
                className="w-full px-3 py-2 rounded-[3px] bg-white border border-[#181715]/18 text-xs text-[#181715] focus:outline-none focus:border-[#181715]"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#181715]/12 text-xs">
              <span className="text-[#5c5852]">封面主图</span>
              <label className="cursor-pointer px-4 py-1.5 rounded-[3px] ui-cta-light text-xs transition">
                {uploading ? '上传中...' : '上传本地图片'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  className="hidden"
                  onChange={handleCoverUpload}
                />
              </label>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
