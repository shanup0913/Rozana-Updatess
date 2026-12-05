import { useMemo, useState } from 'react';
import { Copy, Check, RotateCcw, Trash2, FileText } from 'lucide-react';

const SAMPLE_TEXT =
  'Rozana Updates delivers fast, verified national, international, tech, and sports journalism across India. Good writing combines clarity, verified facts, and concise sentences so readers grasp key developments effortlessly.';

export default function WordCounterTool() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const normalized = words.map((w) => w.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, '')).filter(Boolean);
    const uniqueWords = new Set(normalized).size;
    const sentences = trimmed
      ? trimmed.split(/[.!?।]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length
      : 0;
    const readingMins = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 200)) : 0;
    const speakingMins = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 130)) : 0;

    const freq = {};
    for (const w of normalized) {
      if (w.length < 3) continue;
      freq[w] = (freq[w] || 0) + 1;
    }
    const topKeywords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      wordCount,
      uniqueWords,
      sentences,
      paragraphs,
      readingMins,
      speakingMins,
      topKeywords,
    };
  }, [text]);

  const handleCopyStats = async () => {
    const summary = `Words: ${stats.wordCount} | Unique: ${stats.uniqueWords} | Sentences: ${stats.sentences} | Paragraphs: ${stats.paragraphs} | Reading Time: ${stats.readingMins} min`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <FileText className="h-5 w-5 text-pulse-red" /> Word Counter &amp; Readability Stats
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Instant real-time word, sentence, paragraph, reading time, and keyword density analyzer.
          </p>
        </div>
        <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-bold">
          Instant Client Tool
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', value: stats.wordCount },
          { label: 'Unique Words', value: stats.uniqueWords },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Paragraphs', value: stats.paragraphs },
          { label: 'Read Time', value: `${stats.readingMins} min` },
          { label: 'Speak Time', value: `${stats.speakingMins} min` },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 text-center"
          >
            <div className="font-serif text-2xl font-black text-slate-950 dark:text-white">
              {card.value}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {card.label}
            </div>
          </div>
        ))}
      </div>

      <textarea
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your article, essay, script, or post here..."
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 text-sm focus:border-pulse-red focus:outline-none"
      />

      {stats.topKeywords.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-500 uppercase">Top Keywords:</span>
          {stats.topKeywords.map(([word, count]) => (
            <span
              key={word}
              className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-mono"
            >
              {word} ({count})
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopyStats}
          className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2 text-xs font-bold text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Stats' : 'Copy Stats'}
        </button>
        <button
          type="button"
          onClick={() => setText(SAMPLE_TEXT)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Load Sample / Reset
        </button>
        <button
          type="button"
          onClick={() => setText('')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </button>
      </div>
    </div>
  );
}
