import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Palette,
  FileText,
  Sparkles,
  Video,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Wrench,
  BookOpen,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ServiceRequestForm from '../../components/ServiceRequestForm';
import ImageResizerTool from './ImageResizerTool';
import PdfGeneratorTool from './PdfGeneratorTool';
import PdfResizerTool from './PdfResizerTool';
import { publicApi } from '../../services/api';

const ICON_MAP = {
  Palette,
  FileText,
  Sparkles,
  Video,
};

const UTILITY_TOOLS = ['image-resizer', 'pdf-generator', 'pdf-resizer'];

export default function ServicesPage() {
  const { tool } = useParams();
  const [services, setServices] = useState([]);
  const [selectedServiceSlug, setSelectedServiceSlug] = useState('graphic-design');
  const [copiedPromptIdx, setCopiedPromptIdx] = useState(null);
  const [loading, setLoading] = useState(true);

  const isUtilitySlug = UTILITY_TOOLS.includes(tool);
  const detailSlug = !isUtilitySlug && tool ? tool : null;

  useEffect(() => {
    let active = true;
    setLoading(true);
    publicApi
      .get('/services')
      .then((res) => {
        if (!active) return;
        const list = res.data.services || [];
        setServices(list);
        if (detailSlug) {
          setSelectedServiceSlug(detailSlug);
        } else if (list.length > 0) {
          setSelectedServiceSlug(list[0].slug);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [detailSlug]);

  const handleRequestScroll = (slug) => {
    setSelectedServiceSlug(slug);
    const el = document.getElementById('request-service-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCopyPrompt = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPromptIdx(idx);
      setTimeout(() => setCopiedPromptIdx(null), 1800);
    } catch {
      // ignore
    }
  };

  const activeDetail = detailSlug
    ? services.find((s) => s.slug === detailSlug)
    : null;

  // Preserve direct /services/image-resizer, /services/pdf-generator, /services/pdf-resizer routes
  if (isUtilitySlug) {
    return (
      <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
        <Helmet>
          <title>Document &amp; Media Utilities | ROZANA UPDATES</title>
        </Helmet>
        <Navbar />
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 dark:border-slate-100 pb-4">
            <div>
              <Link
                to="/tools"
                className="inline-flex items-center gap-1 text-xs font-bold text-pulse-red hover:underline mb-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Explore All Digital &amp; AI Tools
              </Link>
              <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
                {tool === 'image-resizer'
                  ? 'Image Resizer & KB Compressor'
                  : tool === 'pdf-generator'
                  ? 'PDF Generator'
                  : 'PDF Resizer & Compressor'}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {UTILITY_TOOLS.map((u) => (
                <Link
                  key={u}
                  to={`/services/${u}`}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    u === tool
                      ? 'bg-pulse-red text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {u.replace('-', ' ').toUpperCase()}
                </Link>
              ))}
            </div>
          </div>

          {tool === 'image-resizer' && <ImageResizerTool />}
          {tool === 'pdf-generator' && <PdfGeneratorTool />}
          {tool === 'pdf-resizer' && <PdfResizerTool />}
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>
          {activeDetail ? `${activeDetail.title} — Services` : 'Creative & Digital Services'} | ROZANA UPDATES
        </title>
        <meta
          name="description"
          content={
            activeDetail
              ? activeDetail.shortDescription
              : 'ROZANA UPDATES Creative & Digital Services: Graphic Design, Script Writing, Proper Use of AI Tools, and Video Editing.'
          }
        />
      </Helmet>

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {detailSlug ? (
          loading ? (
            <div className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
          ) : !activeDetail ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
              <h1 className="font-serif text-2xl font-bold">Service Not Found</h1>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-red px-4 py-2 text-xs font-bold text-white"
              >
                <ArrowLeft className="h-4 w-4" /> Back to All Services
              </Link>
            </div>
          ) : (
            /* DEDICATED SERVICE DETAIL PAGE */
            <div className="space-y-10">
              <div>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1 text-xs font-bold text-pulse-red hover:underline mb-3"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> All Creative &amp; Digital Services
                </Link>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-950 to-slate-900 text-white p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-3 max-w-3xl">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-pulse-red/20 border border-red-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-300">
                      ROZANA UPDATES Service
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl font-black">
                      {activeDetail.title}
                    </h1>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                      {activeDetail.fullOverview || activeDetail.shortDescription}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Clock className="h-4 w-4 text-pulse-red" /> Turnaround:{' '}
                        {activeDetail.turnaround}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRequestScroll(activeDetail.slug)}
                    className="rounded-xl bg-pulse-red hover:bg-pulse-darkRed px-6 py-3 text-sm font-bold text-white whitespace-nowrap flex-shrink-0"
                  >
                    Request {activeDetail.title}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                  <h2 className="font-serif text-xl font-bold border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
                    What We Cover
                  </h2>
                  <ul className="space-y-2.5">
                    {(activeDetail.offerings || []).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-pulse-red flex-shrink-0 mt-0.5" />
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                  <h2 className="font-serif text-xl font-bold border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
                    Standard Deliverables
                  </h2>
                  <ul className="space-y-2.5">
                    {(activeDetail.deliverables || []).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700 dark:text-slate-300">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Educational Step-by-Step Guides (for Proper Use of AI Tools) */}
              {activeDetail.guides && activeDetail.guides.length > 0 && (
                <section className="space-y-5">
                  <div className="border-t-2 border-slate-900 dark:border-slate-100 pt-4">
                    <h2 className="font-serif text-2xl font-black flex items-center gap-2 text-slate-950 dark:text-white">
                      <BookOpen className="h-5 w-5 text-pulse-red" /> Practical Step-by-Step AI
                      Guides
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Actionable tutorials covering prompt engineering, student study workflows,
                      business productivity, creator pipelines, and ethical AI verification.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activeDetail.guides.map((g, idx) => (
                      <div
                        key={g.title}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                      >
                        <h3 className="font-serif text-lg font-bold text-slate-950 dark:text-white">
                          {g.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{g.summary}</p>
                        <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          {(g.steps || []).map((st) => (
                            <li key={st}>{st}</li>
                          ))}
                        </ol>
                        {g.examplePrompt && (
                          <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700">
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-pulse-red mb-1">
                              <span>Example Prompt</span>
                              <button
                                type="button"
                                onClick={() => handleCopyPrompt(g.examplePrompt, idx)}
                                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-pulse-red"
                              >
                                {copiedPromptIdx === idx ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-500" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" /> Copy
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="text-xs font-mono text-slate-700 dark:text-slate-200">
                              {g.examplePrompt}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <ServiceRequestForm
                services={services}
                defaultServiceSlug={activeDetail.slug}
              />
            </div>
          )
        ) : (
          /* SERVICES OVERVIEW HUB */
          <>
            <div className="border-b-2 border-slate-900 dark:border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-pulse-red">
                  ROZANA UPDATES Studio &amp; Training
                </span>
                <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black text-slate-950 dark:text-white">
                  Creative &amp; Digital Services
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
                  Professional Graphic Design, Script Writing, Practical AI Tools Training, and Video
                  Editing tailored for creators, news desks, students, and businesses.
                </p>
              </div>
              <Link
                to="/tools"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold hover:border-pulse-red"
              >
                <Wrench className="h-4 w-4 text-pulse-red" /> Open Free Self-Service Tools
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {services.map((svc) => {
                  const Icon = ICON_MAP[svc.iconName] || Sparkles;
                  return (
                    <article
                      key={svc._id || svc.slug}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="h-12 w-12 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0"
                              style={{ backgroundColor: svc.accentColor || '#C8102E' }}
                            >
                              <Icon className="h-6 w-6" />
                            </div>
                            <div>
                              <h2 className="font-serif text-2xl font-extrabold text-slate-950 dark:text-white">
                                {svc.title}
                              </h2>
                              <span className="text-xs font-mono text-slate-500">
                                Turnaround: {svc.turnaround}
                              </span>
                            </div>
                          </div>
                        </div>

                        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {svc.shortDescription}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(svc.offerings || []).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
                        <Link
                          to={`/services/${svc.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-pulse-red px-4 py-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-white transition-colors"
                        >
                          View Details <ArrowRight className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRequestScroll(svc.slug)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors"
                        >
                          Request Service
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <ServiceRequestForm
              services={services}
              defaultServiceSlug={selectedServiceSlug}
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
