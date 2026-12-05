import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FolderPlus, Trash2, Mail, Users } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatIndianDate } from '../../utils/formatters';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [activeSubsCount, setActiveSubsCount] = useState(0);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#C8102E');
  const [order, setOrder] = useState(15);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    try {
      const [catRes, subRes] = await Promise.all([
        adminApi.get('/admin/categories'),
        adminApi.get('/admin/newsletter'),
      ]);
      setCategories(catRes.data.categories || []);
      setSubscribers(subRes.data.subscribers || []);
      setActiveSubsCount(subRes.data.activeCount || 0);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setFeedback('');
    try {
      const { data } = await adminApi.post('/admin/categories', {
        name,
        description,
        color,
        order,
      });
      setFeedback(data.message);
      setName('');
      setDescription('');
      loadData();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Unable to create category');
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setFeedback('');
    try {
      await adminApi.delete(`/admin/categories/${cat._id}`);
      loadData();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Cannot delete category');
    }
  };

  return (
    <div className="space-y-8">
      <Helmet>
        <title>Categories &amp; Subscribers | ROZANA UPDATES Admin</title>
      </Helmet>

      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
          Categories & Newsletter Audience
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Organize navigation desks and review active newsletter subscribers.
        </p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-xs font-semibold">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Categories Manager */}
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={handleCreateCategory}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <FolderPlus className="h-4 w-4 text-pulse-red" /> Add New Category
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Category name"
                className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                placeholder="Nav Order"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-3">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short desk description..."
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label="Category accent color"
                className="h-9 w-12 rounded border border-slate-300 dark:border-slate-700"
              />
              <button
                type="submit"
                className="rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2 text-xs font-bold text-white"
              >
                Add
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500">
                  <th className="py-2.5 px-4 font-bold">Order</th>
                  <th className="py-2.5 px-4 font-bold">Category</th>
                  <th className="py-2.5 px-4 font-bold text-right">Articles</th>
                  <th className="py-2.5 px-4 font-bold text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categories.map((cat) => (
                  <tr key={cat._id}>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-500">{cat.order}</td>
                    <td className="py-2.5 px-4 font-semibold">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full mr-2"
                        style={{ backgroundColor: cat.color || '#C8102E' }}
                      />
                      {cat.name}
                      <span className="ml-2 text-[11px] font-mono text-slate-400">
                        /{cat.slug}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono">{cat.articleCount || 0}</td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        disabled={(cat.articleCount || 0) > 0}
                        title={
                          cat.articleCount > 0
                            ? 'Cannot delete category with existing articles'
                            : 'Delete category'
                        }
                        className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Newsletter Subscribers */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 h-fit">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Mail className="h-4 w-4 text-pulse-red" /> Newsletter Subscribers
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-bold">
              <Users className="h-3.5 w-3.5" /> {activeSubsCount} Active
            </span>
          </div>

          {subscribers.length === 0 ? (
            <p className="text-sm text-slate-500">No newsletter subscribers yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[460px] overflow-y-auto">
              {subscribers.map((sub) => (
                <div key={sub._id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{sub.email}</p>
                    {sub.name && <p className="text-slate-500">{sub.name}</p>}
                  </div>
                  <span className="font-mono text-slate-400">
                    {formatIndianDate(sub.subscribedAt || sub.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
