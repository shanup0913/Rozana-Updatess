import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { FilePlus2, Upload, Download, Trash2, ArrowUp, ArrowDown, FileText, Image } from 'lucide-react';

async function fileToPngOrJpgBytes(file) {
  if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
    return { kind: 'jpg', bytes: await file.arrayBuffer() };
  }
  if (file.type === 'image/png') {
    return { kind: 'png', bytes: await file.arrayBuffer() };
  }
  // Convert WEBP/GIF/other image via canvas to PNG
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new window.Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    const pngBlob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    return { kind: 'png', bytes: await pngBlob.arrayBuffer() };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function PdfGeneratorTool() {
  const [mode, setMode] = useState('images'); // 'images' | 'text'
  const [images, setImages] = useState([]);
  const [pageSize, setPageSize] = useState('A4');
  const [margin, setMargin] = useState(24);

  const [docTitle, setDocTitle] = useState('');
  const [docAuthor, setDocAuthor] = useState('ROZANA UPDATES');
  const [docBody, setDocBody] = useState('');
  const [fontSize, setFontSize] = useState(12);
  const [filename, setFilename] = useState('rozana-updates-document.pdf');

  const [generating, setGenerating] = useState(false);
  const [outputUrl, setOutputUrl] = useState('');
  const [outputSizeKb, setOutputSizeKb] = useState(0);
  const [error, setError] = useState('');

  const handleAddImages = (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    setOutputUrl('');
    setError('');
    setImages((prev) => [
      ...prev,
      ...files.map((f) => ({
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        file: f,
        preview: URL.createObjectURL(f),
      })),
    ]);
  };

  const moveImage = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setImages(copy);
  };

  const removeImage = (id) => {
    setImages((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGenerate = async () => {
    setError('');
    setGenerating(true);
    setOutputUrl('');

    try {
      const pdfDoc = await PDFDocument.create();
      pdfDoc.setCreator('ROZANA UPDATES PDF Generator');
      if (docAuthor) pdfDoc.setAuthor(docAuthor);
      if (docTitle) pdfDoc.setTitle(docTitle);

      if (mode === 'images') {
        if (images.length === 0) {
          throw new Error('Please upload at least one image to generate a PDF.');
        }

        for (const item of images) {
          const { kind, bytes } = await fileToPngOrJpgBytes(item.file);
          const embedded = kind === 'jpg' ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);
          const { width: imgW, height: imgH } = embedded.scale(1);

          let pageW;
          let pageH;
          if (pageSize === 'Fit') {
            pageW = imgW + margin * 2;
            pageH = imgH + margin * 2;
          } else if (pageSize === 'Letter') {
            pageW = 612;
            pageH = 792;
          } else {
            pageW = 595.28;
            pageH = 841.89;
          }

          const page = pdfDoc.addPage([pageW, pageH]);
          const maxW = Math.max(10, pageW - margin * 2);
          const maxH = Math.max(10, pageH - margin * 2);
          const scale = Math.min(maxW / imgW, maxH / imgH, 1);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          page.drawImage(embedded, {
            x: (pageW - drawW) / 2,
            y: (pageH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      } else {
        if (!docBody.trim() && !docTitle.trim()) {
          throw new Error('Please enter a title or body text to generate a PDF.');
        }

        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const pageW = 595.28;
        const pageH = 841.89;
        const pad = 50;
        const usableW = pageW - pad * 2;

        let page = pdfDoc.addPage([pageW, pageH]);
        let y = pageH - pad;

        if (docTitle.trim()) {
          const titleSize = 18;
          page.drawText(docTitle.trim().slice(0, 120), {
            x: pad,
            y,
            size: titleSize,
            font: boldFont,
            color: rgb(0.08, 0.08, 0.12),
          });
          y -= 26;
        }

        if (docAuthor.trim()) {
          page.drawText(`Prepared via ${docAuthor.trim()}`, {
            x: pad,
            y,
            size: 9,
            font,
            color: rgb(0.45, 0.45, 0.5),
          });
          y -= 22;
        }

        const lineHeight = fontSize * 1.45;
        const paragraphs = docBody.replace(/\r/g, '').split('\n');

        for (const para of paragraphs) {
          const words = para.split(/\s+/).filter(Boolean);
          if (words.length === 0) {
            y -= lineHeight * 0.7;
            if (y < pad + 20) {
              page = pdfDoc.addPage([pageW, pageH]);
              y = pageH - pad;
            }
            continue;
          }

          let currentLine = '';
          for (const word of words) {
            const candidate = currentLine ? `${currentLine} ${word}` : word;
            const textWidth = font.widthOfTextAtSize(candidate, fontSize);
            if (textWidth > usableW && currentLine) {
              if (y < pad + 20) {
                page = pdfDoc.addPage([pageW, pageH]);
                y = pageH - pad;
              }
              page.drawText(currentLine, {
                x: pad,
                y,
                size: fontSize,
                font,
                color: rgb(0.12, 0.14, 0.18),
              });
              y -= lineHeight;
              currentLine = word;
            } else {
              currentLine = candidate;
            }
          }
          if (currentLine) {
            if (y < pad + 20) {
              page = pdfDoc.addPage([pageW, pageH]);
              y = pageH - pad;
            }
            page.drawText(currentLine, {
              x: pad,
              y,
              size: fontSize,
              font,
              color: rgb(0.12, 0.14, 0.18),
            });
            y -= lineHeight * 1.15;
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      setOutputUrl(URL.createObjectURL(blob));
      setOutputSizeKb((blob.size / 1024).toFixed(1));
    } catch (err) {
      setError(err.message || 'Failed to generate PDF.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="font-serif text-xl font-bold flex items-center gap-2">
          <FilePlus2 className="h-5 w-5 text-pulse-red" /> PDF Generator
        </h2>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('images')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold ${
              mode === 'images'
                ? 'bg-pulse-red text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Image className="h-3.5 w-3.5" /> Images to PDF
          </button>
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold ${
              mode === 'text'
                ? 'bg-pulse-red text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Text to PDF
          </button>
        </div>
      </div>

      {mode === 'images' ? (
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-pulse-red p-6 cursor-pointer bg-slate-50 dark:bg-slate-800/40">
            <Upload className="h-6 w-6 text-pulse-red mb-1.5" />
            <span className="text-sm font-bold">Add JPG, PNG, or WEBP images (multiple supported)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleAddImages}
              className="hidden"
            />
          </label>

          {images.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {images.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-2.5 flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50"
                >
                  <img
                    src={item.preview}
                    alt={item.file.name}
                    className="h-14 w-14 rounded object-cover flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate">
                      Page {idx + 1}: {item.file.name}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        className="rounded border border-slate-300 dark:border-slate-600 p-1 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        className="rounded border border-slate-300 dark:border-slate-600 p-1 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(item.id)}
                        className="rounded border border-red-300 p-1 text-red-600 ml-auto"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Page Size
              </label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value="A4">A4 Standard</option>
                <option value="Letter">US Letter</option>
                <option value="Fit">Fit to Image Size</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Page Margin
              </label>
              <select
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value={0}>No Margin (0 pt)</option>
                <option value={24}>Normal (24 pt)</option>
                <option value={48}>Wide (48 pt)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Output Filename
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Document Title (English/ASCII)"
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm"
            />
            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            >
              <option value={11}>11 pt Font</option>
              <option value={12}>12 pt Font</option>
              <option value={14}>14 pt Font</option>
            </select>
          </div>
          <textarea
            rows={8}
            value={docBody}
            onChange={(e) => setDocBody(e.target.value)}
            placeholder="Type or paste your document content here..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={docAuthor}
              onChange={(e) => setDocAuthor(e.target.value)}
              placeholder="Author / Organization"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="output.pdf"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={generating}
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-50 px-5 py-2.5 text-sm font-bold text-white"
        >
          <FilePlus2 className="h-4 w-4" />
          {generating ? 'Generating PDF...' : 'Generate PDF'}
        </button>

        {outputUrl && (
          <a
            href={outputUrl}
            download={filename.endsWith('.pdf') ? filename : `${filename}.pdf`}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white"
          >
            <Download className="h-4 w-4" /> Download PDF ({outputSizeKb} KB)
          </a>
        )}
      </div>
    </div>
  );
}
