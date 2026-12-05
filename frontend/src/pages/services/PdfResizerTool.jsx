import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument } from 'pdf-lib';
import { Minimize2, Upload, Download, CheckCircle2 } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const COMPRESSION_PRESETS = [
  { id: 'high', label: 'High Clarity (150 DPI, 82% quality)', dpi: 150, quality: 0.82 },
  { id: 'balanced', label: 'Balanced (110 DPI, 68% quality)', dpi: 110, quality: 0.68 },
  { id: 'compact', label: 'Govt / Exam Portal (80 DPI, 52% quality)', dpi: 80, quality: 0.52 },
  { id: 'extreme', label: 'Maximum Shrink (60 DPI, 38% quality)', dpi: 60, quality: 0.38 },
];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function PdfResizerTool() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [presetId, setPresetId] = useState('compact');
  const [progress, setProgress] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF document.');
      return;
    }

    setError('');
    setResult(null);
    try {
      const buf = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: buf }).promise;
      setPdfFile(file);
      setPageCount(doc.numPages);
    } catch {
      setError('Could not read the selected PDF file.');
    }
  };

  const handleCompress = async () => {
    if (!pdfFile) return;
    setProcessing(true);
    setError('');
    setResult(null);

    try {
      const preset = COMPRESSION_PRESETS.find((p) => p.id === presetId) || COMPRESSION_PRESETS[2];
      const scale = preset.dpi / 72;

      const srcBuffer = await pdfFile.arrayBuffer();
      const srcPdf = await pdfjsLib.getDocument({ data: srcBuffer }).promise;
      const outPdf = await PDFDocument.create();

      for (let pageNum = 1; pageNum <= srcPdf.numPages; pageNum += 1) {
        setProgress(`Optimizing page ${pageNum} of ${srcPdf.numPages}...`);
        const page = await srcPdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const origViewport = page.getViewport({ scale: 1 });

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport }).promise;

        const jpgBlob = await new Promise((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', preset.quality)
        );
        const jpgBytes = await jpgBlob.arrayBuffer();
        const embedded = await outPdf.embedJpg(jpgBytes);

        const newPage = outPdf.addPage([origViewport.width, origViewport.height]);
        newPage.drawImage(embedded, {
          x: 0,
          y: 0,
          width: origViewport.width,
          height: origViewport.height,
        });
      }

      const outBytes = await outPdf.save({ useObjectStreams: true });
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      const savedPct = Math.round(((pdfFile.size - blob.size) / pdfFile.size) * 100);
      const baseName = pdfFile.name.replace(/\.pdf$/i, '');

      setResult({
        url: URL.createObjectURL(blob),
        size: blob.size,
        savedPct,
        filename: `${baseName}-resized.pdf`,
      });
    } catch (err) {
      setError(err.message || 'Failed to resize PDF.');
    } finally {
      setProcessing(false);
      setProgress('');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-bold flex items-center gap-2">
          <Minimize2 className="h-5 w-5 text-pulse-red" /> PDF Resizer &amp; Compressor
        </h2>
        {pdfFile && (
          <span className="text-xs font-mono text-slate-500">
            {pageCount} page(s) • Original: {formatBytes(pdfFile.size)}
          </span>
        )}
      </div>

      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-pulse-red p-7 cursor-pointer bg-slate-50 dark:bg-slate-800/40">
        <Upload className="h-7 w-7 text-pulse-red mb-2" />
        <span className="text-sm font-bold text-slate-800 dark:text-white">
          {pdfFile ? pdfFile.name : 'Choose a PDF file to resize/compress'}
        </span>
        <span className="text-xs text-slate-500 mt-1">
          Ideal for reducing scanned PDFs for government job &amp; scholarship portals
        </span>
        <input type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Compression Level
          </label>
          <select
            value={presetId}
            onChange={(e) => setPresetId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
          >
            {COMPRESSION_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={!pdfFile || processing}
          onClick={handleCompress}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-50 px-5 py-2.5 text-sm font-bold text-white"
        >
          <Minimize2 className="h-4 w-4" />
          {processing ? progress || 'Compressing PDF...' : 'Resize & Compress PDF'}
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      {result && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 text-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                Resized PDF Ready: {formatBytes(result.size)}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {result.savedPct > 0
                  ? `Reduced file size by ${result.savedPct}% (from ${formatBytes(pdfFile.size)})`
                  : `Original was already compact (${formatBytes(pdfFile.size)}); try a lower DPI preset if you need a smaller file.`}
              </p>
            </div>
          </div>

          <a
            href={result.url}
            download={result.filename}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs sm:text-sm font-bold text-white flex-shrink-0"
          >
            <Download className="h-4 w-4" /> Download PDF
          </a>
        </div>
      )}
    </div>
  );
}
