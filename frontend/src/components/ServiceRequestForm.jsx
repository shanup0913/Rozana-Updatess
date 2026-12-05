import { useEffect, useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { publicApi } from '../services/api';

export default function ServiceRequestForm({
  services = [],
  defaultServiceSlug = 'graphic-design',
  defaultSubService = '',
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceSlug, setServiceSlug] = useState(defaultServiceSlug);
  const [subService, setSubService] = useState(defaultSubService);
  const [timeline, setTimeline] = useState('Standard (3-5 days)');
  const [projectDetails, setProjectDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  useEffect(() => {
    if (defaultServiceSlug) setServiceSlug(defaultServiceSlug);
  }, [defaultServiceSlug]);

  useEffect(() => {
    if (defaultSubService) setSubService(defaultSubService);
  }, [defaultSubService]);

  const activeService = services.find((s) => s.slug === serviceSlug);
  const offerings = activeService?.offerings || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'idle', message: '' });

    if (projectDetails.trim().length < 10) {
      setStatus({
        type: 'error',
        message: 'Please provide at least 10 characters describing your requirement.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await publicApi.post('/services/requests', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceSlug,
        subService: subService.trim(),
        timeline,
        projectDetails: projectDetails.trim(),
      });
      setStatus({ type: 'success', message: data.message });
      setName('');
      setEmail('');
      setPhone('');
      setProjectDetails('');
      setSubService('');
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Could not submit service request. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="request-service-form"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-6 sm:p-8"
    >
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-widest text-pulse-red">
          Direct Inquiry
        </span>
        <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
          Request a Creative or AI Service
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Submit your requirements below. Requests are stored directly in our editorial &amp; creative
          admin desk for prompt follow-up.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Phone / WhatsApp (Optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Service Category *
          </label>
          <select
            value={serviceSlug}
            onChange={(e) => {
              setServiceSlug(e.target.value);
              setSubService('');
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
          >
            {services.map((svc) => (
              <option key={svc.slug} value={svc.slug}>
                {svc.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Specific Service Focus
          </label>
          <select
            value={subService}
            onChange={(e) => setSubService(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
          >
            <option value="">General / Multiple Items</option>
            {offerings.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Preferred Timeline
          </label>
          <select
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
          >
            <option value="Urgent (24-48 hours)">Urgent (24–48 hours)</option>
            <option value="Standard (3-5 days)">Standard (3–5 days)</option>
            <option value="Monthly Retainer">Ongoing / Monthly Retainer</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Project Brief / Requirements *
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={projectDetails}
            onChange={(e) => setProjectDetails(e.target.value)}
            placeholder="Describe your brand, target platform, dimensions/script topic, or training goals..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3.5 text-sm focus:border-pulse-red focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-60 px-6 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting Request...' : 'Submit Service Request'}
          </button>

          {status.type === 'success' && (
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> {status.message}
            </p>
          )}
          {status.type === 'error' && (
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-red-600 dark:text-red-400">
              <AlertCircle className="h-4 w-4" /> {status.message}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
