import React, { useState, useCallback, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import { RotateCw, RotateCcw, Check, X } from 'lucide-react';
import { createCroppedImageDataUrl } from '../utils/cropUtils';
import { resolvePhotoSrc } from '../utils/colorAnalyzer';
import { api } from '../utils/api';

const ASPECT_OPTIONS = [
  { id: 'orig', label: '原比例', value: null },
  { id: '1:1', label: '1 : 1', value: 1 },
  { id: '3:4', label: '3 : 4 竖刊', value: 3 / 4 },
  { id: '4:3', label: '4 : 3 横刊', value: 4 / 3 },
  { id: '2:3', label: '2 : 3 胶片', value: 2 / 3 },
  { id: '3:2', label: '3 : 2 胶片', value: 3 / 2 },
  { id: '16:9', label: '16 : 9 宽银幕', value: 16 / 9 }
];

export default function CropModal({ open, photo, photoIndex, onClose, onApplyCrop, onToast }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspectId, setAspectId] = useState('orig');
  const [naturalAspect, setNaturalAspect] = useState(4 / 3);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setAspectId('orig');
      setCroppedAreaPixels(null);
    }
  }, [open, photo]);

  const onCropComplete = useCallback((_, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  if (!open || !photo) return null;

  // Always crop from origImg when available so re-cropping is 100% lossless!
  const sourceKey = photo.origImg || photo.img;
  const sourceUrl = resolvePhotoSrc(sourceKey);
  const currentAspectOption = ASPECT_OPTIONS.find((a) => a.id === aspectId);
  const numericAspect = currentAspectOption?.value ?? naturalAspect;
  const hasPreviousCrop = Boolean(photo.origImg && photo.origImg !== photo.img);

  const handleConfirm = async () => {
    if (!croppedAreaPixels || saving) return;
    setSaving(true);
    try {
      const dataUrl = await createCroppedImageDataUrl(sourceUrl, croppedAreaPixels, rotation);
      const uploaded = await api.uploadDataUrl(dataUrl, `crop-${Date.now()}.jpg`);
      onApplyCrop({
        img: uploaded.url,
        origImg: sourceKey,
        focalX: 50,
        focalY: 50
      });
      onToast?.(`第 ${photoIndex + 1} 张照片已完成无损裁剪`);
      onClose();
    } catch (err) {
      onToast?.(err.message || '裁剪保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreOriginal = () => {
    if (!photo.origImg) return;
    onApplyCrop({
      img: photo.origImg,
      origImg: photo.origImg,
      focalX: 50,
      focalY: 50
    });
    onToast?.('已还原为未裁剪原图');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#26211b]/55 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full max-w-3xl bg-[#f6f3ec] text-[#2f2923] rounded-2xl border border-[#dfd8cb] shadow-[0_28px_70px_-16px_rgba(32,26,18,0.38)] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#e4ddd1] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="f-mono text-[10px] tracking-[0.2em] px-2 py-0.5 rounded bg-[#ebe4d7] border border-[#d9cfbe] text-[#534a3f]">
              CROP STUDIO
            </span>
            <h3 className="text-xs font-semibold tracking-wider text-[#2e2822]">
              精修裁剪 · 第 {photoIndex + 1} 张照片（无损保留原图）
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-md bg-[#ece7dd] hover:bg-[#e3dcd0] flex items-center justify-center text-[#6d6559] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Crop Canvas Area (Soft warm neutral dark matte for clean photo framing) */}
        <div className="relative w-full h-[54vh] min-h-[320px] bg-[#24211d]">
          <Cropper
            image={sourceUrl}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={numericAspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropComplete}
            onMediaLoaded={(media) => {
              if (media.naturalWidth && media.naturalHeight) {
                setNaturalAspect(media.naturalWidth / media.naturalHeight);
              }
            }}
            showGrid
          />
        </div>

        {/* Controls */}
        <div className="p-5 space-y-4 bg-[#f6f3ec] border-t border-[#e4ddd1]">
          {/* Aspect Ratio Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] f-mono text-[#7c7367] mr-1">画幅比例</span>
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAspectId(opt.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] border transition ${
                  aspectId === opt.id
                    ? 'ui-sel-light'
                    : 'bg-[#faf8f4]/70 text-[#6e665a] border-[#e4ddd1] hover:bg-[#fffdf9] hover:border-[#cfc5b5]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] text-[#7c7367]">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>缩放构图</span>
                <span className="f-mono text-[#3a332b]">{zoom.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full h-1 bg-[#e4ddd1] rounded cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span>旋转校正</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#fffdf9] border border-[#dfd8cb] hover:border-[#c3b8a6] text-[#4c443a] transition"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>+90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation(0)}
                    className="f-mono text-[#3a332b] underline"
                  >
                    {rotation}°
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={rotation > 45 ? 0 : rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="w-full h-1 bg-[#e4ddd1] rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-[#e4ddd1]">
            <div>
              {hasPreviousCrop && (
                <button
                  type="button"
                  onClick={handleRestoreOriginal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dfd8cb] bg-[#fffdf9] text-[#665d52] hover:border-[#c3b8a6] text-xs transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>还原未裁剪原图</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg border border-[#dfd8cb] bg-[#fffdf9] text-[#6d6559] hover:border-[#c3b8a6] text-xs transition"
              >
                取消
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirm}
                className="px-5 py-1.5 rounded-lg ui-cta-light text-xs inline-flex items-center gap-1.5 disabled:opacity-50 transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? '正在保存裁剪...' : '应用裁剪'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
