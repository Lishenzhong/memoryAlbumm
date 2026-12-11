import React, { useState } from 'react';
import { Download, Printer, FileImage } from 'lucide-react';
import { exportElementToPng } from '../utils/exportUtils';

export default function ExportModal({
  open,
  book,
  spreadIdx,
  leftPageRef,
  rightPageRef,
  spreadRef,
  onClose,
  onToast
}) {
  const [busy, setBusy] = useState('');

  if (!open || !book) return null;

  const safeTitle = (book.title || 'flipzine').replace(/[^\w\u4e00-\u9fa5-]+/g, '_');

  const handleExportPng = async (key, el, suffix) => {
    setBusy(key);
    try {
      await exportElementToPng(el, `${safeTitle}-${suffix}.png`);
      onToast?.(`已导出高清图片：${safeTitle}-${suffix}.png`);
      onClose();
    } catch (err) {
      onToast?.(err.message || '导出 PNG 失败');
    } finally {
      setBusy('');
    }
  };

  const handlePrintPdf = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 180);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26211b]/45 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#f7f4ee] rounded-2xl shadow-[0_24px_60px_-16px_rgba(52,44,32,0.24)] border border-[#e2dbd0] overflow-hidden text-[#2f2923]">
        <div className="px-6 py-4 border-b border-[#e5dfd3] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#2e2822]">导出高清画页与整本 PDF</h3>
            <p className="text-xs text-[#857b6e] mt-0.5">
              当前：《{book.title}》 · 第 {spreadIdx + 1} 跨页
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-md bg-[#ece7dd] hover:bg-[#e3dcd0] text-[#6d6559] flex items-center justify-center text-xs transition"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => handleExportPng('left', leftPageRef.current, `P${spreadIdx * 2 + 1}`)}
              className="p-3.5 rounded-xl bg-[#fffdf9] border border-[#e4ddd1] hover:border-[#c8beae] hover:shadow-sm text-left space-y-1 transition disabled:opacity-50"
            >
              <FileImage className="w-4 h-4 text-[#5c5348]" />
              <div className="text-xs font-semibold text-[#2e2822]">
                {busy === 'left' ? '导出中...' : `导出左页 PNG (P${spreadIdx * 2 + 1})`}
              </div>
              <div className="text-[11px] text-[#8a8072]">2.5× 超清无损画质</div>
            </button>

            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => handleExportPng('right', rightPageRef.current, `P${spreadIdx * 2 + 2}`)}
              className="p-3.5 rounded-xl bg-[#fffdf9] border border-[#e4ddd1] hover:border-[#c8beae] hover:shadow-sm text-left space-y-1 transition disabled:opacity-50"
            >
              <FileImage className="w-4 h-4 text-[#5c5348]" />
              <div className="text-xs font-semibold text-[#2e2822]">
                {busy === 'right' ? '导出中...' : `导出右页 PNG (P${spreadIdx * 2 + 2})`}
              </div>
              <div className="text-[11px] text-[#8a8072]">2.5× 超清无损画质</div>
            </button>
          </div>

          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => handleExportPng('spread', spreadRef.current, `Spread-${spreadIdx + 1}`)}
            className="w-full p-3.5 rounded-xl bg-[#fffdf9] border border-[#e4ddd1] hover:border-[#c8beae] hover:shadow-sm flex items-center justify-between transition disabled:opacity-50"
          >
            <div className="flex items-center gap-3">
              <Download className="w-4 h-4 text-[#5c5348]" />
              <div className="text-left">
                <div className="text-xs font-semibold text-[#2e2822]">
                  {busy === 'spread' ? '正在渲染高清跨页...' : '导出当前双页完整跨页 PNG'}
                </div>
                <div className="text-[11px] text-[#8a8072]">含中缝书脊光影与全部配文贴纸</div>
              </div>
            </div>
            <span className="text-[11px] f-mono text-[#8a8072]">PNG</span>
          </button>

          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={handlePrintPdf}
            className="w-full p-3.5 rounded-xl ui-cta-light flex items-center justify-between transition"
          >
            <div className="flex items-center gap-3">
              <Printer className="w-4 h-4 text-[#4c443a]" />
              <div className="text-left">
                <div className="text-xs font-semibold text-[#2a241e]">导出整本纪念册 PDF</div>
                <div className="text-[11px] text-[#6d6458]">
                  自动排版封面 + 全书 {book.spreads?.length || 1} 跨页，在打印窗口选择「另存为 PDF」即可
                </div>
              </div>
            </div>
            <span className="text-[11px] f-mono text-[#5c5348]">PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
