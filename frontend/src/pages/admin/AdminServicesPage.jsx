import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Inbox, Briefcase, Trash2, CheckCircle2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatIndianDateTime } from '../../utils/formatters';

const REQUEST_STATUS_BADGE = {
  new: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300',
  in_review: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  contacted: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
};

export default function AdminServicesPage() {
  const [tab, setTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [services, setServices] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingService, setEditingService] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [reqRes, svcRes] = await Promise.all([
        adminApi.get('/admin/service-requests', { params: { status: statusFilter } }),
        adminApi.get('/admin/services'),
      ]);
      setRequests(reqRes.data.requests || []);
      setServices(svcRes.data.services || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  const handleRequestStatus = async (id, nextStatus) => {
    try {
      await adminApi.patch(`/admin/service-requests/${id}`, { status: nextStatus });
      setFeedback(`Request updated to ${nextStatus}`);
      loadAll();
    } catch {
      setFeedback('Failed to update request');
    }
  };

  const handleDeleteRequest = async (id) => {
    if (!window.confirm('Delete this service request?')) return;
    try {
      await adminApi.delete(`/admin/service-requests/${id}`);
      loadAll();
    } catch {
      setFeedback('Delete failed');
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!editingService) return;
    try {
      const offeringsArr = String(editingService.offeringsText || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const { data } = await adminApi.put(`/admin/services/${editingService._id}`, {
        title: editingService.title,
        shortDescription: editingService.shortDescription,
        fullOverview: editingService.fullOverview,
        turnaround: editingService.turnaround,
        offerings: offeringsArr,
        isActive: editingService.isActive,
      });
      setFeedback(data.message);
      setEditingService(null);
      loadAll();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Unable to update service');
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Services &amp; Requests | ROZANA UPDATES Admin</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
            Creative Services &amp; Client Requests
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage incoming service inquiries and edit service catalog descriptions without code.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('requests')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
              tab === 'requests'
                ? 'bg-pulse-red text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Inbox className="h-4 w-4" /> Requests ({requests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
              tab === 'catalog'
                ? 'bg-pulse-red text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Briefcase className="h-4 w-4" /> Services Catalog ({services.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {feedback}
        </div>
      )}

      {tab === 'requests' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['all', 'new', 'in_review', 'contacted', 'completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                  statusFilter === st
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
              No service requests found.
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          REQUEST_STATUS_BADGE[req.status] || ''
                        }`}
                      >
                        {req.status.replace('_', ' ')}
                      </span>
                      <span className="font-bold text-pulse-red">{req.serviceTitle}</span>
                      {req.subService && (
                        <span className="text-slate-500">• {req.subService}</span>
                      )}
                      <span className="font-mono text-slate-400">
                        • {formatIndianDateTime(req.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                      {req.name} ({req.email}
                      {req.phone ? ` • ${req.phone}` : ''})
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {req.projectDetails}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500">
                      Timeline: {req.timeline}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      value={req.status}
                      onChange={(e) => handleRequestStatus(req._id, e.target.value)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold"
                    >
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="contacted">Contacted</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteRequest(req._id)}
                      className="rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-red-600 hover:bg-red-50"
                      title="Delete request"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((svc) => (
              <div
                key={svc._id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold">{svc.title}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      svc.isActive
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {svc.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{svc.shortDescription}</p>
                <button
                  type="button"
                  onClick={() =>
                    setEditingService({
                      ...svc,
                      offeringsText: (svc.offerings || []).join('\n'),
                    })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 hover:border-pulse-red px-3.5 py-1.5 text-xs font-bold"
                >
                  Edit Service Details
                </button>
              </div>
            ))}
          </div>

          {editingService && (
            <form
              onSubmit={handleSaveService}
              className="rounded-xl border border-pulse-red bg-white dark:bg-slate-900 p-6 space-y-4"
            >
              <h3 className="font-serif text-xl font-bold">
                Editing: {editingService.title}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editingService.title}
                    onChange={(e) =>
                      setEditingService({ ...editingService, title: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Turnaround
                  </label>
                  <input
                    type="text"
                    value={editingService.turnaround}
                    onChange={(e) =>
                      setEditingService({ ...editingService, turnaround: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={editingService.shortDescription}
                  onChange={(e) =>
                    setEditingService({ ...editingService, shortDescription: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Offerings (one per line)
                </label>
                <textarea
                  rows={4}
                  value={editingService.offeringsText}
                  onChange={(e) =>
                    setEditingService({ ...editingService, offeringsText: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-xs font-mono"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={editingService.isActive}
                  onChange={(e) =>
                    setEditingService({ ...editingService, isActive: e.target.checked })
                  }
                />
                Visible on Public Services Page
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-pulse-red px-4 py-2 text-xs font-bold text-white"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
