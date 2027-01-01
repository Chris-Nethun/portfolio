import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  FiX,
  FiZoomIn,
  FiZoomOut,
  FiRotateCw,
  FiRotateCcw,
  FiRefreshCw,
  FiCheck,
  FiMove,
} from 'react-icons/fi';

const DEFAULT_MAX_OUTPUT_SIZE = 1200;

/**
 * Progressive 2x-stepped downscale to preserve crispness when shrinking
 * large camera photos (e.g. 4000px -> 1200px) without browser bilinear blur.
 */
function downscaleStepped(sourceCanvas, targetWidth, targetHeight) {
  let current = sourceCanvas;
  let curW = current.width;
  let curH = current.height;

  while (curW * 0.5 > targetWidth && curH * 0.5 > targetHeight) {
    const nextW = Math.max(Math.round(curW * 0.5), targetWidth);
    const nextH = Math.max(Math.round(curH * 0.5), targetHeight);
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextW;
    stepCanvas.height = nextH;
    const stepCtx = stepCanvas.getContext('2d');
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(current, 0, 0, curW, curH, 0, 0, nextW, nextH);
    current = stepCanvas;
    curW = nextW;
    curH = nextH;
  }

  if (curW === targetWidth && curH === targetHeight) {
    return current;
  }

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetWidth;
  finalCanvas.height = targetHeight;
  const finalCtx = finalCanvas.getContext('2d');
  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = 'high';
  finalCtx.drawImage(current, 0, 0, curW, curH, 0, 0, targetWidth, targetHeight);
  return finalCanvas;
}

const ImageCropModal = ({
  imageSrc,
  originalFileName = 'profile.jpg',
  aspect = 1,
  shape = 'circle',
  title = 'Crop & Frame Profile Photo',
  subtitle = 'Drag to reposition • Scroll or slide to zoom • High-resolution HD export',
  applyLabel = 'Apply Crop & Save HD',
  maxOutputWidth = DEFAULT_MAX_OUTPUT_SIZE,
  showCardGuide = false,
  onClose,
  onApply,
}) => {
  const [imgElement, setImgElement] = useState(null);
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [exporting, setExporting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [stageDims, setStageDims] = useState(() => {
    const baseW = aspect > 1 ? 464 : 320;
    const availW = typeof window !== 'undefined' ? Math.min(baseW, window.innerWidth - 72) : baseW;
    return {
      width: Math.max(240, Math.round(availW)),
      height: Math.max(135, Math.round(Math.max(240, availW) / aspect)),
    };
  });

  const viewportRef = useRef(null);

  useEffect(() => {
    const updateDims = () => {
      const baseW = aspect > 1 ? 464 : 320;
      const availW = Math.min(baseW, window.innerWidth - 72);
      const w = Math.max(240, Math.round(availW));
      const h = Math.max(135, Math.round(w / aspect));
      setStageDims({ width: w, height: h });
    };
    updateDims();
    window.addEventListener('resize', updateDims);
    return () => window.removeEventListener('resize', updateDims);
  }, [aspect]);

  const vpW = stageDims.width;
  const vpH = stageDims.height;

  useEffect(() => {
    if (!imageSrc) return;
    setLoadError('');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImgElement(img);
      setImgSize({ width: img.naturalWidth, height: img.naturalHeight });
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
    };
    img.onerror = () => {
      setLoadError('Could not load image for cropping. Please select a local image file.');
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const isQuarterTurn = Math.abs(rotation % 180) === 90;
  const effectiveW = isQuarterTurn ? imgSize.height : imgSize.width;
  const effectiveH = isQuarterTurn ? imgSize.width : imgSize.height;

  // Scale so the image completely covers vpW x vpH at zoom = 1
  const baseScale =
    effectiveW > 0 && effectiveH > 0
      ? Math.max(vpW / effectiveW, vpH / effectiveH)
      : 1;

  const clampOffset = useCallback(
    (nextX, nextY, nextZoom = zoom, nextRot = rotation) => {
      const quarter = Math.abs(nextRot % 180) === 90;
      const effW = quarter ? imgSize.height : imgSize.width;
      const effH = quarter ? imgSize.width : imgSize.height;
      if (!effW || !effH) return { x: 0, y: 0 };

      const bScale = Math.max(vpW / effW, vpH / effH);
      const dispW = effW * bScale * nextZoom;
      const dispH = effH * bScale * nextZoom;

      const maxX = Math.max(0, (dispW - vpW) / 2);
      const maxY = Math.max(0, (dispH - vpH) / 2);

      return {
        x: Math.min(maxX, Math.max(-maxX, nextX)),
        y: Math.min(maxY, Math.max(-maxY, nextY)),
      };
    },
    [imgSize.height, imgSize.width, zoom, rotation, vpW, vpH]
  );

  const handleZoomChange = (newZoom) => {
    const clampedZoom = Math.min(4, Math.max(1, Number(newZoom)));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom, rotation));
  };

  const handleRotate = (delta) => {
    const nextRot = (rotation + delta + 360) % 360;
    setRotation(nextRot);
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom, nextRot));
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const startDrag = (clientX, clientY) => {
    setDragging(true);
    setDragStart({ x: clientX - offset.x, y: clientY - offset.y });
  };

  const moveDrag = useCallback(
    (clientX, clientY) => {
      if (!dragging) return;
      const next = clampOffset(clientX - dragStart.x, clientY - dragStart.y);
      setOffset(next);
    },
    [dragging, dragStart.x, dragStart.y, clampOffset]
  );

  const endDrag = useCallback(() => {
    setDragging(false);
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const onMouseMove = (e) => moveDrag(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches[0]) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', endDrag);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', endDrag);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', endDrag);
    };
  }, [dragging, moveDrag, endDrag]);

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    handleZoomChange(zoom + delta);
  };

  const handleExportCrop = async () => {
    if (!imgElement || !effectiveW || !effectiveH) return;
    setExporting(true);

    try {
      // 1. Render rotated full-resolution source image onto a canvas
      const rotatedCanvas = document.createElement('canvas');
      rotatedCanvas.width = effectiveW;
      rotatedCanvas.height = effectiveH;
      const rCtx = rotatedCanvas.getContext('2d');
      rCtx.imageSmoothingEnabled = true;
      rCtx.imageSmoothingQuality = 'high';
      rCtx.translate(effectiveW / 2, effectiveH / 2);
      rCtx.rotate((rotation * Math.PI) / 180);
      rCtx.drawImage(imgElement, -imgSize.width / 2, -imgSize.height / 2);

      // 2. Map viewport crop rectangle back into full-resolution source pixel coordinates
      const totalScale = baseScale * zoom;
      const cropPixelW = vpW / totalScale;
      const cropPixelH = vpH / totalScale;
      const centerX = effectiveW / 2 - offset.x / totalScale;
      const centerY = effectiveH / 2 - offset.y / totalScale;

      const sx = Math.max(0, Math.min(effectiveW - cropPixelW, centerX - cropPixelW / 2));
      const sy = Math.max(0, Math.min(effectiveH - cropPixelH, centerY - cropPixelH / 2));
      const sw = Math.min(cropPixelW, effectiveW - sx);
      const sh = Math.min(cropPixelH, effectiveH - sy);

      // 3. Extract raw native-resolution crop first (zero quality loss)
      const nativeW = Math.max(1, Math.round(sw));
      const nativeH = Math.max(1, Math.round(sh));
      const rawCropCanvas = document.createElement('canvas');
      rawCropCanvas.width = nativeW;
      rawCropCanvas.height = nativeH;
      const rawCtx = rawCropCanvas.getContext('2d');
      rawCtx.imageSmoothingEnabled = true;
      rawCtx.imageSmoothingQuality = 'high';
      rawCtx.drawImage(rotatedCanvas, sx, sy, sw, sh, 0, 0, nativeW, nativeH);

      // 4. Stepped downscale only if larger than maxOutputWidth (never upscale smaller crops)
      let targetW = nativeW;
      let targetH = nativeH;
      if (nativeW > maxOutputWidth) {
        const ratio = maxOutputWidth / nativeW;
        targetW = maxOutputWidth;
        targetH = Math.max(1, Math.round(nativeH * ratio));
      }
      const outputCanvas = downscaleStepped(rawCropCanvas, targetW, targetH);

      const blob = await new Promise((resolve) =>
        outputCanvas.toBlob(resolve, 'image/jpeg', 0.95)
      );

      if (!blob) {
        throw new Error('Failed to generate cropped image.');
      }

      const baseName = originalFileName.replace(/\.[^.]+$/, '') || 'image';
      const croppedFile = new File([blob], `${baseName}-cropped.jpg`, {
        type: 'image/jpeg',
      });
      const previewUrl = URL.createObjectURL(blob);

      onApply(croppedFile, previewUrl);
    } catch (err) {
      console.error('Crop export failed:', err);
      setLoadError(
        'Could not export crop (the source URL may restrict editing). Please upload a local image file to crop.'
      );
    } finally {
      setExporting(false);
    }
  };

  const estimatedOutW =
    effectiveW && baseScale
      ? Math.min(Math.round(vpW / (baseScale * zoom)), maxOutputWidth)
      : maxOutputWidth;
  const estimatedOutH = Math.max(1, Math.round(estimatedOutW / aspect));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020c1b]/85 backdrop-blur-md">
      <div
        className={`bg-[#112240] border border-[#233554] rounded-2xl w-full overflow-hidden shadow-2xl ${
          aspect > 1 ? 'max-w-xl' : 'max-w-lg'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#233554]">
          <div>
            <h3 className="text-base font-bold text-[#e6f1ff]">{title}</h3>
            <p className="text-[11px] font-mono text-[#8892b0] mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#8892b0] hover:text-[#64ffda] hover:bg-[#0a192f] transition-colors cursor-pointer"
            aria-label="Close cropper"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {loadError ? (
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-xs font-mono text-red-300 text-center">
              {loadError}
            </div>
          ) : (
            <>
              {/* Interactive Crop Stage */}
              <div className="flex flex-col items-center">
                <div
                  ref={viewportRef}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    startDrag(e.clientX, e.clientY);
                  }}
                  onTouchStart={(e) => {
                    if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY);
                  }}
                  onWheel={handleWheel}
                  style={{ width: vpW, height: vpH }}
                  className="relative overflow-hidden rounded-xl bg-[#020c1b] border-2 border-[#64ffda]/70 select-none touch-none cursor-grab active:cursor-grabbing shadow-inner"
                >
                  {imgElement && (
                    <img
                      src={imageSrc}
                      alt="Crop preview"
                      draggable={false}
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: imgSize.width * baseScale * zoom,
                        height: imgSize.height * baseScale * zoom,
                        maxWidth: 'none',
                        transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
                        transformOrigin: 'center center',
                      }}
                    />
                  )}

                  {/* Frame overlay: circle for avatars, clean border + visible area badge for project cards */}
                  {shape === 'circle' ? (
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        boxShadow: 'inset 0 0 0 9999px rgba(2, 12, 27, 0.35)',
                        borderRadius: '9999px',
                        border: '2px dashed rgba(100, 255, 218, 0.85)',
                      }}
                    />
                  ) : (
                    <>
                      <div className="pointer-events-none absolute inset-0 border-2 border-dashed border-[#64ffda]/80 rounded-xl" />
                      {showCardGuide && (
                        <>
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#112240]/60 via-transparent to-black/25" />
                          <span className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#0a192f]/90 text-[#64ffda] border border-[#64ffda]/40">
                            Visible Card Area
                          </span>
                        </>
                      )}
                    </>
                  )}

                  {/* Subtle rule-of-thirds grid */}
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-25">
                    <div className="border-r border-b border-[#64ffda]" />
                    <div className="border-r border-b border-[#64ffda]" />
                    <div className="border-b border-[#64ffda]" />
                    <div className="border-r border-b border-[#64ffda]" />
                    <div className="border-r border-b border-[#64ffda]" />
                    <div className="border-b border-[#64ffda]" />
                    <div className="border-r border-[#64ffda]" />
                    <div className="border-r border-[#64ffda]" />
                    <div />
                  </div>
                </div>

                <div className="flex items-center space-x-2 mt-2.5 text-[11px] font-mono text-[#8892b0]">
                  <FiMove className="text-[#64ffda]" />
                  <span>
                    Source: {imgSize.width} &times; {imgSize.height}px &bull; Output:{' '}
                    {estimatedOutW} &times; {estimatedOutH}px HD
                  </span>
                </div>
              </div>

              {/* Zoom & Rotate Controls */}
              <div className="space-y-3 bg-[#0a192f] p-4 rounded-xl border border-[#233554]">
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom - 0.15)}
                    className="p-1.5 rounded bg-[#112240] border border-[#233554] text-[#ccd6f6] hover:text-[#64ffda] hover:border-[#64ffda] cursor-pointer"
                    title="Zoom Out"
                  >
                    <FiZoomOut className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    step="0.02"
                    value={zoom}
                    onChange={(e) => handleZoomChange(e.target.value)}
                    className="flex-1 accent-[#64ffda] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom + 0.15)}
                    className="p-1.5 rounded bg-[#112240] border border-[#233554] text-[#ccd6f6] hover:text-[#64ffda] hover:border-[#64ffda] cursor-pointer"
                    title="Zoom In"
                  >
                    <FiZoomIn className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-[#64ffda] w-11 text-right">
                    {zoom.toFixed(1)}x
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleRotate(-90)}
                      className="px-3 py-1.5 rounded-lg bg-[#112240] border border-[#233554] text-xs font-mono text-[#ccd6f6] hover:text-[#64ffda] hover:border-[#64ffda] flex items-center space-x-1.5 cursor-pointer"
                    >
                      <FiRotateCcw className="w-3.5 h-3.5" />
                      <span>Rotate Left</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRotate(90)}
                      className="px-3 py-1.5 rounded-lg bg-[#112240] border border-[#233554] text-xs font-mono text-[#ccd6f6] hover:text-[#64ffda] hover:border-[#64ffda] flex items-center space-x-1.5 cursor-pointer"
                    >
                      <FiRotateCw className="w-3.5 h-3.5" />
                      <span>Rotate Right</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3 py-1.5 rounded-lg bg-[#112240] border border-[#233554] text-xs font-mono text-[#8892b0] hover:text-[#e6f1ff] flex items-center space-x-1.5 cursor-pointer"
                  >
                    <FiRefreshCw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#0a192f] border-t border-[#233554] flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg bg-[#112240] border border-[#233554] text-xs font-mono text-[#ccd6f6] hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={exporting || !imgElement || !!loadError}
            onClick={handleExportCrop}
            className="px-5 py-2.5 rounded-lg bg-[#64ffda] text-[#020c1b] font-bold text-xs font-mono hover:bg-[#4fc3f7] transition-all flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {exporting ? (
              <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FiCheck className="w-4 h-4" />
                <span>{applyLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;
