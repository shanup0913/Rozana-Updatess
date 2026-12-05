import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  PenSquare,
  Trash2,
  Eye,
  Archive,
  Globe,
  EyeOff,
  Clock,
  Search,
  Zap,
  Star,
} from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatIndianDateTime, formatNumberCompact } from '../../utils/formatters';
import { SUPPORTED_LANGUAGES } from '../../i18n/languages';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'published', label: 'Published' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'draft', label: 'Drafts' },
  { key: 'unpublished', label: 'Unpublished' },
  { key: 'archived', label: 'Archived' },
];

const STATUS_BADGE = {
  published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  draft: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  unpublished: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
  archived: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
};

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    adminApi
      .get('/admin/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.get('/admin/articles', {
        params: {
          status,
          category,
          search: search.trim() || undefined,
          page,
          limit: 15,
        },
      });
      setArticles(data.articles || []);
      setPagination(data.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      console.error('Load admin articles error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [status, category, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchArticles();
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const { data } = await adminApi.patch(`/admin/articles/${id}/status`, {
        status: nextStatus,
      });
      setFeedback(data.message);
      fetchArticles();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
    try {
      await adminApi.delete(`/admin/articles/${id}`);
      setFeedback('Article deleted permanently.');
      fetchArticles();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Delete failed');
    }
  };

  const toggleFlag = async (article, field) => {
    try {
      await adminApi.put(`/admin/articles/${article._id}`, {
        [field]: !article[field],
      });
      fetchArticles();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Flag update failed');
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Manage News &amp; Languages | ROZANA UPDATES Admin</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
            News Management & Translations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Publish, schedule, manage 7-language editions, or archive stories across Rozana Update.
          </p>
        </div>
        <Link
          to="/admin/articles/new"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2.5 text-sm font-bold text-white"
        >
          <PenSquare className="h-4 w-4" /> Publish New Article
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {STATUS_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setStatus(t.key);
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              status === t.key
                ? 'bg-pulse-red text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-pulse-red'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by headline, author, or tag..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3.5 py-2 text-sm focus:border-pulse-red focus:outline-none"
          />
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="sm:col-span-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="sm:col-span-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-sm font-bold"
        >
          Filter
        </button>
      </form>

      {feedback && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Articles Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading articles...</div>
        ) : articles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No articles match the current filters.
          </div>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500">
                <th className="py-3 px-4 font-bold">Headline & Languages</th>
                <th className="py-3 px-3 font-bold">Category</th>
                <th className="py-3 px-3 font-bold">Status & Date</th>
                <th className="py-3 px-3 font-bold">Placement</th>
                <th className="py-3 px-3 font-bold text-right">Views</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {articles.map((art) => {
                const avail = new Set(art.availableLanguages || [art.originalLanguage || 'en']);
                return (
                  <tr key={art._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3.5 px-4 max-w-md">
                      <Link
                        to={`/admin/articles/${art._id}/edit`}
                        className="font-serif font-bold text-slate-900 dark:text-white hover:text-pulse-red line-clamp-2"
                      >
                        {art.title}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        By {art.authorName} • {art.originalSource}
                      </p>
                      {/* 7-Language Coverage Pills */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        {SUPPORTED_LANGUAGES.map((l) => {
                          const has = avail.has(l.code);
                          const isOrig = (art.originalLanguage || 'en') === l.code;
                          return (
                            <Link
                              key={l.code}
                              to={`/admin/articles/${art._id}/edit?lang=${l.code}`}
                              title={
                                isOrig
                                  ? `${l.name} (Original)`
                                  : has
                                  ? `${l.name} translated`
                                  : `Missing ${l.name} translation — click to add`
                              }
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                isOrig
                                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                  : has
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                  : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                              }`}
                            >
                              {l.code}
                            </Link>
                          );
                        })}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold">
                        {art.category?.name || 'Uncategorized'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          STATUS_BADGE[art.status] || ''
                        }`}
                      >
                        {art.status}
                      </span>
                      <div className="mt-1 text-[11px] font-mono text-slate-500">
                        {art.status === 'scheduled' && art.scheduledFor ? (
                          <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                            <Clock className="h-3 w-3" /> {formatIndianDateTime(art.scheduledFor)}
                          </span>
                        ) : art.publishedAt ? (
                          formatIndianDateTime(art.publishedAt)
                        ) : (
                          'Not published'
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleFlag(art, 'isBreaking')}
                          title="Toggle Breaking News ticker"
                          className={`rounded p-1 border ${
                            art.isBreaking
                              ? 'border-pulse-red bg-pulse-red text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-400'
                          }`}
                        >
                          <Zap className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFlag(art, 'isFeatured')}
                          title="Toggle Featured Hero"
                          className={`rounded p-1 border ${
                            art.isFeatured
                              ? 'border-amber-500 bg-amber-500 text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-400'
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono font-semibold">
                      {formatNumberCompact(art.views)}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {art.status === 'published' && (
                          <Link
                            to={`/article/${art.slug}`}
                            target="_blank"
                            title="View live article"
                            className="rounded p-1.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-pulse-red"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <Link
                          to={`/admin/articles/${art._id}/edit`}
                          title="Edit article & translations"
                          className="rounded p-1.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-pulse-red"
                        >
                          <PenSquare className="h-3.5 w-3.5" />
                        </Link>
                        {art.status !== 'published' && art.status !== 'scheduled' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(art._id, 'published')}
                            title="Publish now"
                            className="rounded p-1.5 border border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                          >
                            <Globe className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {art.status === 'published' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(art._id, 'unpublished')}
                            title="Unpublish article"
                            className="rounded p-1.5 border border-slate-200 dark:border-slate-700 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                          >
                            <EyeOff className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {art.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(art._id, 'archived')}
                            title="Archive article"
                            className="rounded p-1.5 border border-slate-200 dark:border-slate-700 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(art._id, art.title)}
                          title="Delete permanently"
                          className="rounded p-1.5 border border-red-200 dark:border-red-900 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Total: {pagination.total} article(s)</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              Prev
            </button>
            <span className="font-mono">
              {page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
