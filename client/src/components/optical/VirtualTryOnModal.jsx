import { useState, useRef, useEffect } from 'react';
import { X, Camera, Upload, Sliders, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import { FrameDiagramSVG } from '../common/FrameDiagramSVG';

const STUDIO_MODELS = [
  {
    id: 'oval',
    label: 'Studio Model A (Oval)',
    skin: '#e8c4a8',
    shadow: '#d3a585',
    hair: '#3a261d',
    bg: '#ebe5dc',
    lip: '#b8766a',
  },
  {
    id: 'square',
    label: 'Studio Model B (Square)',
    skin: '#c48f6c',
    shadow: '#a87250',
    hair: '#1c1917',
    bg: '#e2e6e1',
    lip: '#8e5147',
  },
  {
    id: 'heart',
    label: 'Studio Model C (Heart)',
    skin: '#f2d8c7',
    shadow: '#dfb9a3',
    hair: '#8a5230',
    bg: '#e9e2e6',
    lip: '#c47b78',
  },
];

function StudioFaceSVG({ model }) {
  return (
    <svg viewBox="0 0 360 420" className="w-full h-full object-cover" style={{ background: model.bg }}>
      {/* Shoulders */}
      <path d="M50 420 C60 330, 120 315, 180 315 C240 315, 300 330, 310 420 Z" fill="#2c4a3e" opacity="0.9" />
      {/* Neck */}
      <rect x="148" y="255" width="64" height="75" rx="22" fill={model.shadow} />
      {/* Back Hair */}
      <ellipse cx="180" cy="160" rx="108" ry="125" fill={model.hair} />
      {/* Ears */}
      <ellipse cx="86" cy="192" rx="14" ry="26" fill={model.shadow} />
      <ellipse cx="274" cy="192" rx="14" ry="26" fill={model.shadow} />
      {/* Face */}
      <path
        d="M90 155 C90 85, 270 85, 270 155 C272 225, 232 292, 180 295 C128 292, 88 225, 90 155 Z"
        fill={model.skin}
      />
      {/* Hair Fringe */}
      <path
        d="M84 150 C88 70, 272 70, 276 150 C250 105, 190 95, 180 112 C155 95, 108 106, 84 150 Z"
        fill={model.hair}
      />
      {/* Eyebrows */}
      <path d="M116 154 Q138 144 160 152" stroke={model.hair} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M200 152 Q222 144 244 154" stroke={model.hair} strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* Eyes */}
      <ellipse cx="138" cy="176" rx="14" ry="7.5" fill="#ffffff" />
      <circle cx="138" cy="176" r="5.5" fill="#2b211a" />
      <circle cx="140" cy="174" r="1.8" fill="#ffffff" />
      <ellipse cx="222" cy="176" rx="14" ry="7.5" fill="#ffffff" />
      <circle cx="222" cy="176" r="5.5" fill="#2b211a" />
      <circle cx="224" cy="174" r="1.8" fill="#ffffff" />
      {/* Nose */}
      <path d="M180 172 L175 215 Q180 222 188 216" stroke={model.shadow} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      {/* Mouth */}
      <path d="M154 246 Q180 260 206 246" stroke={model.lip} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function VirtualTryOnModal({ isOpen, onClose, product, initialVariant }) {
  const [mode, setMode] = useState('model'); // 'model' | 'webcam' | 'upload'
  const [selectedModelIdx, setSelectedModelIdx] = useState(0);
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [webcamError, setWebcamError] = useState('');
  const [variantIdx, setVariantIdx] = useState(() => {
    const idx = product?.variants?.findIndex((v) => v.sku === initialVariant?.sku);
    return idx >= 0 ? idx : 0;
  });

  // Alignment controls
  const [scale, setScale] = useState(1.0);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(-14);
  const [tilt, setTilt] = useState(0);
  const [userPd, setUserPd] = useState(62);
  const [dragging, setDragging] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });

  useEffect(() => {
    if (!isOpen || mode !== 'webcam') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    setWebcamError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setWebcamError('Webcam API is unavailable in this browser. Try a Studio Model or upload a selfie.');
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' } })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        setWebcamError('Camera permission denied or no webcam detected. Use Studio Models or upload a photo.');
      });

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, mode]);

  if (!isOpen || !product) return null;

  const variant = product.variants?.[variantIdx] || product.variants?.[0] || {};
  const frameWidthMm = product.measurements?.totalWidth || 138;
  const recommendedFrameWidth = userPd * 2.22;
  const diff = frameWidthMm - recommendedFrameWidth;
  const fitVerdict =
    Math.abs(diff) <= 5
      ? { label: 'Ideal Optical Fit', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
      : diff < -5
      ? { label: 'Snug / Narrow Fit', tone: 'text-amber-700 bg-amber-50 border-amber-200' }
      : { label: 'Relaxed / Wide Fit', tone: 'text-sky-700 bg-sky-50 border-sky-200' };

  const handlePointerDown = (e) => {
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    setOffsetX(dragStartRef.current.origX + (e.clientX - dragStartRef.current.x));
    setOffsetY(dragStartRef.current.origY + (e.clientY - dragStartRef.current.y));
  };

  const handlePointerUp = () => setDragging(false);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPhoto(reader.result);
      setMode('upload');
    };
    reader.readAsDataURL(file);
  };

  const resetPosition = () => {
    setScale(1.0);
    setOffsetX(0);
    setOffsetY(-14);
    setTilt(0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-[#FAF8F5] rounded-2xl border border-hairline shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-white border-b border-hairline flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Virtual Try-On
            </p>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {product.name} · {variant.colorName}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-12 flex-1 overflow-y-auto">
          {/* Canvas Stage */}
          <div className="md:col-span-7 bg-[#EFE9DF] p-5 flex flex-col items-center justify-center relative">
            <div className="flex flex-wrap gap-2 mb-3 w-full justify-center">
              <button
                onClick={() => setMode('model')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  mode === 'model'
                    ? 'bg-[#1A1917] text-white border-[#1A1917]'
                    : 'bg-white text-ink border-hairline'
                }`}
              >
                Studio Models
              </button>
              <button
                onClick={() => setMode('webcam')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  mode === 'webcam'
                    ? 'bg-[#1A1917] text-white border-[#1A1917]'
                    : 'bg-white text-ink border-hairline'
                }`}
              >
                <Camera className="w-3.5 h-3.5" /> Live Webcam
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border bg-white text-ink border-hairline cursor-pointer hover:border-stone-400">
                <Upload className="w-3.5 h-3.5" /> Upload Selfie
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>

            <div
              className="relative w-full max-w-[360px] aspect-[6/7] rounded-2xl overflow-hidden bg-stone-200 border border-hairline shadow-inner select-none"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              {mode === 'model' && <StudioFaceSVG model={STUDIO_MODELS[selectedModelIdx]} />}

              {mode === 'webcam' && (
                <>
                  {webcamError ? (
                    <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-muted bg-stone-100">
                      {webcamError}
                    </div>
                  ) : (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  )}
                </>
              )}

              {mode === 'upload' && uploadedPhoto && (
                <img
                  src={uploadedPhoto}
                  alt="Uploaded face"
                  className="w-full h-full object-cover"
                />
              )}

              {/* Draggable Frame Overlay */}
              <div
                onPointerDown={handlePointerDown}
                style={{
                  transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale}) rotate(${tilt}deg)`,
                }}
                className="absolute inset-0 flex items-center justify-center cursor-grab active:cursor-grabbing"
              >
                <div className="w-[62%] pointer-events-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]">
                  <FrameDiagramSVG
                    frameShape={product.frameShape}
                    category={product.category}
                    colorHex={variant.colorHex}
                    secondaryHex={variant.secondaryHex}
                    lensTintHex={variant.lensTintHex}
                    lensOpacity={variant.lensOpacity}
                    overlayOnly
                  />
                </div>
              </div>

              <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[11px] bg-black/55 text-white px-3 py-1 rounded-full backdrop-blur-sm pointer-events-none">
                Drag frame to align on bridge
              </span>
            </div>

            {mode === 'model' && (
              <div className="flex gap-2 mt-3">
                {STUDIO_MODELS.map((m, i) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedModelIdx(i)}
                    className={`px-3 py-1 rounded-full text-xs border ${
                      selectedModelIdx === i
                        ? 'bg-[#2C4A3E] text-white border-[#2C4A3E]'
                        : 'bg-white text-muted border-hairline'
                    }`}
                  >
                    {m.label.replace('Studio Model ', 'Model ')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Controls & Fit Analyzer */}
          <div className="md:col-span-5 p-6 space-y-6 bg-white">
            {/* Color Switcher */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Frame Color: <span className="text-ink">{variant.colorName}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants?.map((v, idx) => (
                  <button
                    key={v.sku}
                    onClick={() => setVariantIdx(idx)}
                    className={`w-8 h-8 rounded-full border-2 transition ${
                      idx === variantIdx
                        ? 'border-[#1A1917] scale-110'
                        : 'border-white ring-1 ring-stone-300'
                    }`}
                    style={{ backgroundColor: v.colorHex }}
                    title={v.colorName}
                  />
                ))}
              </div>
            </div>

            {/* Alignment Sliders */}
            <div className="space-y-3.5 pt-3 border-t border-hairline">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" /> Fit & Alignment
                </span>
                <button
                  onClick={resetPosition}
                  className="text-xs text-[#2C4A3E] font-medium inline-flex items-center gap-1 hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Frame Size Scale</span>
                  <span className="font-medium">{Math.round(scale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.65"
                  max="1.45"
                  step="0.02"
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full accent-[#2C4A3E]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Bridge Tilt</span>
                  <span className="font-medium">{tilt}°</span>
                </div>
                <input
                  type="range"
                  min="-15"
                  max="15"
                  step="1"
                  value={tilt}
                  onChange={(e) => setTilt(Number(e.target.value))}
                  className="w-full accent-[#2C4A3E]"
                />
              </div>
            </div>

            {/* PD Optical Fit Calculator */}
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-hairline space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Optical PD Fit Check
                </span>
                <span className="text-xs font-semibold text-ink">{userPd} mm PD</span>
              </div>
              <input
                type="range"
                min="54"
                max="72"
                step="1"
                value={userPd}
                onChange={(e) => setUserPd(Number(e.target.value))}
                className="w-full accent-[#2C4A3E]"
              />
              <div className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-2 ${fitVerdict.tone}`}>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {fitVerdict.label} ({frameWidthMm}mm frame width vs. ~{Math.round(recommendedFrameWidth)}mm ideal)
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-full bg-[#1A1917] text-white text-sm font-semibold hover:bg-[#2C4A3E] transition"
            >
              Done Trying On
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
