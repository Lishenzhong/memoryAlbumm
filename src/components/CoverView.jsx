import React, { useState } from 'react';
import { Pencil, Check } from 'lucide-react';
import { EDITORIAL_PAPER_SWATCHES, DOPAMINE_GROUPS } from '../data/presets';
import { api } from '../utils/api';
import CoverFace from './CoverFace';

export default function CoverView({
  book,
  readOnly,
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
              className={`px-3.5 py-1.5 rounded-lg border text-xs transition ${
                darkCanvas
                  ? 'bg-[#2a2622] border-[#3f3932] text-[#e5dfd4] hover:border-[#665c4f]'
                  : 'bg-[#fffdf9]/90 border-[#dfd8cb] hover:border-[#c3b8a6] text-[#595147]'
              }`}
            >
              ← 返回书架
            </button>
            {readOnly ? (
              <span
                className={`px-3 py-1 rounded-md border text-[11px] f-mono tracking-wider ${
                  darkCanvas
                    ? 'bg-[#342f29] border-[#524a40] text-[#ede7dc]'
                    : 'bg-[#ebe4d7] border-[#d8cebd] text-[#534a3f]'
                }`}
              >
                FRIEND ARCHIVE · READ ONLY
              </span>
            ) : (
              <div className="flex items-center gap-2">
                {showStudio && (
                  <span className={`text-[11px] f-mono ${darkCanvas ? 'text-[#9e9588]' : 'text-[#8c8275]'}`}>
                    {saveStatus === 'saving' ? 'SAVING...' : saveStatus === 'saved' ? '✓ SAVED' : ''}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setEditingCover((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 transition ${
                    showStudio
                      ? darkCanvas
                        ? 'ui-cta-dark'
                        : 'ui-cta-light'
                      : darkCanvas
                      ? 'bg-[#2a2622] border border-[#3f3932] text-[#e5dfd4] hover:border-[#665c4f]'
                      : 'ui-sel-light hover:bg-[#faf6ee]'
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
              className="closed-book cursor-pointer w-[260px] sm:w-[340px] aspect-[3/4.1] rounded-[4px] select-none shadow-[0_34px_72px_-16px_rgba(12,14,18,0.42)]"
            >
              <div className="spine-crease z-20" />
              <div className="page-thickness" />
              <CoverFace book={book} size="full" />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSpread}
            className={`px-7 py-2.5 rounded-lg text-xs tracking-[0.18em] transition ${
              darkCanvas ? 'ui-cta-dark' : 'ui-cta-light'
            }`}
          >
            点击精装封面 · 翻开内页 →
          </button>
        </div>

        {showStudio && (
          <aside className="lg:col-span-5 bg-[#f5f2eb] border border-[#e3dcd0] shadow-[0_14px_36px_-14px_rgba(58,49,36,0.16)] rounded-2xl p-5 sm:p-6 space-y-4 text-[#352f28]">
            <div className="border-b border-[#e4ddd1] pb-3">
              <div className="text-xs font-bold tracking-[0.16em] text-[#2e2822] f-mono">
                COVER EDITION STUDIO
              </div>
              <div className="text-xs text-[#80766a] mt-0.5">
                定制实体精装封面布纹底色、版式、刊名与主图
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#ece7dd] border border-[#e1d9cc] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPaletteTab('editorial')}
                    className={`px-2.5 py-1 rounded-md border transition ${
                      paletteTab === 'editorial' ? 'ui-sel-light' : 'border-transparent text-[#786f63]'
                    }`}
                  >
                    出版纸色
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaletteTab('dopamine')}
                    className={`px-2.5 py-1 rounded-md border transition ${
                      paletteTab === 'dopamine' ? 'ui-sel-light' : 'border-transparent text-[#786f63]'
                    }`}
                  >
                    多巴胺配色
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateCover({ coverBg: '#FFFFFF', coverDepth: 0 })}
                  className={`px-2.5 py-1 rounded-md border text-[11px] transition ${
                    book.coverBg === '#FFFFFF'
                      ? 'ui-sel-light'
                      : 'border-[#e4ddd1] bg-[#faf8f4] text-[#6d6559] hover:border-[#cfc5b5]'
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
                      className={`h-6 rounded border border-black/15 transition ${
                        book.coverBg === c.hex ? 'ring-2 ring-offset-1 ring-[#8e7f6b] shadow-sm scale-105' : ''
                      }`}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  {DOPAMINE_GROUPS.map((grp) => (
                    <div key={grp.name} className="p-1.5 rounded-lg bg-[#faf8f4] border border-[#e4ddd1] space-y-1">
                      <div className="text-[9.5px] text-[#7c7367] text-center truncate">{grp.name}</div>
                      <div className="flex justify-center gap-1">
                        {grp.colors.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            title={`${grp.name} ${hex}`}
                            onClick={() => onUpdateCover({ coverBg: hex })}
                            className={`w-5 h-5 rounded-full border border-black/15 transition ${
                              book.coverBg === hex ? 'ring-2 ring-offset-1 ring-[#8e7f6b] shadow-sm scale-110' : ''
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
                <div className="flex justify-between text-xs text-[#7c7367]">
                  <span>封面底色深浅度</span>
                  <span className="f-mono">
                    {d === 0 ? '标准 (0)' : d > 0 ? `加深 +${d}` : `变浅 ${d}`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-35"
                  max="35"
                  value={d}
                  onChange={(e) => onUpdateCover({ coverDepth: Number(e.target.value) })}
                  className="w-full h-1 bg-[#e4ddd1] rounded cursor-pointer"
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
                  className={`py-2 rounded-lg text-xs border transition ${
                    book.coverLayout === id
                      ? 'ui-sel-light'
                      : 'border-[#e6dfd3] bg-[#faf8f4]/70 text-[#6e665a] hover:bg-[#fffdf9] hover:border-[#d3c9b8]'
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
                className="w-full px-3 py-2 rounded-lg bg-[#fffdf9] border border-[#dfd8cb] text-xs text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
              />
              <input
                type="text"
                value={book.sub}
                onChange={(e) => onUpdateCover({ sub: e.target.value })}
                placeholder="期号 / 副标题"
                className="w-full px-3 py-2 rounded-lg bg-[#fffdf9] border border-[#dfd8cb] text-xs text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#e4ddd1] text-xs">
              <span className="text-[#6d6559]">封面主图</span>
              <label className="cursor-pointer px-3.5 py-1.5 rounded-lg ui-cta-light text-xs transition">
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
