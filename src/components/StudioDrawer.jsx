import React, { useState } from 'react';
import {
  Scissors,
  Upload,
  Trash2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  X,
  Layers
} from 'lucide-react';
import {
  EDITORIAL_PAPER_SWATCHES,
  DOPAMINE_GROUPS,
  GRADIENT_PRESETS,
  TEXTURE_PRESETS,
  ACCENTS,
  FRAMES,
  CAPTION_THEMES,
  FONTS,
  CAPTION_COLORS,
  TEMPLATES,
  getTemplatesForCount,
  normalizeCaptionTheme
} from '../data/presets';
import {
  STICKER_CATEGORIES,
  STICKER_CATALOG,
  renderStickerGraphic
} from '../data/stickers';
import { api } from '../utils/api';

export default function StudioDrawer({
  mobileSheet = false,
  activeTool,
  darkStudio,
  editingSide,
  page,
  selectedPhotoIdx,
  selectedStickerId,
  onChangeSide,
  onCloseDrawer,
  onSelectPhotoIdx,
  onOpenUploadModal,
  onOpenCropModal,
  onApplyTemplate,
  onSetPageBg,
  onSetPageDepth,
  onSetPageAccent,
  onUpdatePhoto,
  onResetCaptionPos,
  onAddSticker,
  onUpdateSticker,
  onDeleteSticker,
  onToast
}) {
  const [bgSubTab, setBgSubTab] = useState('editorial'); // 'editorial' | 'dopamine' | 'gradient' | 'texture'
  const [stickerCat, setStickerCat] = useState('all');
  const [replacing, setReplacing] = useState(false);

  if (!activeTool) return null;

  const isEmptyPage = !page || page.empty || !page.photos?.length;
  const photos = page?.photos || [];
  const safeIdx = Math.min(selectedPhotoIdx, Math.max(0, photos.length - 1));
  const ph = photos[safeIdx];
  const avail = isEmptyPage ? [] : getTemplatesForCount(photos.length);
  const tpl = TEMPLATES.find((t) => t.id === page?.templateId);
  const curAccent = page?.accent ?? (tpl?.defaultAccent || 'none');
  const curBgType = page?.bgType || 'solid';
  const d = page?.bgDepth || 0;

  const stickers = page?.stickers || [];
  const selectedSticker = stickers.find((s) => s.uid === selectedStickerId) || null;
  const filteredStickers =
    stickerCat === 'all' ? STICKER_CATALOG : STICKER_CATALOG.filter((s) => s.cat === stickerCat);

  const panelCls = darkStudio
    ? `bg-[#24211d] ${mobileSheet ? '' : 'border-l'} border-[#36312b] text-[#ede7dc]`
    : `bg-[#f5f2eb] ${mobileSheet ? '' : 'border-l'} border-[#e4ddd1] text-[#352f28]`;
  const mutedCls = darkStudio ? 'text-[#a3998c]' : 'text-[#7c7367]';
  const dividerCls = darkStudio ? 'border-[#36312b]' : 'border-[#e4ddd1]';
  const btnIdleCls = darkStudio
    ? 'border-[#38332c] bg-[#2a2621]/70 text-[#b4aa9c] hover:border-[#554c42] hover:text-[#f0eae0]'
    : 'border-[#e6dfd3] bg-[#faf8f4]/60 text-[#6e665a] hover:bg-[#fffdf9] hover:border-[#d3c9b8] hover:text-[#2e2822]';
  const btnActiveCls = darkStudio ? 'ui-sel-dark' : 'ui-sel-light';
  const btnCtaCls = darkStudio ? 'ui-cta-dark' : 'ui-cta-light';

  const toolTitleMap = {
    layout: '排版模板 · LAYOUTS',
    photo: '照片与裁剪 · PHOTO',
    type: '刊物文字 · TYPE',
    sticker: '潮流贴纸 · STICKERS',
    paper: '纸张与底色 · PAPER'
  };

  const handleReplacePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReplacing(true);
    try {
      const res = await api.uploadImageFile(file);
      onUpdatePhoto({ img: res.url, origImg: res.url, focalX: 50, focalY: 50 }, true);
      onToast?.(`已替换第 ${safeIdx + 1} 张照片`);
    } catch (err) {
      onToast?.(err.message || '替换失败');
    } finally {
      setReplacing(false);
    }
  };

  return (
    <aside
      className={`${
        mobileSheet ? 'w-full' : 'w-[280px] shrink-0'
      } h-full flex flex-col overflow-hidden ${panelCls}`}
    >
      {/* Drawer Header */}
      <div className={`px-4 py-3 border-b ${dividerCls} flex items-center justify-between shrink-0`}>
        <span className="f-mono text-[10px] tracking-[0.18em] font-semibold">
          {toolTitleMap[activeTool]}
        </span>
        <button
          type="button"
          onClick={onCloseDrawer}
          className={`w-6 h-6 rounded flex items-center justify-center transition ${
            darkStudio ? 'hover:bg-[#342f29] text-[#a3998c]' : 'hover:bg-[#ebe5da] text-[#7c7367]'
          }`}
          title="收起工具抽屉"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Active Side Selector (Left / Right) */}
      <div className={`px-4 py-2.5 border-b ${dividerCls} shrink-0`}>
        <div
          className={`grid grid-cols-2 gap-1 p-0.5 rounded-lg text-[11px] border ${
            darkStudio ? 'bg-[#1d1a17] border-[#332e28]' : 'bg-[#ece7dd] border-[#e2dacd]'
          }`}
        >
          {[
            ['left', '正在编辑：左页'],
            ['right', '正在编辑：右页']
          ].map(([s, lbl]) => (
            <button
              key={s}
              type="button"
              onClick={() => onChangeSide(s)}
              className={`py-1.5 rounded-md border transition ${
                editingSide === s
                  ? darkStudio
                    ? 'ui-sel-dark'
                    : 'ui-sel-light'
                  : `border-transparent ${mutedCls}`
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Drawer Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* ==================== 1. LAYOUT TEMPLATES ==================== */}
        {activeTool === 'layout' && (
          <>
            {isEmptyPage ? (
              <div className={`p-5 rounded-xl border border-dashed ${dividerCls} text-center space-y-3`}>
                <div className={`text-xs ${mutedCls}`}>
                  当前{editingSide === 'left' ? '左页' : '右页'}为空白页，请先上传 1～7 张照片。
                </div>
                <button
                  type="button"
                  onClick={() => onOpenUploadModal(editingSide)}
                  className={`px-4 py-2 rounded-lg text-xs transition ${btnCtaCls}`}
                >
                  + 上传照片并推荐模板
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-[11px]">
                  <span className={mutedCls}>适配 {photos.length} 张图的刊物版式（{avail.length} 款）</span>
                  <button
                    type="button"
                    onClick={() => onOpenUploadModal(editingSide)}
                    className="underline hover:opacity-80"
                  >
                    增删照片
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {avail.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onApplyTemplate(t.id)}
                      className={`px-3 py-2 rounded-lg border text-left flex items-center justify-between transition ${
                        page.templateId === t.id ? btnActiveCls : btnIdleCls
                      }`}
                    >
                      <span className="text-xs truncate pr-2">{t.name}</span>
                      <span className="text-[9.5px] f-mono opacity-65 shrink-0">{t.badge}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* ==================== 2. PHOTO & CROP ==================== */}
        {activeTool === 'photo' && (
          <>
            {isEmptyPage ? (
              <div className={`p-5 rounded-xl border border-dashed ${dividerCls} text-center space-y-3`}>
                <div className={`text-xs ${mutedCls}`}>本页尚未插入照片</div>
                <button
                  type="button"
                  onClick={() => onOpenUploadModal(editingSide)}
                  className={`px-4 py-2 rounded-lg text-xs transition ${btnCtaCls}`}
                >
                  + 上传 1～7 张照片
                </button>
              </div>
            ) : (
              <>
                {/* Photo Index Switcher */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">选择照片</span>
                  <div className="flex items-center gap-1 flex-wrap justify-end">
                    {photos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectPhotoIdx(idx)}
                        className={`w-6 h-6 rounded text-[10px] f-mono border transition ${
                          safeIdx === idx ? btnActiveCls : btnIdleCls
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Crop & Replace Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onOpenCropModal}
                    className={`py-2 px-3 rounded-lg text-xs inline-flex items-center justify-center gap-1.5 transition ${btnCtaCls}`}
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    <span>精修裁剪</span>
                  </button>
                  <label
                    className={`cursor-pointer py-2 px-3 rounded-lg text-xs inline-flex items-center justify-center gap-1.5 border transition ${btnIdleCls}`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{replacing ? '上传中...' : '替换此图'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={replacing}
                      className="hidden"
                      onChange={handleReplacePhoto}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenUploadModal(editingSide)}
                  className={`w-full py-1.5 rounded-lg border text-[11px] transition ${btnIdleCls}`}
                >
                  管理本页全部照片（增删 / 调序）
                </button>

                {/* Photo Frames */}
                <div className={`space-y-2 pt-3 border-t ${dividerCls}`}>
                  <div className="text-[11px] font-medium">装裱边框</div>
                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    {FRAMES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onUpdatePhoto({ border: f.id }, true)}
                        className={`py-1.5 rounded-md border transition ${
                          (ph.border || 'default') === f.id ? btnActiveCls : btnIdleCls
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Real-Time Framing Sliders */}
                <div className={`space-y-3 pt-3 border-t ${dividerCls} text-[11px]`}>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className={mutedCls}>画框尺寸</span>
                      <button
                        type="button"
                        onClick={() => onUpdatePhoto({ cardScale: 100 }, true)}
                        className="f-mono underline"
                      >
                        {ph.cardScale ?? 100}%
                      </button>
                    </div>
                    <input
                      type="range"
                      min="72"
                      max="112"
                      value={ph.cardScale ?? 100}
                      onChange={(e) => onUpdatePhoto({ cardScale: Number(e.target.value) }, false)}
                      className="w-full h-1 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className={mutedCls}>倾斜角度</span>
                      <button
                        type="button"
                        onClick={() => onUpdatePhoto({ tilt: 0 }, true)}
                        className="f-mono underline"
                      >
                        {ph.tilt === null || ph.tilt === undefined ? '默认' : `${ph.tilt}°`}
                      </button>
                    </div>
                    <input
                      type="range"
                      min="-15"
                      max="15"
                      step="0.5"
                      value={ph.tilt ?? 0}
                      onChange={(e) => onUpdatePhoto({ tilt: Number(e.target.value) }, false)}
                      className="w-full h-1 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className={mutedCls}>画内构图偏移（左右 / 上下）</span>
                      <button
                        type="button"
                        onClick={() => onUpdatePhoto({ focalX: 50, focalY: 50 }, true)}
                        className="f-mono underline"
                      >
                        居中
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={ph.focalX ?? 50}
                        onChange={(e) => onUpdatePhoto({ focalX: Number(e.target.value) }, false)}
                        className="w-full h-1 rounded cursor-pointer"
                        title="左右构图焦点"
                      />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={ph.focalY ?? 50}
                        onChange={(e) => onUpdatePhoto({ focalY: Number(e.target.value) }, false)}
                        className="w-full h-1 rounded cursor-pointer"
                        title="上下构图焦点"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ==================== 3. TYPOGRAPHY & CAPTIONS ==================== */}
        {activeTool === 'type' && (
          <>
            {isEmptyPage ? (
              <div className={`p-5 rounded-xl border border-dashed ${dividerCls} text-center text-xs ${mutedCls}`}>
                先为本页添加照片，即可为每张照片撰写高级刊物配文。
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">图注归属</span>
                  <div className="flex items-center gap-1">
                    {photos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectPhotoIdx(idx)}
                        className={`w-6 h-6 rounded text-[10px] f-mono border ${
                          safeIdx === idx ? btnActiveCls : btnIdleCls
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={mutedCls}>配文内容（画布可直接拖动位置）</span>
                    <button
                      type="button"
                      onClick={onResetCaptionPos}
                      className="inline-flex items-center gap-1 underline hover:opacity-80"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>归位</span>
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={ph.caption || ''}
                    onChange={(e) => onUpdatePhoto({ caption: e.target.value }, false)}
                    placeholder="输入配文（自动换行 · 永不遮挡照片点击）..."
                    className={`w-full px-3 py-2 rounded-lg border text-xs leading-relaxed resize-none focus:outline-none ${
                      darkStudio
                        ? 'bg-[#1d1a17] border-[#3d3730] text-[#f0eae0] focus:border-[#786c5c]'
                        : 'bg-[#fffdf9] border-[#dfd8cb] text-[#2e2822] focus:border-[#b9ad9a]'
                    }`}
                  />
                </div>

                {/* 13 Rich Creative Caption Styles grouped cleanly: 便签 / 气泡 / 刊物 */}
                <div className="space-y-2">
                  <div className={`text-[11px] ${mutedCls}`}>配文模板（便签 / 多款气泡 / 刊物票据 · 13 款）</div>
                  {['便签', '气泡', '刊物'].map((grp) => (
                    <div key={grp} className="space-y-1">
                      <div className="text-[10px] f-mono opacity-55 tracking-wider">{grp}系列</div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        {CAPTION_THEMES.filter((ct) => ct.group === grp).map((ct) => (
                          <button
                            key={ct.id}
                            type="button"
                            onClick={() => onUpdatePhoto({ ctheme: ct.id }, true)}
                            className={`py-1.5 px-2 rounded-md border truncate transition ${
                              normalizeCaptionTheme(ph.ctheme) === ct.id ? btnActiveCls : btnIdleCls
                            }`}
                          >
                            {ct.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 10 Curated Common + Distinctive Fonts */}
                <div className="space-y-1.5">
                  <div className={`text-[11px] ${mutedCls}`}>字体选择（10 款常用与特色字体）</div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    {FONTS.map((ft) => (
                      <button
                        key={ft.id}
                        type="button"
                        onClick={() => onUpdatePhoto({ cfont: ft.id }, true)}
                        className={`py-1.5 px-2 rounded-md border f-${ft.id} transition ${
                          (ph.cfont || 'serif') === ft.id ? btnActiveCls : btnIdleCls
                        }`}
                      >
                        {ft.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size & 14 Mainstream Colors + Custom Picker */}
                <div className={`space-y-3 pt-2 border-t ${dividerCls} text-[11px]`}>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className={mutedCls}>字号大小</span>
                      <span className="f-mono">{ph.csize || 11}px</span>
                    </div>
                    <input
                      type="range"
                      min="9"
                      max="18"
                      value={ph.csize || 11}
                      onChange={(e) => onUpdatePhoto({ csize: Number(e.target.value) }, false)}
                      className="w-full h-1 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={mutedCls}>文字颜色（主流色 + 自定义）</span>
                      <label className="inline-flex items-center gap-1 cursor-pointer text-[10px] underline">
                        <span>自选</span>
                        <input
                          type="color"
                          value={ph.ccolor && ph.ccolor.startsWith('#') ? ph.ccolor : '#18181b'}
                          onChange={(e) => onUpdatePhoto({ ccolor: e.target.value }, false)}
                          className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                        />
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {CAPTION_COLORS.map((cc) => (
                        <button
                          key={cc.val}
                          type="button"
                          title={cc.label}
                          onClick={() => onUpdatePhoto({ ccolor: cc.val }, true)}
                          className={`w-5 h-5 rounded-full border border-black/15 transition ${
                            (ph.ccolor || 'auto') === cc.val
                              ? 'ring-2 ring-offset-1 ring-[#8e7f6b] shadow-sm scale-110'
                              : 'hover:scale-105'
                          }`}
                          style={{ background: cc.bg }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ==================== 4. DRAGGABLE EDITORIAL STICKERS ==================== */}
        {activeTool === 'sticker' && (
          <>
            {/* Selected Sticker Inspector */}
            {selectedSticker && (
              <div
                className={`p-3 rounded-xl border space-y-2.5 ${
                  darkStudio ? 'bg-[#2a2621] border-[#423c34]' : 'bg-[#fffdf9] border-[#ded7ca] shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold">已选贴纸精调</span>
                  <button
                    type="button"
                    onClick={() => onDeleteSticker(editingSide, selectedSticker.uid)}
                    className="text-[11px] text-red-500 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>删除</span>
                  </button>
                </div>

                <div className="space-y-2 text-[11px]">
                  <div>
                    <div className="flex justify-between">
                      <span className={mutedCls}>尺寸大小</span>
                      <span className="f-mono">{selectedSticker.scale ?? 100}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="200"
                      value={selectedSticker.scale ?? 100}
                      onChange={(e) =>
                        onUpdateSticker(editingSide, selectedSticker.uid, { scale: Number(e.target.value) }, false)
                      }
                      className="w-full h-1 rounded cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between">
                      <span className={mutedCls}>旋转角度</span>
                      <button
                        type="button"
                        onClick={() => onUpdateSticker(editingSide, selectedSticker.uid, { rotate: 0 }, true)}
                        className="f-mono underline"
                      >
                        {selectedSticker.rotate ?? 0}°
                      </button>
                    </div>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      value={selectedSticker.rotate ?? 0}
                      onChange={(e) =>
                        onUpdateSticker(editingSide, selectedSticker.uid, { rotate: Number(e.target.value) }, false)
                      }
                      className="w-full h-1 rounded cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between">
                      <span className={mutedCls}>透明度</span>
                      <span className="f-mono">{selectedSticker.opacity ?? 100}%</span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="100"
                      value={selectedSticker.opacity ?? 100}
                      onChange={(e) =>
                        onUpdateSticker(editingSide, selectedSticker.uid, { opacity: Number(e.target.value) }, false)
                      }
                      className="w-full h-1 rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className={`inline-flex items-center gap-1 ${mutedCls}`}>
                      <Layers className="w-3 h-3" />
                      <span>贴纸层级</span>
                    </span>
                    <div className="flex gap-1">
                      {[
                        ['front', '浮于图上'],
                        ['back', '置于图下']
                      ].map(([ly, lbl]) => (
                        <button
                          key={ly}
                          type="button"
                          onClick={() => onUpdateSticker(editingSide, selectedSticker.uid, { layer: ly }, true)}
                          className={`px-2 py-0.5 rounded border text-[10px] ${
                            (selectedSticker.layer || 'front') === ly ? btnActiveCls : btnIdleCls
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className={`text-[11px] leading-relaxed ${mutedCls}`}>
              按住任意贴纸<b>直接拖拽到左页/右页任意位置</b>粘贴，或单击直接贴入当前页。
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-1">
              {STICKER_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setStickerCat(c.id)}
                  className={`px-2 py-1 rounded text-[10.5px] border transition ${
                    stickerCat === c.id ? btnActiveCls : btnIdleCls
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Draggable Sticker Grid */}
            <div className="grid grid-cols-2 gap-2">
              {filteredStickers.map((st) => (
                <div
                  key={st.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-flipzine-sticker', st.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => onAddSticker(editingSide, st.id)}
                  className={`group cursor-grab active:cursor-grabbing p-2.5 rounded-xl border flex flex-col items-center justify-between gap-2 min-h-[82px] transition ${
                    darkStudio
                      ? 'bg-[#2a2621]/80 border-[#38322b] hover:border-[#63594c]'
                      : 'bg-[#faf8f4] border-[#e4ddd1] hover:bg-[#fffdf9] hover:border-[#c8beae] hover:shadow-sm'
                  }`}
                >
                  <div className="flex-1 flex items-center justify-center scale-[0.82] pointer-events-none">
                    {renderStickerGraphic(st.id)}
                  </div>
                  <span className={`text-[10px] truncate w-full text-center ${mutedCls}`}>
                    {st.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ==================== 5. PAPER & SURFACE ==================== */}
        {activeTool === 'paper' && (
          <>
            {isEmptyPage ? (
              <div className={`p-5 rounded-xl border border-dashed ${dividerCls} text-center text-xs ${mutedCls}`}>
                先添加照片后即可自由更换本页实体纸色、纹理与底纹。
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">快速清空底色</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSetPageBg('none', 'none')}
                      className={`px-2.5 py-1 rounded text-[11px] border ${
                        curBgType === 'none' ? btnActiveCls : btnIdleCls
                      }`}
                    >
                      无底色
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetPageBg('white', '#FFFFFF')}
                      className={`px-2.5 py-1 rounded text-[11px] border ${
                        curBgType === 'white' ? btnActiveCls : btnIdleCls
                      }`}
                    >
                      纯白
                    </button>
                  </div>
                </div>

                {/* Sub-tabs: 出版纸色 | 多巴胺配色 | 质感渐变 | 实体纸纹 */}
                <div
                  className={`grid grid-cols-4 gap-1 p-0.5 rounded-lg text-[10.5px] border ${
                    darkStudio ? 'bg-[#1d1a17] border-[#332e28]' : 'bg-[#ece7dd] border-[#e2dacd]'
                  }`}
                >
                  {[
                    ['editorial', '出版纸色'],
                    ['dopamine', '多巴胺'],
                    ['gradient', '质感渐变'],
                    ['texture', '实体纸纹']
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setBgSubTab(k)}
                      className={`py-1 rounded-md border transition whitespace-nowrap ${
                        bgSubTab === k
                          ? darkStudio
                            ? 'ui-sel-dark'
                            : 'ui-sel-light'
                          : `border-transparent ${mutedCls}`
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                {bgSubTab === 'editorial' && (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <div className={`text-[11px] ${mutedCls}`}>出版级实体纸张色（16 色）</div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {EDITORIAL_PAPER_SWATCHES.map((c) => (
                          <button
                            key={c.hex}
                            type="button"
                            title={`${c.name} ${c.hex}`}
                            onClick={() => onSetPageBg('solid', c.hex)}
                            className={`p-1 rounded-lg border text-center transition ${
                              curBgType === 'solid' && page.bgHex === c.hex
                                ? darkStudio
                                  ? 'ui-sel-dark'
                                  : 'ui-sel-light'
                                : `${dividerCls} hover:border-[#ccc2b2]`
                            }`}
                          >
                            <div
                              className="h-5 rounded border border-black/10 mb-0.5"
                              style={{ background: c.hex }}
                            />
                            <div className="text-[9px] truncate opacity-75">{c.name}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className={mutedCls}>底色深浅度</span>
                        <span className="f-mono">{d > 0 ? `+${d}` : d}</span>
                      </div>
                      <input
                        type="range"
                        min="-35"
                        max="35"
                        value={d}
                        onChange={(e) => onSetPageDepth(Number(e.target.value))}
                        className="w-full h-1 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {bgSubTab === 'dopamine' && (
                  <div className="space-y-3">
                    <div className={`text-[11px] ${mutedCls}`}>多巴胺配色系列（9 组 27 色 · 支持深浅微调）</div>
                    <div className="grid grid-cols-3 gap-2">
                      {DOPAMINE_GROUPS.map((grp) => (
                        <div
                          key={grp.name}
                          className={`p-1.5 rounded-lg border space-y-1.5 ${
                            darkStudio ? 'bg-[#2a2621]/70 border-[#38322b]' : 'bg-[#faf8f4] border-[#e4ddd1]'
                          }`}
                        >
                          <div className="text-[9.5px] opacity-70 text-center truncate">{grp.name}</div>
                          <div className="flex items-center justify-center gap-1">
                            {grp.colors.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                title={`${grp.name} ${hex}`}
                                onClick={() => onSetPageBg('solid', hex)}
                                className={`w-5 h-5 rounded-full border border-black/15 transition ${
                                  curBgType === 'solid' && page.bgHex === hex
                                    ? 'ring-2 ring-offset-1 ring-[#8e7f6b] shadow-sm scale-110'
                                    : 'hover:scale-105'
                                }`}
                                style={{ background: hex }}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className={mutedCls}>多巴胺浓度 / 深浅度</span>
                        <span className="f-mono">{d > 0 ? `+${d}` : d}</span>
                      </div>
                      <input
                        type="range"
                        min="-35"
                        max="35"
                        value={d}
                        onChange={(e) => onSetPageDepth(Number(e.target.value))}
                        className="w-full h-1 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {bgSubTab === 'gradient' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-1.5">
                      {GRADIENT_PRESETS.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => onSetPageBg('gradient', g.id)}
                          className={`p-1.5 rounded-lg border text-[11px] text-center transition ${
                            curBgType === 'gradient' && page.bgValue === g.id ? btnActiveCls : btnIdleCls
                          }`}
                        >
                          <div className="h-7 rounded mb-1 border border-black/10" style={{ background: g.css }} />
                          <span>{g.name}</span>
                        </button>
                      ))}
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className={mutedCls}>渐变浓度</span>
                        <span className="f-mono">{d > 0 ? `+${d}` : d}</span>
                      </div>
                      <input
                        type="range"
                        min="-25"
                        max="25"
                        value={d}
                        onChange={(e) => onSetPageDepth(Number(e.target.value))}
                        className="w-full h-1 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {bgSubTab === 'texture' && (
                  <div className="grid grid-cols-2 gap-1.5">
                    {TEXTURE_PRESETS.map((tx) => (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => onSetPageBg('texture', tx.id)}
                        className={`p-1.5 rounded-lg border text-[11px] text-center transition ${
                          curBgType === 'texture' && page.bgValue === tx.id ? btnActiveCls : btnIdleCls
                        }`}
                      >
                        <div className={`h-8 rounded mb-1 border border-black/10 ${tx.cls}`} />
                        <span>{tx.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Background Accents */}
                <div className={`space-y-1.5 pt-3 border-t ${dividerCls}`}>
                  <div className={`text-[11px] ${mutedCls}`}>置底印刷底纹（永不遮图）</div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    {ACCENTS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => onSetPageAccent(a.id)}
                        className={`py-1.5 px-2 rounded-md border truncate transition ${
                          curAccent === a.id ? btnActiveCls : btnIdleCls
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
