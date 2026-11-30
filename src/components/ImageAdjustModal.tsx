import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Crop,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  ZoomIn,
  ZoomOut,
  Sun,
  Contrast,
  Sparkles,
  RotateCcw,
  Check,
  Move,
  Sliders,
  Layers,
  Palette,
  Eye,
  Maximize2,
  Grid,
} from 'lucide-react';

export type AspectRatioType = '16:9' | '21:9' | '4:3' | '1:1' | '4:5' | '9:16' | 'free';

export interface ImageAdjustOptions {
  aspectRatio?: AspectRatioType;
  zoom?: number; // 1 to 3
  panX?: number; // -50 to 50 (%)
  panY?: number; // -50 to 50 (%)
  rotation?: number; // 0, 90, 180, 270
  flipH?: boolean;
  flipV?: boolean;
  brightness?: number; // 50 to 150 (%)
  contrast?: number; // 50 to 150 (%)
  saturation?: number; // 0 to 200 (%)
  cornerShape?: 'sharp' | 'rounded' | 'pebble' | 'chamfer';
  frameBorder?: 'none' | 'racing-red' | 'gold-luxury' | 'neon-cyan' | 'cinema-shadow';
}

export interface ImageAdjustResult {
  file: File;
  previewUrl: string;
  options: ImageAdjustOptions;
}

interface ImageAdjustModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
  fileName?: string;
  defaultAspect?: AspectRatioType;
  title?: string;
  onApply: (result: ImageAdjustResult) => void;
}

const ASPECT_RATIOS: { id: AspectRatioType; label: string; ratio: number; iconDesc: string }[] = [
  { id: '16:9', label: '16:9 Hero', ratio: 16 / 9, iconDesc: 'Standard Website Banner' },
  { id: '21:9', label: '21:9 Cinema', ratio: 21 / 9, iconDesc: 'Ultrawide Panoramic' },
  { id: '4:3', label: '4:3 Card', ratio: 4 / 3, iconDesc: 'Showcase / Gallery Card' },
  { id: '1:1', label: '1:1 Square', ratio: 1 / 1, iconDesc: 'Logo / Store Badge' },
  { id: '4:5', label: '4:5 Feed', ratio: 4 / 5, iconDesc: 'Portrait Mobile Card' },
  { id: '9:16', label: '9:16 Mobile', ratio: 9 / 16, iconDesc: 'Full Mobile Story' },
  { id: 'free', label: 'Original / Free', ratio: 0, iconDesc: 'Keep Native Ratio' },
];

export const ImageAdjustModal: React.FC<ImageAdjustModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  fileName = 'adjusted-image.webp',
  defaultAspect = '16:9',
  title = 'Adjust, Crop & Layout Image',
  onApply,
}) => {
  // Tabs
  const [activeTab, setActiveTab] = useState<'crop' | 'fix' | 'layout'>('crop');

  // Adjustments state
  const [aspect, setAspect] = useState<AspectRatioType>(defaultAspect);
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);

  // Image Filter "Fix" state
  const [brightness, setBrightness] = useState<number>(100);
  const [contrastVal, setContrastVal] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);

  // Layout Framing state
  const [cornerShape, setCornerShape] = useState<'sharp' | 'rounded' | 'pebble' | 'chamfer'>('rounded');
  const [frameBorder, setFrameBorder] = useState<'none' | 'racing-red' | 'gold-luxury' | 'neon-cyan' | 'cinema-shadow'>('none');

  // Rule of thirds grid toggle
  const [showGrid, setShowGrid] = useState<boolean>(true);

  // Dragging state
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; initialPanX: number; initialPanY: number }>({
    x: 0,
    y: 0,
    initialPanX: 0,
    initialPanY: 0,
  });

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [processing, setProcessing] = useState<boolean>(false);

  // Reset adjustments whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setAspect(defaultAspect);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setBrightness(100);
      setContrastVal(100);
      setSaturation(100);
      setCornerShape('rounded');
      setFrameBorder('none');
      setActiveTab('crop');
    }
  }, [isOpen, defaultAspect]);

  const handleReset = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrastVal(100);
    setSaturation(100);
  };

  // Drag to pan
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      initialPanX: panX,
      initialPanY: panY,
    };
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - dragStartRef.current.x;
      const deltaY = e.clientY - dragStartRef.current.y;
      // Convert pixel delta to percentage offset
      const sensitivity = 0.2;
      setPanX(Math.max(-50, Math.min(50, dragStartRef.current.initialPanX + deltaX * sensitivity)));
      setPanY(Math.max(-50, Math.min(50, dragStartRef.current.initialPanY + deltaY * sensitivity)));
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Compute aspect ratio box dimensions
  const getAspectRatioPadding = () => {
    const item = ASPECT_RATIOS.find((a) => a.id === aspect);
    if (!item || item.ratio === 0) return '56.25%'; // fallback 16:9
    return `${(1 / item.ratio) * 100}%`;
  };

  // Render & export canvas on apply
  const handleApply = async () => {
    if (!imageUrl) return;
    setProcessing(true);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = (err) => reject(err);
        img.src = imageUrl;
      });

      // Target canvas dimensions
      let targetWidth = 1920;
      const currentItem = ASPECT_RATIOS.find((a) => a.id === aspect);
      let targetRatio = currentItem && currentItem.ratio > 0 ? currentItem.ratio : img.width / img.height;
      let targetHeight = Math.round(targetWidth / targetRatio);

      // If square or mobile vertical, set proportionate bounds
      if (aspect === '1:1') {
        targetWidth = 1000;
        targetHeight = 1000;
      } else if (aspect === '9:16') {
        targetWidth = 1080;
        targetHeight = 1920;
      } else if (aspect === '4:5') {
        targetWidth = 1080;
        targetHeight = 1350;
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');

      if (!ctx) throw new Error('Could not initialize canvas context');

      // Clear & set background
      ctx.clearRect(0, 0, targetWidth, targetHeight);

      // Apply CSS Filters directly on Canvas context
      ctx.filter = `brightness(${brightness}%) contrast(${contrastVal}%) saturate(${saturation}%)`;

      // Save context for transformations
      ctx.save();

      // Translate to canvas center
      ctx.translate(targetWidth / 2, targetHeight / 2);

      // Apply Rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply Flip
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

      // Pan translation
      const panOffsetX = (panX / 100) * targetWidth;
      const panOffsetY = (panY / 100) * targetHeight;
      ctx.translate(panOffsetX, panOffsetY);

      // Scale / Zoom
      ctx.scale(zoom, zoom);

      // Calculate source image draw dimensions to cover canvas
      const imgRatio = img.width / img.height;
      let drawW: number;
      let drawH: number;

      if (imgRatio > targetRatio) {
        drawH = targetHeight;
        drawW = targetHeight * imgRatio;
      } else {
        drawW = targetWidth;
        drawH = targetWidth / imgRatio;
      }

      // Draw centered
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // Optional: If Corner Shape or Border is selected, clip or frame
      if (cornerShape === 'chamfer') {
        // Chamfer angled corners
        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        ctx.beginPath();
        const cut = Math.min(targetWidth, targetHeight) * 0.05;
        ctx.moveTo(cut, 0);
        ctx.lineTo(targetWidth - cut, 0);
        ctx.lineTo(targetWidth, cut);
        ctx.lineTo(targetWidth, targetHeight - cut);
        ctx.lineTo(targetWidth - cut, targetHeight);
        ctx.lineTo(cut, targetHeight);
        ctx.lineTo(0, targetHeight - cut);
        ctx.lineTo(0, cut);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Convert canvas to WebP/PNG File
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/webp', 0.92);
      });

      if (!blob) throw new Error('Canvas export failed');

      const safeName = fileName.replace(/\.[^/.]+$/, '') + '-adjusted.webp';
      const outputCroppedFile = new File([blob], safeName, { type: 'image/webp' });
      const outputPreviewUrl = URL.createObjectURL(outputCroppedFile);

      onApply({
        file: outputCroppedFile,
        previewUrl: outputPreviewUrl,
        options: {
          aspectRatio: aspect,
          zoom,
          panX,
          panY,
          rotation,
          flipH,
          flipV,
          brightness,
          contrast: contrastVal,
          saturation,
          cornerShape,
          frameBorder,
        },
      });

      onClose();
    } catch (err: any) {
      console.error('Error cropping image:', err);
      // Fallback: If canvas tainted due to remote URL without CORS, return options
      onClose();
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen || !imageUrl) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-5xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden my-4 flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-red-600 text-white shadow-md shadow-red-600/30">
              <Crop className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-wide flex items-center gap-2">
                {title}
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">
                  Visual Editor
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Crop ratio, zoom & position pan, rotation, filters & framing design
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
              title="Reset all adjustments"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Editor Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Main Visual Interactive Workspace */}
          <div className="relative w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center min-h-[320px] max-h-[460px]">
            {/* Grid Pattern Background */}
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            {/* Crop Aspect Ratio Frame Mask */}
            <div
              ref={previewContainerRef}
              onMouseDown={handleMouseDown}
              style={{
                width: aspect === '1:1' ? '320px' : aspect === '9:16' ? '220px' : aspect === '4:5' ? '260px' : '90%',
                maxWidth: '680px',
                paddingBottom: aspect === '1:1' ? '320px' : aspect === '9:16' ? '390px' : aspect === '4:5' ? '325px' : getAspectRatioPadding(),
                cursor: isDragging ? 'grabbing' : 'grab',
              }}
              className={`relative overflow-hidden shadow-2xl transition-all duration-200 select-none ${
                cornerShape === 'sharp'
                  ? 'rounded-none'
                  : cornerShape === 'pebble'
                  ? 'rounded-3xl'
                  : cornerShape === 'chamfer'
                  ? 'rounded-none [clip-path:polygon(5%_0,95%_0,100%_5%,100%_95%,95%_100%,5%_100%,0_95%,0_5%)]'
                  : 'rounded-xl'
              } ${
                frameBorder === 'racing-red'
                  ? 'ring-4 ring-red-600 shadow-red-600/40'
                  : frameBorder === 'gold-luxury'
                  ? 'ring-4 ring-amber-400 shadow-amber-400/30'
                  : frameBorder === 'neon-cyan'
                  ? 'ring-4 ring-cyan-400 shadow-cyan-400/40'
                  : frameBorder === 'cinema-shadow'
                  ? 'ring-4 ring-black shadow-2xl'
                  : 'ring-1 ring-white/20'
              }`}
            >
              {/* Inner Transform Wrapper */}
              <div
                className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
                style={{
                  filter: `brightness(${brightness}%) contrast(${contrastVal}%) saturate(${saturation}%)`,
                }}
              >
                <img
                  src={imageUrl}
                  alt="Editor workspace"
                  draggable={false}
                  style={{
                    transform: `translate(${panX}%, ${panY}%) scale(${zoom}) rotate(${rotation}deg) scaleX(${
                      flipH ? -1 : 1
                    }) scaleY(${flipV ? -1 : 1})`,
                    transformOrigin: 'center center',
                    transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                  }}
                  className="w-full h-full object-cover max-w-none pointer-events-none"
                />
              </div>

              {/* Rule of Thirds Guide Grid */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-white/20">
                  <div className="border-r border-b border-white/20" />
                  <div className="border-r border-b border-white/20" />
                  <div className="border-b border-white/20" />
                  <div className="border-r border-b border-white/20" />
                  <div className="border-r border-b border-white/20" />
                  <div className="border-b border-white/20" />
                  <div className="border-r border-white/20" />
                  <div className="border-r border-white/20" />
                  <div />
                </div>
              )}

              {/* Active Aspect Badge */}
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 backdrop-blur-md text-[10px] font-mono font-bold text-white border border-white/10 pointer-events-none">
                {aspect.toUpperCase()} • {Math.round(zoom * 100)}%
              </div>
            </div>

            {/* Floating Quick Action Overlay */}
            <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/70 backdrop-blur-md p-1.5 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setShowGrid(!showGrid)}
                className={`p-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  showGrid ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
                title="Toggle Rule of Thirds Grid"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white transition-colors"
                title="Rotate 90° Clockwise"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFlipH(!flipH)}
                className={`p-1.5 rounded-lg transition-colors ${
                  flipH ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
                title="Flip Horizontal"
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFlipV(!flipV)}
                className={`p-1.5 rounded-lg transition-colors ${
                  flipV ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
                title="Flip Vertical"
              >
                <FlipVertical className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Instruction tooltip */}
            <div className="absolute bottom-2 right-3 text-[11px] text-slate-400 font-mono flex items-center gap-1 pointer-events-none">
              <Move className="w-3 h-3 text-red-500" /> Click & drag image to reposition
            </div>
          </div>

          {/* Navigation Controls Bar */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab('crop')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'crop'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Crop className="w-4 h-4" /> 1. Crop Ratio & Pan
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('fix')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'fix'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4" /> 2. Fix & Enhance
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('layout')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'layout'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Layers className="w-4 h-4" /> 3. Layout Framing & Borders
            </button>
          </div>

          {/* TAB 1: CROP RATIO & ZOOM / PAN */}
          {activeTab === 'crop' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Aspect Ratio Cards */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Select Target Crop Ratio
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {ASPECT_RATIOS.map((item) => {
                    const selected = aspect === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAspect(item.id)}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          selected
                            ? 'bg-red-50 border-red-500 text-red-900 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className="text-xs font-extrabold block">{item.label}</span>
                        <span className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                          {item.iconDesc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Zoom & Positioning Sliders */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {/* Zoom */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <ZoomIn className="w-3.5 h-3.5 text-slate-600" />
                      Zoom Scale
                    </span>
                    <span className="text-xs font-mono font-bold text-red-600">
                      {Math.round(zoom * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>1.0x (Fit)</span>
                    <span>2.0x</span>
                    <span>3.0x (Max)</span>
                  </div>
                </div>

                {/* Pan X */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Move className="w-3.5 h-3.5 text-slate-600" />
                      Horizontal Pan (X)
                    </span>
                    <button
                      type="button"
                      onClick={() => setPanX(0)}
                      className="text-[10px] font-mono text-slate-500 hover:text-red-600"
                    >
                      {panX.toFixed(0)}% (Reset)
                    </button>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="1"
                    value={panX}
                    onChange={(e) => setPanX(parseInt(e.target.value, 10))}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>-50% Left</span>
                    <span>Center</span>
                    <span>+50% Right</span>
                  </div>
                </div>

                {/* Pan Y */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Move className="w-3.5 h-3.5 text-slate-600" />
                      Vertical Pan (Y)
                    </span>
                    <button
                      type="button"
                      onClick={() => setPanY(0)}
                      className="text-[10px] font-mono text-slate-500 hover:text-red-600"
                    >
                      {panY.toFixed(0)}% (Reset)
                    </button>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="1"
                    value={panY}
                    onChange={(e) => setPanY(parseInt(e.target.value, 10))}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>-50% Top</span>
                    <span>Center</span>
                    <span>+50% Bottom</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FIX & ENHANCE */}
          {activeTab === 'fix' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Brightness */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      Brightness
                    </span>
                    <button
                      type="button"
                      onClick={() => setBrightness(100)}
                      className="text-xs font-mono text-slate-500 hover:text-red-600"
                    >
                      {brightness}% (Reset)
                    </button>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    step="2"
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>50% (Dim)</span>
                    <span>100% Normal</span>
                    <span>150% (Bright)</span>
                  </div>
                </div>

                {/* Contrast */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Contrast className="w-3.5 h-3.5 text-blue-500" />
                      Contrast
                    </span>
                    <button
                      type="button"
                      onClick={() => setContrastVal(100)}
                      className="text-xs font-mono text-slate-500 hover:text-red-600"
                    >
                      {contrastVal}% (Reset)
                    </button>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    step="2"
                    value={contrastVal}
                    onChange={(e) => setContrastVal(parseInt(e.target.value, 10))}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>50% (Soft)</span>
                    <span>100% Normal</span>
                    <span>150% (Punchy)</span>
                  </div>
                </div>

                {/* Saturation */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                      Color Saturation
                    </span>
                    <button
                      type="button"
                      onClick={() => setSaturation(100)}
                      className="text-xs font-mono text-slate-500 hover:text-red-600"
                    >
                      {saturation}% (Reset)
                    </button>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    step="5"
                    value={saturation}
                    onChange={(e) => setSaturation(parseInt(e.target.value, 10))}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>0% (B&W)</span>
                    <span>100% Normal</span>
                    <span>200% (Vivid)</span>
                  </div>
                </div>
              </div>

              {/* 1-Click Fix Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
                  1-Click Filters:
                </span>
                {[
                  { name: 'Natural (Reset)', b: 100, c: 100, s: 100 },
                  { name: 'Automotive Punch', b: 105, c: 120, s: 125 },
                  { name: 'Clean High-Key', b: 115, c: 110, s: 95 },
                  { name: 'Cinema Noir (B&W)', b: 100, c: 135, s: 0 },
                  { name: 'Warm Sunset', b: 105, c: 105, s: 140 },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setBrightness(preset.b);
                      setContrastVal(preset.c);
                      setSaturation(preset.s);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-red-500 text-xs font-semibold text-slate-700 transition-colors shadow-2xs"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: LAYOUT FRAMING & BORDERS */}
          {activeTab === 'layout' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Corner Shape */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                    Image Corner Styling
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'sharp', label: 'Sharp Modern', desc: 'No rounded corners' },
                      { id: 'rounded', label: 'Sleek Rounded', desc: 'Standard rounded border' },
                      { id: 'pebble', label: 'Pebble Smooth', desc: 'Deep pill-like curve' },
                      { id: 'chamfer', label: 'Racing Chamfer', desc: 'Angled motorsport cut' },
                    ].map((shape) => {
                      const selected = cornerShape === shape.id;
                      return (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() => setCornerShape(shape.id as any)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selected
                              ? 'bg-red-50 border-red-500 text-red-900 shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-xs font-bold">{shape.label}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-red-600" />}
                          </div>
                          <span className="text-[10px] text-slate-500">{shape.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Frame Border / Glow */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                    Accent Frame Border & Glow
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'none', label: 'None / Borderless', desc: 'Clean flush visual' },
                      { id: 'racing-red', label: 'Racing Red Glow', desc: 'Automotive highlight line' },
                      { id: 'gold-luxury', label: 'Gold Luxury Trim', desc: 'Prestigious amber glow' },
                      { id: 'neon-cyan', label: 'Neon Cyan Accent', desc: 'Modern electric neon' },
                      { id: 'cinema-shadow', label: 'Cinema Dark Shadow', desc: 'Deep immersive drop shadow' },
                    ].map((border) => {
                      const selected = frameBorder === border.id;
                      return (
                        <button
                          key={border.id}
                          type="button"
                          onClick={() => setFrameBorder(border.id as any)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selected
                              ? 'bg-red-50 border-red-500 text-red-900 shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-xs font-bold">{border.label}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-red-600" />}
                          </div>
                          <span className="text-[10px] text-slate-500">{border.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions Bar */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 font-medium hidden sm:block">
            Target Crop: <span className="font-bold text-slate-800">{aspect}</span> • Zoom:{' '}
            <span className="font-bold text-slate-800">{Math.round(zoom * 100)}%</span> • Corners:{' '}
            <span className="font-bold text-slate-800 capitalize">{cornerShape}</span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              disabled={processing}
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={handleApply}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-lg shadow-red-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Check className="w-4 h-4" />
              {processing ? 'Processing Image...' : 'Apply & Save Image'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
