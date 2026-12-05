import { useEffect, useState } from 'react';
import { ExternalLink, Radio, RefreshCw, AlertTriangle, Info } from 'lucide-react';
import { publicApi } from '../services/api';
import { formatRelativeTime } from '../utils/formatters';

const WIRE_FILTERS = [
  { label: 'India Headlines', scope: 'india', category: 'india' },
  { label: 'World News', scope: 'world', category: 'world' },
  { label: 'Business', scope: 'india', category: 'business' },
  { label: 'Tech & AI', scope: 'india', category: 'technology-ai' },
  { label: 'Sports', scope: 'india', category: 'sports' },
];

export default function LiveNewsWire({ limit = 6, compact = false }) {
  const [selectedFilter, setSelectedFilter] = useState(WIRE_FILTERS[0]);
  const [state, setState] = useState({
    loading: true,
    configured: true,
    articles: [],
    providers: [],
    message: '',
    error: '',
    fetchedAt: null,
  });

  const loadWire = async (filter = selectedFilter) => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const { data } = await publicApi.get('/live-news', {
        params: {
          scope: filter.scope,
          category: filter.category,
          limit,
        },
      });
      setState({
        loading: false,
        configured: data.configured,
        articles: data.articles || [],
        providers: data.providers || [],
        message: data.message || '',
        error: data.warnings?.join('; ') || '',
        fetchedAt: data.fetchedAt,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err.response?.data?.message || 'Could not reach live news service.',
      }));
    }
  };

  useEffect(() => {
    loadWire(selectedFilter);
  }, [selectedFilter]);

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
              <Radio className="h-3 w-3" /> External Live News Wire
            </span>
            {state.providers.length > 0 && (
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                via {state.providers.join(' & ')}
              </span>
            )}
          </div>
          <h3 className="mt-1 font-serif text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Third-Party Syndicated Headlines
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Separate from ROZANA UPDATES original reporting. Headlines link directly to their original publishers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {WIRE_FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setSelectedFilter(f)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                selectedFilter.label === f.label
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-pulse-red'
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => loadWire(selectedFilter)}
            title="Refresh live wire"
            className="rounded-full p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-pulse-red"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${state.loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {state.loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-5">
          {Array.from({ length: Math.min(limit, 3) }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-lg bg-slate-200/70 dark:bg-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : !state.configured ? (
        <div className="mt-5 rounded-lg border border-amber-300/60 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              Live External News API Key Not Configured
            </p>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
              {state.message} ROZANA UPDATES never fabricates or disguises sample data as live third-party news.
            </p>
          </div>
        </div>
      ) : state.error && state.articles.length === 0 ? (
        <div className="mt-5 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-4 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : state.articles.length === 0 ? (
        <p className="pt-5 text-sm text-slate-500">No external wire headlines returned for this filter.</p>
      ) : (
        <div
          className={`grid gap-4 pt-5 ${
            compact ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {state.articles.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-pulse-red transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-2">
                  <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-slate-700 dark:text-slate-200 truncate">
                    {item.sourceName}
                  </span>
                  <span className="font-mono text-slate-400 flex-shrink-0">
                    {formatRelativeTime(item.publishedAt)}
                  </span>
                </div>
                {item.imageUrl && !compact && (
                  <div className="aspect-[16/9] mb-3 overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <h4 className="font-serif text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-pulse-red line-clamp-2">
                  {item.title}
                </h4>
                {item.description && (
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-pulse-red font-semibold">
                <span>Read on {item.sourceName}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
