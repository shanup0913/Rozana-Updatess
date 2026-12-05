import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Check, X, Trash2, MessageSquare } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatIndianDateTime } from '../../utils/formatters';

export default function AdminCommentsPage() {
  const [comments, setComments] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  const loadComments = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.get('/admin/comments', {
        params: { status: filter },
      });
      setComments(data.comments || []);
      setSummary(data.statusSummary || { pending: 0, approved: 0, rejected: 0 });
    } catch (err) {
      console.error('Comments fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [filter]);

  const handleModerate = async (id, status) => {
    try {
      await adminApi.patch(`/admin/comments/${id}`, { status });
      loadComments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment permanently?')) return;
    try {
      await adminApi.delete(`/admin/comments/${id}`);
      loadComments();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Comment Moderation | ROZANA UPDATES Admin</title>
      </Helmet>

      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-pulse-red" /> Reader Comment Moderation
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Review, approve, or reject reader comments before they appear publicly on articles.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'pending', label: `Pending (${summary.pending || 0})` },
          { key: 'approved', label: `Approved (${summary.approved || 0})` },
          { key: 'rejected', label: `Rejected (${summary.rejected || 0})` },
          { key: 'all', label: 'All Comments' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold ${
              filter === tab.key
                ? 'bg-pulse-red text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading comments...</div>
        ) : comments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
            No {filter === 'all' ? '' : filter} comments found.
          </div>
        ) : (
          comments.map((c) => (
            <div
              key={c._id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">{c.authorName}</span>
                  <span className="text-slate-400">•</span>
                  <span className="font-mono text-slate-500">{formatIndianDateTime(c.createdAt)}</span>
                  <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase">
                    {c.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200">{c.content}</p>
                {c.article && (
                  <Link
                    to={`/article/${c.article.slug}`}
                    target="_blank"
                    className="inline-block text-xs font-semibold text-pulse-red hover:underline"
                  >
                    On: {c.article.title}
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {c.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(c._id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {c.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(c._id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 px-3 py-1.5 text-xs font-bold"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(c._id)}
                  className="rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-red-600 hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
