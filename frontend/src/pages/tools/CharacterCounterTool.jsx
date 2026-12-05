import { useMemo, useState } from 'react';
import { Copy, Check, RotateCcw, Trash2, Hash } from 'lucide-react';

const PLATFORM_LIMITS = [
  { name: 'SEO Title Tag', limit: 60 },
  { name: 'YouTube Video Title', limit: 100 },
  { name: 'Instagram Bio', limit: 150 },
  { name: 'Meta Description', limit: 160 },
  { name: 'X (Twitter) Post', limit: 280 },
  { name: 'Instagram Caption', limit: 2200 },
];

export default function CharacterCounterTool() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const withSpaces = text.length;
    const withoutSpaces = text.replace(/\s/g, '').length;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    const bytes = new Blob([text]).size;
    return { withSpaces, withoutSpaces, lines, bytes };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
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
            <Hash className="h-5 w-5 text-pulse-red" /> Character Counter &amp; Social Limit Checker
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track exact character counts, spaces, bytes, and social/SEO character limits live.
          </p>
        </div>
        <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-bold">
          Instant Client Tool
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Characters (with spaces)', value: stats.withSpaces },
          { label: 'Without Spaces', value: stats.withoutSpaces },
          { label: 'Lines', value: stats.lines },
          { label: 'Size (UTF-8 Bytes)', value: stats.bytes },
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
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your headline, bio, caption, or tweet to check character limits..."
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 text-sm focus:border-pulse-red focus:outline-none"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {PLATFORM_LIMITS.map((p) => {
          const pct = Math.min(100, Math.round((stats.withSpaces / p.limit) * 100));
          const over = stats.withSpaces > p.limit;
          return (
            <div
              key={p.name}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{p.name}</span>
                <span className={`font-mono ${over ? 'text-red-600' : 'text-emerald-600'}`}>
                  {stats.withSpaces} / {p.limit}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all ${over ? 'bg-red-600' : 'bg-emerald-500'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={!text}
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-50 px-4 py-2 text-xs font-bold text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Text' : 'Copy Text'}
        </button>
        <button
          type="button"
          onClick={() => setText('ROZANA UPDATES — Get Update, Before the date!')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Sample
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
