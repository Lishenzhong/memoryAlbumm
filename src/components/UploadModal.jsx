import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, ArrowDown, Trash2, Upload, Sparkles } from 'lucide-react';
import { api } from '../utils/api';
import { analyzePhotosFocalMetaBatch } from '../utils/focalDetector';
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
  const sessionUploadsRef = useRef(new Set());
  const prevOpenRef = useRef(false);

  const cleanupDraftUrls = (urls) => {
    const targets = (urls || []).filter((u) => sessionUploadsRef.current.has(u));
    if (!targets.length) return;
    targets.forEach((u) => sessionUploadsRef.current.delete(u));
    api.cleanupUploads(targets).catch(() => {});
  };

  const handleCloseModal = () => {
    if (uploading || generating) return;
    cleanupDraftUrls(Array.from(sessionUploadsRef.current));
    onClose();
  };

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      sessionUploadsRef.current = new Set();
      setItems((initialPhotos || []).map((p) => ({ ...p })));
    }
    prevOpenRef.current = open;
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
        if (res.url?.startsWith('/uploads/')) {
          sessionUploadsRef.current.add(res.url);
        }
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
    cleanupDraftUrls(Array.from(sessionUploadsRef.current));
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
    const target = items[idx];
    if (target?.img) {
      cleanupDraftUrls([target.img]);
    }
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateCaption = (idx, val) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, caption: val } : it)));
  };

  const handleGenerateClick = async () => {
    if (!items.length || generating) return;
    setGenerating(true);
    try {
      const rawPhotos = items.slice(0, 7);
      const usedUrls = new Set(rawPhotos.map((p) => p.img));
      const [analysis, focalMap] = await Promise.all([
        analyzePhotosAndSuggestColor(rawPhotos.map((p) => p.img)),
        analyzePhotosFocalMetaBatch(rawPhotos.map((p) => p.img))
      ]);
      const photos = rawPhotos.map((ph) => {
        const isDefaultFocal = (ph.focalX ?? 50) === 50 && (ph.focalY ?? 50) === 50;
        const m = focalMap[ph.img];
        if (isDefaultFocal && m) {
          return { ...ph, focalX: m.focalX, focalY: m.focalY };
        }
        return ph;
      });
      const tpl = recommendTemplateForPhotos(photos.length, analysis.orientation);
      const unused = Array.from(sessionUploadsRef.current).filter((u) => !usedUrls.has(u));
      if (unused.length) api.cleanupUploads(unused).catch(() => {});
      sessionUploadsRef.current.clear();
      onGenerate(side, photos, tpl, analysis);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141416]/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseModal();
      }}
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-[#fbfaf7] rounded-[3px] shadow-[0_28px_72px_-16px_rgba(14,14,16,0.36)] border border-[#181715]/18 overflow-hidden flex flex-col text-[#181715]">
        <div className="px-6 py-4 border-b border-[#181715]/12 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-wider text-[#181715] f-serif">
              {side === 'left' ? '左页' : '右页'} · 上传照片（≤7张）与配文
            </h2>
            <p className="text-xs text-[#6e6a63] mt-0.5">
              生成后可在工作台右侧实时切换 60 款实体刊物与主题模板、无损精修裁剪与分类贴纸
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            className="w-7 h-7 rounded-[2px] border border-[#181715]/14 bg-white hover:border-[#181715]/50 text-[#5c5852] flex items-center justify-center text-xs transition"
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
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-[3px] p-3.5 border border-[#181715]/14">
            <label
              className={`cursor-pointer px-4 py-2 rounded-[3px] ui-cta-light text-xs inline-flex items-center gap-1.5 transition ${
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
              <span className="text-[#6e6a63]">快速试样：</span>
              {[1, 2, 3, 5, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => fillSamples(n)}
                  className="px-2.5 py-1 rounded-[2px] bg-[#fbfaf7] border border-[#181715]/15 hover:border-[#181715] text-[#2e2c28] transition"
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
                  className="flex items-center gap-3 p-2.5 rounded-[3px] border border-[#181715]/14 bg-white"
                >
                  <div className="w-14 h-14 rounded-[2px] overflow-hidden shrink-0 bg-[#f0ede6] border border-[#181715]/10">
                    <img
                      src={resolvePhotoSrc(it.img)}
                      alt={`draft-${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex justify-between items-center text-[11px] text-[#6e6a63]">
                      <span className="f-mono">PLATE 0{idx + 1}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, -1)}
                          className="p-1 rounded-[2px] hover:bg-[#181715]/6 disabled:opacity-30"
                          title="上移"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === items.length - 1}
                          onClick={() => moveItem(idx, 1)}
                          className="p-1 rounded-[2px] hover:bg-[#181715]/6 disabled:opacity-30"
                          title="下移"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="text-red-600 hover:underline inline-flex items-center gap-0.5 ml-1"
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
                      className="w-full px-3 py-1.5 rounded-[2px] bg-[#fbfaf7] border border-[#181715]/15 text-xs text-[#181715] focus:outline-none focus:border-[#181715]"
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-xs text-[#6e6a63] border border-dashed border-[#181715]/22 rounded-[3px] bg-white/70">
                拖拽图片到此处，点击上方按钮上传 1～7 张照片，或点击「快速试样」预览
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#181715]/12 bg-[#f4f2ed] flex items-center justify-between">
          <span className="text-xs f-mono text-[#6e6a63]">SELECTED {items.length} / 7</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 rounded-[3px] border border-[#181715]/18 bg-white text-xs text-[#5c5852] hover:border-[#181715] transition"
            >
              取消
            </button>
            <button
              type="button"
              disabled={items.length === 0 || uploading || generating}
              onClick={handleGenerateClick}
              className="px-5 py-2 rounded-[3px] ui-cta-light text-xs disabled:opacity-40 inline-flex items-center gap-1.5 transition"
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
