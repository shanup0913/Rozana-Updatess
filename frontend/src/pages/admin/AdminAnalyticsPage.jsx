import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  FileCheck2,
  FileEdit,
  Clock,
  Eye,
  Users,
  Mail,
  MessageSquareWarning,
  RefreshCw,
} from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatNumberCompact, formatIndianDate } from '../../utils/formatters';

function StatCard({ label, value, icon: Icon, accent = 'text-pulse-red', sub }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <Icon className={`h-5 w-5 ${accent}`} />
      </div>
      <div className="mt-2 font-serif text-3xl font-black text-slate-950 dark:text-white">
        {formatNumberCompact(value)}
      </div>
      {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncMessage, setSyncMessage] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.get('/admin/analytics');
      setAnalytics(data.analytics);
    } catch (err) {
      console.error('Analytics load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleRunSchedulerNow = async () => {
    try {
      const { data } = await adminApi.post('/admin/scheduler/run');
      setSyncMessage(`Scheduler checked: ${data.publishedCount} scheduled article(s) published.`);
      loadAnalytics();
    } catch {
      setSyncMessage('Scheduler check failed.');
    }
  };

  if (loading || !analytics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const { summary, mostPopularArticles, categoryStats, dailyStats, monthlyStats } = analytics;

  return (
    <div className="space-y-8">
      <Helmet>
        <title>Analytics Dashboard | ROZANA UPDATES Admin</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
            Newsroom Analytics & Operations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time publishing metrics, reader engagement, and category performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRunSchedulerNow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold hover:border-pulse-red"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Run Scheduler Sweep
          </button>
          <Link
            to="/admin/articles/new"
            className="rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2 text-xs font-bold text-white"
          >
            + Write Story
          </Link>
        </div>
      </div>

      {syncMessage && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {syncMessage}
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Published Articles"
          value={summary.totalPublished}
          icon={FileCheck2}
          accent="text-emerald-600"
          sub={`${summary.totalArchived} archived • ${summary.totalUnpublished} unpublished`}
        />
        <StatCard
          label="Drafts in Progress"
          value={summary.totalDrafts}
          icon={FileEdit}
          accent="text-amber-600"
          sub="Saved editorial drafts"
        />
        <StatCard
          label="Scheduled Queue"
          value={summary.totalScheduled}
          icon={Clock}
          accent="text-blue-600"
          sub="Auto-publishes via backend cron"
        />
        <StatCard
          label="Total Article Views"
          value={summary.totalViews}
          icon={Eye}
          accent="text-pulse-red"
          sub="Across all published stories"
        />
      </div>

      {/* Community KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Registered Readers" value={summary.totalUsers} icon={Users} accent="text-indigo-600" />
        <StatCard
          label="Newsletter Subscribers"
          value={summary.totalSubscribers}
          icon={Mail}
          accent="text-teal-600"
        />
        <StatCard
          label="Pending Comments"
          value={summary.pendingComments}
          icon={MessageSquareWarning}
          accent="text-orange-600"
          sub={`${summary.totalComments} total reader comments`}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Views Trend */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="font-serif text-lg font-bold mb-1">Daily Reader Views (Last 14 Days)</h2>
          <p className="text-xs text-slate-500 mb-4">IST daily aggregated views across all stories</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyStats}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="#C8102E"
                  fill="#C8102E"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category-wise Views & Articles */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="font-serif text-lg font-bold mb-1">Category-Wise Performance</h2>
          <p className="text-xs text-slate-500 mb-4">Total views by news desk category</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="totalViews" name="Views" fill="#1E293B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Publishing + Most Popular Articles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="font-serif text-lg font-bold mb-1">Monthly Publishing Output</h2>
          <p className="text-xs text-slate-500 mb-4">Articles published per month</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="articlesPublished" name="Published" fill="#C8102E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
          <h2 className="font-serif text-lg font-bold mb-4">Most Popular Articles</h2>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="pb-2 font-semibold">Headline</th>
                <th className="pb-2 font-semibold">Category</th>
                <th className="pb-2 font-semibold text-right">Views</th>
                <th className="pb-2 font-semibold text-right">Published</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {mostPopularArticles.map((art) => (
                <tr key={art._id}>
                  <td className="py-2.5 pr-4 font-medium">
                    <Link
                      to={`/admin/articles/${art._id}/edit`}
                      className="hover:text-pulse-red line-clamp-1"
                    >
                      {art.title}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-slate-500">
                    {art.category?.name || '-'}
                  </td>
                  <td className="py-2.5 text-right font-mono font-bold">
                    {formatNumberCompact(art.views)}
                  </td>
                  <td className="py-2.5 pl-4 text-right text-xs text-slate-500 whitespace-nowrap">
                    {formatIndianDate(art.publishedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
