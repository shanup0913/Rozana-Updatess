import { useState } from 'react';
import { Upload, Download, Lock, Unlock, Image as ImageIcon, RefreshCw } from 'lucide-react';

const PRESETS = [
  { id: 'custom', label: 'Custom Dimensions', width: null, height: null },
  { id: 'passport', label: 'Passport Photo (350 × 450 px)', width: 350, height: 450 },
  { id: 'ssc', label: 'SSC / UPSC Photo (200 × 230 px)', width: 200, height: 230 },
  { id: 'signature', label: 'Signature Strip (140 × 60 px)', width: 140, height: 60 },
  { id: 'banner', label: 'News / Social Banner (1200 × 630 px)', width: 1200, height: 630 },
];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

export default function ImageResizerTool() {
  const [sourceFile, setSourceFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [origDims, setOrigDims] = useState({ width: 0, height: 0 });
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockRatio, setLockRatio] = useState(true);
  const [preset, setPreset] = useState('custom');
  const [format, setFormat] = useState('image/jpeg');
  const [quality, setQuality] = useState(85);
  const [targetMaxKb, setTargetMaxKb] = useState('');
  const [result, setResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid JPG, PNG, or WEBP image.');
      return;
    }

    setError('');
    setResult(null);
    const readerUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSourceFile(file);
      setSourceUrl(readerUrl);
      setOrigDims({ width: img.naturalWidth, height: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setPreset('custom');
    };
    img.onerror = () => setError('Could not decode selected image.');
    img.src = readerUrl;
  };

  const handlePresetChange = (presetId) => {
    setPreset(presetId);
    const found = PRESETS.find((p) => p.id === presetId);
    if (found && found.width && found.height) {
      setLockRatio(false);
      setWidth(found.width);
      setHeight(found.height);
    } else if (origDims.width) {
      setWidth(origDims.width);
      setHeight(origDims.height);
    }
  };

  const handleWidthChange = (val) => {
    const num = Math.max(1, parseInt(val, 10) || 1);
    setWidth(num);
    if (lockRatio && origDims.width > 0) {
      setHeight(Math.max(1, Math.round((num * origDims.height) / origDims.width)));
    }
  };

  const handleHeightChange = (val) => {
    const num = Math.max(1, parseInt(val, 10) || 1);
    setHeight(num);
    if (lockRatio && origDims.height > 0) {
      setWidth(Math.max(1, Math.round((num * origDims.width) / origDims.height)));
    }
  };

  const handleResize = async () => {
    if (!sourceUrl) return;
    setProcessing(true);
    setError('');

    try {
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = sourceUrl;
      });

      const targetW = Math.max(1, Math.min(8000, Number(width) || img.naturalWidth));
      const targetH = Math.max(1, Math.min(8000, Number(height) || img.naturalHeight));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);

      let q = Math.max(0.1, Math.min(1, quality / 100));
      let blob = await canvasToBlob(canvas, format, q);

      // Iteratively reduce quality if a target max KB was specified (for JPEG/WEBP)
      const maxKbNum = parseFloat(targetMaxKb);
      if (maxKbNum > 0 && format !== 'image/png') {
        const targetBytes = maxKbNum * 1024;
        while (blob && blob.size > targetBytes && q > 0.12) {
          q = Math.max(0.1, q - 0.08);
          blob = await canvasToBlob(canvas, format, q);
        }
      }

      if (!blob) throw new Error('Image encoding failed.');

      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const baseName = (sourceFile?.name || 'image').replace(/\.[^.]+$/, '');
      const downloadUrl = URL.createObjectURL(blob);

      setResult({
        url: downloadUrl,
        size: blob.size,
        width: targetW,
        height: targetH,
        filename: `${baseName}-${targetW}x${targetH}.${ext}`,
        appliedQuality: Math.round(q * 100),
      });
    } catch (err) {
      setError(err.message || 'Failed to resize image.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-pulse-red" /> Image Resizer &amp; KB Compressor
          </h2>
          {sourceFile && (
            <span className="text-xs font-mono text-slate-500">
              Original: {origDims.width}×{origDims.height} ({formatBytes(sourceFile.size)})
            </span>
          )}
        </div>

        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-pulse-red p-6 cursor-pointer transition-colors bg-slate-50 dark:bg-slate-800/40">
          <Upload className="h-7 w-7 text-pulse-red mb-2" />
          <span className="text-sm font-bold text-slate-800 dark:text-white">
            {sourceFile ? sourceFile.name : 'Choose JPG, PNG, or WEBP image'}
          </span>
          <span className="text-xs text-slate-500 mt-1">
            Processed 100% locally in your browser
          </span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>

        {error && (
          <p className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Exam / Portal Preset
            </label>
            <select
              value={preset}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Width (px)
            </label>
            <input
              type="number"
              min={1}
              max={8000}
              value={width}
              onChange={(e) => handleWidthChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Height (px)
              </label>
              <button
                type="button"
                onClick={() => setLockRatio(!lockRatio)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-pulse-red"
              >
                {lockRatio ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                {lockRatio ? 'Ratio Locked' : 'Free Ratio'}
              </button>
            </div>
            <input
              type="number"
              min={1}
              max={8000}
              value={height}
              onChange={(e) => handleHeightChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Output Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            >
              <option value="image/jpeg">JPEG (.jpg)</option>
              <option value="image/png">PNG (.png)</option>
              <option value="image/webp">WEBP (.webp)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Target Max Size (KB, optional)
            </label>
            <input
              type="number"
              min={5}
              placeholder="e.g. 50 or 100"
              value={targetMaxKb}
              onChange={(e) => setTargetMaxKb(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1">
              <span>QUALITY</span>
              <span className="font-mono">{quality}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-pulse-red"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={!sourceFile || processing}
          onClick={handleResize}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-50 py-2.5 text-sm font-bold text-white transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
          {processing ? 'Resizing Image...' : 'Resize & Optimize Image'}
        </button>
      </div>

      {/* Result Preview Panel */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <h3 className="font-serif text-lg font-bold mb-3">Output Preview</h3>
          {result ? (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2 flex items-center justify-center max-h-72">
                <img
                  src={result.url}
                  alt="Resized output"
                  className="max-h-64 w-auto object-contain rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                  <span className="text-slate-500 block">New Dimensions</span>
                  <strong className="font-mono text-sm">
                    {result.width} × {result.height} px
                  </strong>
                </div>
                <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                  <span className="text-slate-500 block">New File Size</span>
                  <strong className="font-mono text-sm text-emerald-600">
                    {formatBytes(result.size)}
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-60 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs text-slate-500 text-center p-6">
              Upload an image and click &ldquo;Resize &amp; Optimize Image&rdquo; to preview and
              download.
            </div>
          )}
        </div>

        {result && (
          <a
            href={result.url}
            download={result.filename}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <Download className="h-4 w-4" /> Download {result.filename}
          </a>
        )}
      </div>
    </div>
  );
}
