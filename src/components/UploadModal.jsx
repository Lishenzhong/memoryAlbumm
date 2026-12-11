import React, { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown, Trash2, Upload, Sparkles } from 'lucide-react';
import { api } from '../utils/api';
import {
  SAMPLE_KEYS,
  createPhotoItem,
  resolvePhotoSrc,
  analyzePhotosAndSuggestColor,
  recommendTemplateForPhotos
} from '../utils/colorAnalyzer';

const SAMPLE_CAPTIONS = [
  '午后的东京街角，建筑阴影落在石膏墙面上。',
  '35mm 胶片记录下微风穿过树影的瞬间。',
  '日落前的城市天际线与微凉空气。',
  '转角咖啡馆的手冲香气与黑胶唱片。',
  '周末午后的公园长椅与旧杂志。',
  '杉木林深处的安静光斑。',
  '深夜霓虹闪烁的街口，PORTRA 400。'
];

export default function UploadModal({ open, side, initialPhotos, onClose, onGenerate, onToast }) {
  const [items, setItems] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (open) {
      setItems((initialPhotos || []).map((p) => ({ ...p })));
    }
  }, [open, initialPhotos]);

  if (!open) return null;

  const remain = Math.max(0, 7 - items.length);

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    const cap = Math.max(0, 7 - items.length);
    if (cap === 0) {
      onToast?.('每页最多 7 张照片');
      return;
    }
    if (files.length > cap) {
      onToast?.(`每页最多 7 张，已选取前 ${cap} 张`);
    }
    const picked = files.slice(0, cap);
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of picked) {
        const res = await api.uploadImageFile(file);
        uploaded.push(createPhotoItem(res.url, ''));
      }
      setItems((prev) => [...prev, ...uploaded].slice(0, 7));
    } catch (err) {
      onToast?.(err.message || '图片上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer?.files);
  };

  const fillSamples = (n) => {
    setItems(
      Array.from({ length: n }, (_, i) =>
        createPhotoItem(`sample:${SAMPLE_KEYS[i % SAMPLE_KEYS.length]}`, SAMPLE_CAPTIONS[i] || '')
      )
    );
  };

  const moveItem = (idx, dir) => {
    setItems((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateCaption = (idx, val) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, caption: val } : it)));
  };

  const handleGenerateClick = async () => {
    if (!items.length || generating) return;
    setGenerating(true);
    try {
      const photos = items.slice(0, 7);
      const analysis = await analyzePhotosAndSuggestColor(photos.map((p) => p.img));
      const tpl = recommendTemplateForPhotos(photos.length, analysis.orientation);
      onGenerate(side, photos, tpl, analysis);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26211b]/45 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-[#f7f4ee] rounded-2xl shadow-[0_24px_60px_-16px_rgba(52,44,32,0.24)] border border-[#e2dbd0] overflow-hidden flex flex-col text-[#2f2923]">
        <div className="px-6 py-4 border-b border-[#e5dfd3] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold tracking-wider text-[#2e2822]">
              {side === 'left' ? '左页' : '右页'} · 上传照片（≤7张）与配文
            </h2>
            <p className="text-xs text-[#7c7367] mt-0.5">
              生成后可在工作台右侧实时切换 26 款潮流/实体刊物模板、无损精修裁剪与拖拽贴纸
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

        <div
          className={`p-6 overflow-y-auto space-y-4 flex-1 transition ${
            dragOver ? 'bg-[#ede8df]' : ''
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#faf8f4] rounded-xl p-3.5 border border-[#e4ddd1]">
            <label
              className={`cursor-pointer px-4 py-2 rounded-lg ui-cta-light text-xs inline-flex items-center gap-1.5 transition ${
                uploading || remain === 0 ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {uploading ? '正在高清压缩并上传...' : `+ 上传本地图片（还可选 ${remain} 张）`}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading || remain === 0}
                className="hidden"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[#8a8072]">快速试样：</span>
              {[1, 2, 3, 5, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => fillSamples(n)}
                  className="px-2.5 py-1 rounded-md bg-[#fffdf9] border border-[#e2dbd0] hover:border-[#c8beae] hover:shadow-sm text-[#595147] transition"
                >
                  {n}张
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {items.length > 0 ? (
              items.map((it, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-[#e4ddd1] bg-[#fffdf9]"
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[#eee9df]">
                    <img
                      src={resolvePhotoSrc(it.img)}
                      alt={`draft-${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex justify-between items-center text-[11px] text-[#8a8072]">
                      <span className="f-mono">PLATE 0{idx + 1}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, -1)}
                          className="p-1 rounded hover:bg-[#f2eee6] disabled:opacity-30"
                          title="上移"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === items.length - 1}
                          onClick={() => moveItem(idx, 1)}
                          className="p-1 rounded hover:bg-[#f2eee6] disabled:opacity-30"
                          title="下移"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="text-red-500 hover:underline inline-flex items-center gap-0.5 ml-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>移除</span>
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={it.caption || ''}
                      onChange={(e) => updateCaption(idx, e.target.value)}
                      placeholder="输入图注配文（可留空，生成后随时精调字体与样式）"
                      className="w-full px-3 py-1.5 rounded-md bg-[#faf8f4] border border-[#e4ddd1] text-xs text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-xs text-[#8a8072] border border-dashed border-[#d8cfc0] rounded-xl bg-[#faf8f4]/60">
                拖拽图片到此处，点击上方按钮上传 1～7 张照片，或点击「快速试样」预览
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#e5dfd3] bg-[#f2eee6] flex items-center justify-between">
          <span className="text-xs f-mono text-[#7c7367]">SELECTED {items.length} / 7</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#dfd8cb] bg-[#fffdf9] text-xs text-[#6d6559] hover:border-[#c3b8a6] transition"
            >
              取消
            </button>
            <button
              type="button"
              disabled={items.length === 0 || uploading || generating}
              onClick={handleGenerateClick}
              className="px-5 py-2 rounded-lg ui-cta-light text-xs disabled:opacity-40 inline-flex items-center gap-1.5 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{generating ? '正在分析色彩与版式...' : '生成并进入实时工作台 →'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
