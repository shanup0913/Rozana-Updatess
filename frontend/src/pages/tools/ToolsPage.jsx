import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Sparkles,
  MessageSquareText,
  Hash,
  Youtube,
  Newspaper,
  UserCheck,
  Lightbulb,
  AlignLeft,
  SpellCheck,
  FileText,
  Type,
  PenTool,
  Image as ImageIcon,
  FilePlus2,
  Minimize2,
  Copy,
  Check,
  Trash2,
  RotateCcw,
  AlertCircle,
  Wrench,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import WordCounterTool from './WordCounterTool';
import CharacterCounterTool from './CharacterCounterTool';
import AiPromptTool from './AiPromptTool';
import ImageResizerTool from '../services/ImageResizerTool';
import PdfGeneratorTool from '../services/PdfGeneratorTool';
import PdfResizerTool from '../services/PdfResizerTool';
import { publicApi } from '../../services/api';

const ALL_TOOLS = [
  {
    slug: 'ai-prompt-generator',
    name: 'AI Prompt Generator',
    category: 'AI & Prompting',
    isAi: true,
    hasLocalTemplate: true,
    icon: Sparkles,
    description: 'Craft structured, high-accuracy prompts for any AI tool.',
  },
  {
    slug: 'social-caption-generator',
    name: 'Social Media Caption Generator',
    category: 'AI Creator',
    isAi: true,
    icon: MessageSquareText,
    iconLabel: 'Caption',
    inputLabel: 'Post Topic or Product Details',
    placeholder: 'e.g., Launching our Bihar career alert WhatsApp digest for exam aspirants...',
    platforms: ['Instagram', 'LinkedIn', 'Facebook', 'X (Twitter)'],
    tones: ['Engaging & Professional', 'Informative', 'Friendly', 'Urgent Update'],
    description: 'Generate platform-ready social captions with clear calls to action.',
  },
  {
    slug: 'hashtag-generator',
    name: 'Hashtag Generator',
    category: 'AI Creator',
    isAi: true,
    icon: Hash,
    inputLabel: 'Topic or Niche',
    placeholder: 'e.g., Digital India, AI tutorials for students, Patna startup news...',
    platforms: ['Instagram', 'YouTube Shorts', 'LinkedIn', 'X (Twitter)'],
    tones: ['Balanced Mix', 'Niche Focused'],
    description: 'Generate broad, niche, and regional hashtags cleanly grouped by tier.',
  },
  {
    slug: 'youtube-script-generator',
    name: 'YouTube Script Generator',
    category: 'AI Video',
    isAi: true,
    icon: Youtube,
    inputLabel: 'Video Topic & Key Points',
    placeholder: 'e.g., Top 5 changes in SSC & UPSC exam pattern explained in simple steps...',
    platforms: ['YouTube Long-Form', 'YouTube Shorts', 'Instagram Reels'],
    tones: ['Informative & Conversational', 'News Anchor Style', 'Storytelling'],
    description: 'Create structured scripts with hooks, visual cues, and outro CTAs.',
  },
  {
    slug: 'blog-title-generator',
    name: 'Blog Title Generator',
    category: 'AI Writing',
    isAi: true,
    icon: Newspaper,
    inputLabel: 'Article Topic & Keywords',
    placeholder: 'e.g., Affordable solar power adoption for small shops in Bihar...',
    platforms: ['General Readers', 'Students', 'Business Owners', 'Tech Professionals'],
    tones: ['Informative', 'SEO Focused', 'Editorial'],
    description: 'Generate crisp, trustworthy SEO blog and news titles without clickbait.',
  },
  {
    slug: 'instagram-bio-generator',
    name: 'Instagram Bio Generator',
    category: 'AI Creator',
    isAi: true,
    icon: UserCheck,
    inputLabel: 'Your Name, Niche & Services',
    placeholder: 'e.g., Digital creator sharing AI productivity tips, Hindi tech explainers & tutorials...',
    platforms: ['Creator Profile', 'Business Brand', 'News / Community Page'],
    tones: ['Clean & Professional', 'Minimalist', 'Bold & Direct'],
    description: 'Craft concise Instagram bios under 150 characters.',
  },
  {
    slug: 'content-idea-generator',
    name: 'Content Idea Generator',
    category: 'AI Strategy',
    isAi: true,
    icon: Lightbulb,
    inputLabel: 'Niche or Industry',
    placeholder: 'e.g., EdTech & government exam guidance for Tier-2 and Tier-3 students...',
    platforms: ['Reels, YouTube & Articles', 'Instagram Carousel', 'Newsletters'],
    tones: ['Educational', 'Trending', 'Problem-Solving'],
    description: 'Discover actionable video, carousel, and article content angles.',
  },
  {
    slug: 'text-summarizer',
    name: 'Text Summarizer',
    category: 'AI Editorial',
    isAi: true,
    icon: AlignLeft,
    inputLabel: 'Paste Article or Source Text',
    placeholder: 'Paste long report or notes here to summarize strictly from provided facts...',
    platforms: ['4-5 Concise Bullets', 'One Short Paragraph', 'Executive 3-Point Brief'],
    tones: ['Neutral'],
    description: 'Condense long reports into clear bullet takeaways using source facts only.',
  },
  {
    slug: 'grammar-checker',
    name: 'Grammar Checker',
    category: 'AI Editorial',
    isAi: true,
    icon: SpellCheck,
    inputLabel: 'Paste Text to Proofread',
    placeholder: 'Paste English text to fix grammar, spelling, and sentence clarity...',
    platforms: ['Standard English'],
    tones: ['Preserve Meaning'],
    description: 'Correct grammar, spelling, and punctuation without altering facts.',
  },
  {
    slug: 'word-counter',
    name: 'Word Counter',
    category: 'Instant Utility',
    isAi: false,
    icon: FileText,
    description: 'Count words, unique words, sentences, paragraphs, and reading time.',
  },
  {
    slug: 'character-counter',
    name: 'Character Counter',
    category: 'Instant Utility',
    isAi: false,
    icon: Type,
    description: 'Check character counts, bytes, and social/SEO platform limits live.',
  },
  {
    slug: 'ai-content-writer',
    name: 'AI Content Writing Assistant',
    category: 'AI Writing',
    isAi: true,
    icon: PenTool,
    inputLabel: 'Content Brief & Verified Key Points',
    placeholder: 'Enter verified points, target audience, and message you want drafted...',
    platforms: ['Article Draft', 'Promotional Email', 'LinkedIn Post', 'Press Note'],
    tones: ['Professional & Clear', 'Simple English', 'Persuasive'],
    description: 'Draft articles, posts, and notices grounded strictly in your brief.',
  },
  // Preserved media/document utilities
  {
    slug: 'image-resizer',
    name: 'Image Resizer',
    category: 'Document Utility',
    isAi: false,
    icon: ImageIcon,
    description: 'Resize photos & signatures to exact pixels and target KB size.',
  },
  {
    slug: 'pdf-generator',
    name: 'PDF Generator',
    category: 'Document Utility',
    isAi: false,
    icon: FilePlus2,
    description: 'Combine images or text into a clean multi-page PDF locally.',
  },
  {
    slug: 'pdf-resizer',
    name: 'PDF Resizer',
    category: 'Document Utility',
    isAi: false,
    icon: Minimize2,
    description: 'Compress scanned PDFs for government & portal uploads.',
  },
];

function GenericAiToolRunner({ toolMeta, aiStatus }) {
  const [input, setInput] = useState('');
  const [platform, setPlatform] = useState(toolMeta.platforms?.[0] || '');
  const [tone, setTone] = useState(toolMeta.tones?.[0] || '');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInput('');
    setOutput('');
    setError('');
    setPlatform(toolMeta.platforms?.[0] || '');
    setTone(toolMeta.tones?.[0] || '');
  }, [toolMeta.slug]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (input.trim().length < 3) {
      setError('Please enter at least 3 characters before clicking Generate.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await publicApi.post('/tools/ai-run', {
        tool: toolMeta.slug,
        input: input.trim(),
        options: { platform, tone, length: platform, format: platform, audience: platform },
      });
      setOutput(data.output);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to process request. Please check AI API configuration.'
      );
    } finally {
      setLoading(false);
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

  const Icon = toolMeta.icon;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Icon className="h-5 w-5 text-pulse-red" /> {toolMeta.name}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{toolMeta.description}</p>
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            aiStatus.configured
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          {aiStatus.configured ? `Live AI (${aiStatus.provider})` : 'AI API Key Required'}
        </span>
      </div>

      {!aiStatus.configured && (
        <div className="rounded-lg border border-amber-300/70 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Backend AI API Not Configured:</strong> Set <code>GEMINI_API_KEY</code> or{' '}
            <code>OPENAI_API_KEY</code> in <code>backend/.env</code> to enable live AI generation.
            ROZANA UPDATES never displays fake AI outputs.
          </div>
        </div>
      )}

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {toolMeta.platforms && toolMeta.platforms.length > 0 && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Target / Option
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                {toolMeta.platforms.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          )}

          {toolMeta.tones && toolMeta.tones.length > 0 && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Tone / Mode
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                {toolMeta.tones.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
            {toolMeta.inputLabel || 'Input Text'} *
          </label>
          <textarea
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={toolMeta.placeholder}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-sm focus:border-pulse-red focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-50 px-5 py-2.5 text-xs sm:text-sm font-bold text-white"
          >
            <Sparkles className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Processing...' : 'Generate'}
          </button>
          <button
            type="button"
            disabled={!output}
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold disabled:opacity-40"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => {
              setInput('');
              setError('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
          <button
            type="button"
            onClick={() => {
              setInput('');
              setOutput('');
              setError('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </form>

      {output && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
            Generated Output
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 dark:text-slate-100">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}

export default function ToolsPage() {
  const { toolSlug } = useParams();
  const [aiStatus, setAiStatus] = useState({ configured: false, provider: null });
  const [filterCat, setFilterCat] = useState('all');

  useEffect(() => {
    publicApi
      .get('/tools/ai-status')
      .then((res) => setAiStatus(res.data))
      .catch(() => {});
  }, []);

  const activeTool =
    ALL_TOOLS.find((t) => t.slug === toolSlug) || ALL_TOOLS[9]; // Default highlight Word Counter if none selected, or render selector + workspace

  const activeSlug = toolSlug && ALL_TOOLS.some((t) => t.slug === toolSlug) ? toolSlug : 'word-counter';
  const currentMeta = ALL_TOOLS.find((t) => t.slug === activeSlug) || activeTool;

  const categories = ['all', 'Instant Utility', 'Document Utility', 'AI & Prompting', 'AI Creator', 'AI Writing', 'AI Video', 'AI Strategy', 'AI Editorial'];
  const visibleTools =
    filterCat === 'all' ? ALL_TOOLS : ALL_TOOLS.filter((t) => t.category === filterCat);

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>{currentMeta.name} — Interactive Tools | ROZANA UPDATES</title>
        <meta
          name="description"
          content="Interactive digital and AI tools on ROZANA UPDATES: Word Counter, Character Counter, AI Prompt Generator, Captions, Hashtags, Scripts, Summarizer, Grammar Checker, Image Resizer, and PDF tools."
        />
      </Helmet>

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="border-b-2 border-slate-900 dark:border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-pulse-red">
              <Wrench className="h-3.5 w-3.5" /> ROZANA UPDATES Interactive Toolkit
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black text-slate-950 dark:text-white">
              Digital &amp; AI Productivity Tools
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              12 creator, editorial, and writing tools plus Image &amp; PDF utilities—open access
              with zero login required.
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              aiStatus.configured
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {aiStatus.configured ? `AI API Active (${aiStatus.provider})` : 'Instant Tools Ready • AI Key Optional'}
          </span>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                filterCat === cat
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-pulse-red'
              }`}
            >
              {cat === 'all' ? `All Tools (${ALL_TOOLS.length})` : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Tools Selector List */}
          <aside className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[680px] overflow-y-auto pr-1">
            {visibleTools.map((item) => {
              const Icon = item.icon;
              const isSelected = activeSlug === item.slug;
              return (
                <Link
                  key={item.slug}
                  to={`/tools/${item.slug}`}
                  className={`flex items-start gap-3 rounded-xl border p-3 transition-all ${
                    isSelected
                      ? 'border-pulse-red bg-pulse-red text-white shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-pulse-red'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                      isSelected ? 'text-white' : 'text-pulse-red'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold truncate">{item.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase flex-shrink-0 ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : item.isAi
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                        }`}
                      >
                        {item.isAi ? 'AI' : 'Instant'}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 line-clamp-1 ${
                        isSelected ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </aside>

          {/* Right Active Tool Workspace */}
          <section className="lg:col-span-8">
            {activeSlug === 'word-counter' && <WordCounterTool />}
            {activeSlug === 'character-counter' && <CharacterCounterTool />}
            {activeSlug === 'ai-prompt-generator' && (
              <AiPromptTool aiConfigured={aiStatus.configured} />
            )}
            {activeSlug === 'image-resizer' && <ImageResizerTool />}
            {activeSlug === 'pdf-generator' && <PdfGeneratorTool />}
            {activeSlug === 'pdf-resizer' && <PdfResizerTool />}
            {currentMeta.isAi && activeSlug !== 'ai-prompt-generator' && (
              <GenericAiToolRunner toolMeta={currentMeta} aiStatus={aiStatus} />
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
