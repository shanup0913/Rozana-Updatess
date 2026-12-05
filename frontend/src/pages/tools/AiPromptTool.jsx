import { useState } from 'react';
import { Sparkles, Copy, Check, RotateCcw, Trash2, AlertCircle } from 'lucide-react';
import { publicApi } from '../../services/api';

export default function AiPromptTool({ aiConfigured }) {
  const [role, setRole] = useState('Senior Copy Editor');
  const [goal, setGoal] = useState('');
  const [context, setContext] = useState('');
  const [tone, setTone] = useState('Clear & Professional');
  const [format, setFormat] = useState('Bulleted Summary');
  const [output, setOutput] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const buildStructuredPrompt = () => {
    setError('');
    if (!goal.trim()) {
      setError('Please enter your primary goal or task to build a prompt.');
      return;
    }

    const assembled = [
      `Act as an experienced ${role || 'subject-matter expert'}.`,
      `\nObjective:\n${goal.trim()}`,
      context.trim() ? `\nContext & Constraints:\n${context.trim()}` : '',
      `\nTone: ${tone}`,
      `Output Format: ${format}`,
      `\nStrict Rule: Stick only to verified information provided or clearly flag anything that needs fact-checking.`,
    ]
      .filter(Boolean)
      .join('\n');

    setOutput(assembled);
  };

  const handleEnhanceWithAi = async () => {
    setError('');
    if (!goal.trim()) {
      setError('Please enter your primary goal or task first.');
      return;
    }
    setLoadingAi(true);
    try {
      const { data } = await publicApi.post('/tools/ai-run', {
        tool: 'ai-prompt-generator',
        input: `${goal.trim()}${context.trim() ? ` | Context: ${context.trim()}` : ''}`,
        options: { tone, format, platform: role },
      });
      setOutput(data.output);
    } catch (err) {
      setError(err.response?.data?.message || 'AI enhancement failed.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    setRole('Senior Copy Editor');
    setGoal('');
    setContext('');
    setTone('Clear & Professional');
    setFormat('Bulleted Summary');
    setOutput('');
    setError('');
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-pulse-red" /> AI Prompt Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Assemble structured R.C.T.F. prompts locally or refine them using our connected AI API.
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            aiConfigured
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {aiConfigured ? 'Template + Live AI Ready' : 'Local Template Builder'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
            AI Persona / Role
          </label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          >
            <option>Clear &amp; Professional</option>
            <option>Educational &amp; Simple</option>
            <option>Journalistic &amp; Neutral</option>
            <option>Engaging Creator Style</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
            Output Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          >
            <option>Bulleted Summary</option>
            <option>Step-by-Step Guide</option>
            <option>Comparison Table</option>
            <option>Short Video Script</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
          Goal / Task *
        </label>
        <input
          type="text"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="e.g., Explain UPSC prelims current affairs preparation strategy for working students"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
          Context / Constraints (Optional)
        </label>
        <textarea
          rows={3}
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="e.g., Keep under 250 words, include daily 2-hour timetable, avoid jargon"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-sm"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={buildStructuredPrompt}
          className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2 text-xs sm:text-sm font-bold text-white"
        >
          <Sparkles className="h-4 w-4" /> Generate Structured Prompt
        </button>
        <button
          type="button"
          disabled={loadingAi}
          onClick={handleEnhanceWithAi}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-2 text-xs sm:text-sm font-bold text-white"
        >
          {loadingAi ? 'Enhancing via AI...' : 'Enhance with AI API'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold disabled:opacity-40"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={() => setOutput('')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear Output
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-500"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {output && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-pulse-red mb-2">
            Generated Prompt
          </div>
          <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-100">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
