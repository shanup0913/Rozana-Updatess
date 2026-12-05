import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Sparkles,
  Upload,
  Globe,
  Save,
  Clock,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Bold,
  Italic,
  Heading2,
  List,
  Quote,
  Languages,
} from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../../i18n/languages';

const AI_TASKS = [
  { key: 'headlines', label: 'Generate Headlines', applyField: 'title' },
  { key: 'simplify', label: 'Rewrite Simple English', applyField: 'content' },
  { key: 'short_description', label: 'Short Description', applyField: 'shortDescription' },
  { key: 'summary', label: 'Key Takeaways Summary', applyField: 'prependSummary' },
  { key: 'seo_title', label: 'Generate SEO Title', applyField: 'seoTitle' },
  { key: 'keywords', label: 'Suggest Keywords', applyField: 'tags' },
  { key: 'grammar', label: 'Correct Grammar', applyField: 'content' },
  { key: 'translate_hi', label: 'Translate EN → Hindi', applyField: 'content' },
  { key: 'translate_en', label: 'Translate HI → English', applyField: 'content' },
];

function toDatetimeLocalValue(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AdminArticleEditorPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { admin } = useAuth();
  const contentRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [activeLangTab, setActiveLangTab] = useState(
    () => searchParams.get('lang') || 'en'
  );

  const [form, setForm] = useState({
    title: '',
    shortDescription: '',
    content: '',
    originalLanguage: 'en',
    translations: {},
    category: '',
    authorName: admin?.name || 'Rozana Update Bureau',
    originalSource: 'Rozana Update Bureau',
    sourceUrl: '',
    tags: '',
    seoTitle: '',
    seoDescription: '',
    featuredImage: { url: '', publicId: '', caption: '', alt: '' },
    isBreaking: false,
    isFeatured: false,
    isEditorsPick: false,
    scheduledFor: '',
  });

  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(isEditing);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // AI Writing & Translation state
  const [aiStatus, setAiStatus] = useState({ configured: false, provider: null });
  const [aiLoadingTask, setAiLoadingTask] = useState('');
  const [translatingLang, setTranslatingLang] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    adminApi
      .get('/admin/categories')
      .then((res) => {
        const cats = res.data.categories || [];
        setCategories(cats);
        if (!isEditing && cats.length > 0) {
          setForm((prev) => (prev.category ? prev : { ...prev, category: cats[0]._id }));
        }
      })
      .catch(() => {});

    adminApi
      .get('/admin/ai/status')
      .then((res) => setAiStatus(res.data))
      .catch(() => {});
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    setLoadingArticle(true);
    adminApi
      .get(`/admin/articles/${id}`)
      .then((res) => {
        const art = res.data.article;
        const origLang = art.originalLanguage || 'en';
        setForm({
          title: art.title || '',
          shortDescription: art.shortDescription || '',
          content: art.content || '',
          originalLanguage: origLang,
          translations: art.translations || {},
          category: art.category?._id || art.category || '',
          authorName: art.authorName || '',
          originalSource: art.originalSource || 'Rozana Update Bureau',
          sourceUrl: art.sourceUrl || '',
          tags: Array.isArray(art.tags) ? art.tags.join(', ') : '',
          seoTitle: art.seoTitle || '',
          seoDescription: art.seoDescription || '',
          featuredImage: {
            url: art.featuredImage?.url || '',
            publicId: art.featuredImage?.publicId || '',
            caption: art.featuredImage?.caption || '',
            alt: art.featuredImage?.alt || '',
          },
          isBreaking: Boolean(art.isBreaking),
          isFeatured: Boolean(art.isFeatured),
          isEditorsPick: Boolean(art.isEditorsPick),
          scheduledFor: toDatetimeLocalValue(art.scheduledFor),
        });
        if (!searchParams.get('lang')) {
          setActiveLangTab(origLang);
        }
      })
      .catch((err) => {
        setFeedback({
          type: 'error',
          message: err.response?.data?.message || 'Unable to load article for editing.',
        });
      })
      .finally(() => setLoadingArticle(false));
  }, [id, isEditing]);

  const isEditingOriginal = activeLangTab === form.originalLanguage;
  const activeTabMeta = getLanguageMeta(activeLangTab);

  // Current active language values (either original fields or translations[activeLangTab])
  const currentFields = isEditingOriginal
    ? {
        title: form.title,
        shortDescription: form.shortDescription,
        content: form.content,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
      }
    : {
        title: form.translations?.[activeLangTab]?.title || '',
        shortDescription: form.translations?.[activeLangTab]?.shortDescription || '',
        content: form.translations?.[activeLangTab]?.content || '',
        seoTitle: form.translations?.[activeLangTab]?.seoTitle || '',
        seoDescription: form.translations?.[activeLangTab]?.seoDescription || '',
      };

  const setActiveField = (field, value) => {
    if (isEditingOriginal) {
      setForm((prev) => ({ ...prev, [field]: value }));
    } else {
      setForm((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          [activeLangTab]: {
            ...(prev.translations?.[activeLangTab] || {}),
            translationMethod: 'manual',
            [field]: value,
          },
        },
      }));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFeedback({ type: '', message: '' });
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await adminApi.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        featuredImage: {
          ...prev.featuredImage,
          url: data.image.url,
          publicId: data.image.publicId,
        },
      }));
      setFeedback({ type: 'success', message: `Image uploaded (${data.image.storage})` });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Image upload failed.',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const insertHtmlSnippet = (before, after = '') => {
    const textarea = contentRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = currentFields.content.slice(start, end) || 'Text here';
    const next =
      currentFields.content.slice(0, start) +
      before +
      selected +
      after +
      currentFields.content.slice(end);
    setActiveField('content', next);
  };

  const handleSave = async (targetStatus) => {
    setFeedback({ type: '', message: '' });

    if (!form.title.trim() || !form.shortDescription.trim() || !form.content.trim()) {
      setFeedback({
        type: 'error',
        message: `Original (${getLanguageMeta(form.originalLanguage).name}) Title, Short Description, and Content are required.`,
      });
      return;
    }

    if (targetStatus === 'scheduled') {
      if (!form.scheduledFor) {
        setFeedback({
          type: 'error',
          message: 'Please choose a future Publish Date & Time before clicking Schedule.',
        });
        return;
      }
      if (new Date(form.scheduledFor) <= new Date()) {
        setFeedback({
          type: 'error',
          message: 'Scheduled publication date & time must be in the future.',
        });
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        status: targetStatus,
        scheduledFor:
          targetStatus === 'scheduled' && form.scheduledFor
            ? new Date(form.scheduledFor).toISOString()
            : null,
      };

      const res = isEditing
        ? await adminApi.put(`/admin/articles/${id}`, payload)
        : await adminApi.post('/admin/articles', payload);

      setFeedback({ type: 'success', message: res.data.message });
      if (!isEditing && res.data.article?._id) {
        navigate(`/admin/articles/${res.data.article._id}/edit`, { replace: true });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save article.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAiTranslateTab = async (targetCode) => {
    if (!form.title.trim() || !form.content.trim()) {
      setAiError('Please write the original article headline and content first.');
      return;
    }
    setTranslatingLang(targetCode);
    setAiError('');
    try {
      const { data } = await adminApi.post('/admin/ai/translate-article', {
        sourceLang: form.originalLanguage,
        targetLang: targetCode,
        title: form.title,
        shortDescription: form.shortDescription,
        content: form.content,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
      });
      const tr = data.translation;
      setForm((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          [targetCode]: {
            title: tr.title,
            shortDescription: tr.shortDescription,
            content: tr.content,
            seoTitle: tr.seoTitle,
            seoDescription: tr.seoDescription,
            translationMethod: 'ai',
            translatedAt: new Date().toISOString(),
          },
        },
      }));
      setFeedback({
        type: 'success',
        message: `Draft translation generated for ${getLanguageMeta(targetCode).name}. Review and click Publish Live / Save Draft to store it.`,
      });
    } catch (err) {
      setAiError(
        err.response?.data?.message ||
          'Automated translation failed. Check backend API key or enter translation manually.'
      );
    } finally {
      setTranslatingLang('');
    }
  };

  const handleRunAi = async (taskKey) => {
    setAiLoadingTask(taskKey);
    setAiError('');
    try {
      const { data } = await adminApi.post('/admin/ai/assist', {
        task: taskKey,
        title: currentFields.title,
        text: currentFields.content || currentFields.shortDescription,
      });
      setAiResult(data);
    } catch (err) {
      setAiError(err.response?.data?.message || 'AI Assistant request failed.');
    } finally {
      setAiLoadingTask('');
    }
  };

  const applyAiOutput = (taskMeta, text) => {
    if (!text) return;
    if (taskMeta.applyField === 'title') {
      const firstLine = text
        .split('\n')[0]
        .replace(/^\d+[\).\s]+/, '')
        .trim();
      setActiveField('title', firstLine);
    } else if (taskMeta.applyField === 'shortDescription') {
      setActiveField('shortDescription', text.trim().slice(0, 480));
    } else if (taskMeta.applyField === 'seoTitle') {
      setActiveField('seoTitle', text.trim().slice(0, 120));
    } else if (taskMeta.applyField === 'tags') {
      setForm((prev) => ({ ...prev, tags: text.trim() }));
    } else if (taskMeta.applyField === 'prependSummary') {
      const htmlBullets = text
        .split('\n')
        .map((l) => l.replace(/^[-*•]\s*/, '').trim())
        .filter(Boolean)
        .map((l) => `<li>${l}</li>`)
        .join('');
      const block = `<blockquote><strong>Key Takeaways</strong><ul>${htmlBullets}</ul></blockquote>\n`;
      setActiveField('content', block + currentFields.content);
    } else if (taskMeta.applyField === 'content') {
      const formatted = text.includes('<p>')
        ? text
        : text
            .split(/\n{2,}/)
            .map((p) => `<p>${p.trim()}</p>`)
            .join('\n');
      setActiveField('content', formatted);
    }
  };

  const hasTranslationFor = (code) => {
    if (code === form.originalLanguage) {
      return Boolean(form.title.trim() && form.content.trim());
    }
    const tr = form.translations?.[code];
    return Boolean(tr && tr.title?.trim() && (tr.content?.trim() || tr.shortDescription?.trim()));
  };

  const missingLanguages = SUPPORTED_LANGUAGES.filter((l) => !hasTranslationFor(l.code));

  if (loadingArticle) {
    return <div className="p-10 text-center text-sm">Loading article editor...</div>;
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{isEditing ? 'Edit Multilingual Article' : 'Publish Multilingual News'} | ROZANA UPDATES Admin</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/articles"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-pulse-red mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Articles
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
            {isEditing ? 'Edit Multilingual News Story' : 'Compose & Publish Multilingual News'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-bold hover:border-pulse-red disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('scheduled')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-bold text-white disabled:opacity-50"
          >
            <Clock className="h-4 w-4" /> Schedule
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2 text-xs sm:text-sm font-bold text-white disabled:opacity-50"
          >
            <Globe className="h-4 w-4" /> {saving ? 'Saving...' : 'Publish Live'}
          </button>
        </div>
      </div>

      {/* 7-LANGUAGE WORKSPACE BAR */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Languages className="h-4 w-4 text-pulse-red" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              7-Language Edition Manager
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label className="font-bold text-slate-500">Original Language:</label>
            <select
              value={form.originalLanguage}
              onChange={(e) => {
                const nextOrig = e.target.value;
                setForm((prev) => ({ ...prev, originalLanguage: nextOrig }));
                setActiveLangTab(nextOrig);
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 font-semibold"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Language Tabs */}
        <div className="flex flex-wrap gap-2">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isOrig = lang.code === form.originalLanguage;
            const hasContent = hasTranslationFor(lang.code);
            const isActive = activeLangTab === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setActiveLangTab(lang.code)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  isActive
                    ? 'border-pulse-red bg-pulse-red text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-pulse-red'
                }`}
              >
                <span>{lang.nativeName}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] uppercase ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : isOrig
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : hasContent
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                  }`}
                >
                  {isOrig ? 'Original' : hasContent ? 'Ready' : 'Missing'}
                </span>
              </button>
            );
          })}
        </div>

        {missingLanguages.length > 0 && (
          <p className="text-[11px] text-amber-700 dark:text-amber-400">
            Missing translations ({missingLanguages.length}):{' '}
            <strong>{missingLanguages.map((l) => l.name).join(', ')}</strong>
          </p>
        )}
      </div>

      {feedback.message && (
        <div
          className={`rounded-lg border px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            feedback.type === 'error'
              ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300'
              : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MAIN PUBLISHING FORM */}
        <div className="lg:col-span-8 space-y-6">
          <div
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
            dir={activeTabMeta.dir}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-pulse-red">
                Editing: {activeTabMeta.nativeName} ({activeTabMeta.name})
                {isEditingOriginal ? ' — Primary Edition' : ' — Translation'}
              </div>

              {!isEditingOriginal && (
                <button
                  type="button"
                  disabled={Boolean(translatingLang)}
                  onClick={() => handleAiTranslateTab(activeLangTab)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {translatingLang === activeLangTab
                    ? `Translating to ${activeTabMeta.name}...`
                    : `AI Translate from ${getLanguageMeta(form.originalLanguage).name}`}
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                News Title ({activeTabMeta.name}) {isEditingOriginal ? '*' : ''}
              </label>
              <input
                type="text"
                required={isEditingOriginal}
                value={currentFields.title}
                onChange={(e) => setActiveField('title', e.target.value)}
                placeholder={`Enter headline in ${activeTabMeta.name}...`}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-base font-serif font-bold focus:border-pulse-red focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Short Description ({activeTabMeta.name}) {isEditingOriginal ? '*' : ''}
              </label>
              <textarea
                rows={2}
                required={isEditingOriginal}
                value={currentFields.shortDescription}
                onChange={(e) => setActiveField('shortDescription', e.target.value)}
                placeholder={`Concise summary in ${activeTabMeta.name}...`}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm focus:border-pulse-red focus:outline-none"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Full Article Content ({activeTabMeta.name}) {isEditingOriginal ? '*' : ''}
                </label>
                <div className="flex items-center gap-1" dir="ltr">
                  <button
                    type="button"
                    onClick={() => insertHtmlSnippet('<strong>', '</strong>')}
                    title="Bold"
                    className="rounded border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Bold className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertHtmlSnippet('<em>', '</em>')}
                    title="Italic"
                    className="rounded border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Italic className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertHtmlSnippet('<h2>', '</h2>')}
                    title="Subheading"
                    className="rounded border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Heading2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertHtmlSnippet('<ul>\n  <li>', '</li>\n</ul>')}
                    title="Bullet list"
                    className="rounded border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertHtmlSnippet('<blockquote>', '</blockquote>')}
                    title="Blockquote"
                    className="rounded border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Quote className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode(!previewMode)}
                    className="ml-2 inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-bold"
                  >
                    <Eye className="h-3 w-3" /> {previewMode ? 'Edit HTML' : `Preview ${activeTabMeta.short}`}
                  </button>
                </div>
              </div>

              {previewMode ? (
                <div className="min-h-[260px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-5 space-y-3">
                  <h2 className="font-serif text-2xl font-bold">{currentFields.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {currentFields.shortDescription}
                  </p>
                  <hr className="border-slate-200 dark:border-slate-700" />
                  <div
                    className="np-article-body"
                    dangerouslySetInnerHTML={{ __html: currentFields.content }}
                  />
                </div>
              ) : (
                <textarea
                  ref={contentRef}
                  rows={12}
                  required={isEditingOriginal}
                  value={currentFields.content}
                  onChange={(e) => setActiveField('content', e.target.value)}
                  placeholder={`<p>Write or translate article content in ${activeTabMeta.name}...</p>`}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm font-mono focus:border-pulse-red focus:outline-none"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  SEO Title ({activeTabMeta.name})
                </label>
                <input
                  type="text"
                  value={currentFields.seoTitle}
                  onChange={(e) => setActiveField('seoTitle', e.target.value)}
                  placeholder="Auto-filled from headline if blank"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  SEO Description ({activeTabMeta.name})
                </label>
                <input
                  type="text"
                  value={currentFields.seoDescription}
                  onChange={(e) => setActiveField('seoDescription', e.target.value)}
                  placeholder="Auto-filled from short description if blank"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Metadata, Category, Attribution & Schedule */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold border-b border-slate-200 dark:border-slate-800 pb-2">
              Category, Attribution & Schedule
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  News Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Author Name *
                </label>
                <input
                  type="text"
                  value={form.authorName}
                  onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Original News Source
                </label>
                <input
                  type="text"
                  value={form.originalSource}
                  onChange={(e) => setForm({ ...form, originalSource: e.target.value })}
                  placeholder="Rozana Update Bureau / PTI / Press Release"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Source URL (Optional)
                </label>
                <input
                  type="url"
                  value={form.sourceUrl}
                  onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                  placeholder="https://pib.gov.in/..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Tags & Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="India, Patna, Digital Governance, Economy"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Schedule Publish Date & Time (IST)
                </label>
                <input
                  type="datetime-local"
                  value={form.scheduledFor}
                  onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isBreaking}
                  onChange={(e) => setForm({ ...form, isBreaking: e.target.checked })}
                  className="rounded text-pulse-red focus:ring-pulse-red"
                />
                Breaking News Ticker
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="rounded text-pulse-red focus:ring-pulse-red"
                />
                Featured Hero Story
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isEditorsPick}
                  onChange={(e) => setForm({ ...form, isEditorsPick: e.target.checked })}
                  className="rounded text-pulse-red focus:ring-pulse-red"
                />
                Editor&apos;s Pick
              </label>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: IMAGE UPLOAD + AI WRITING ASSISTANT */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold">Featured Image</h2>

            {form.featuredImage.url && (
              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 aspect-[16/9] bg-slate-100">
                <img
                  src={resolveMediaUrl(form.featuredImage.url)}
                  alt={form.featuredImage.alt || 'Preview'}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-pulse-red p-4 cursor-pointer text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors">
              <Upload className="h-4 w-4 text-pulse-red" />
              <span>{uploadingImage ? 'Uploading image...' : 'Upload Image (JPG/PNG/WEBP)'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploadingImage}
              />
            </label>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Or Image URL
              </label>
              <input
                type="text"
                value={form.featuredImage.url}
                onChange={(e) =>
                  setForm({
                    ...form,
                    featuredImage: { ...form.featuredImage, url: e.target.value },
                  })
                }
                placeholder="/images/covers/india.svg or https://..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Image Caption
              </label>
              <input
                type="text"
                value={form.featuredImage.caption}
                onChange={(e) =>
                  setForm({
                    ...form,
                    featuredImage: { ...form.featuredImage, caption: e.target.value },
                  })
                }
                placeholder="Photo credit or editorial caption"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2 text-slate-950 dark:text-white">
                <Sparkles className="h-4 w-4 text-indigo-600" /> AI Writing Assistant
              </h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  aiStatus.configured
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {aiStatus.configured ? aiStatus.provider : 'Key Needed'}
              </span>
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Generate headlines, polish grammar, create SEO tags, or translate across all 7
              languages. <strong>Always verify facts before publishing.</strong>
            </p>

            <div className="grid grid-cols-1 gap-1.5">
              {AI_TASKS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  disabled={Boolean(aiLoadingTask)}
                  onClick={() => handleRunAi(t.key)}
                  className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-500 px-3 py-2 text-xs font-semibold text-left transition-colors disabled:opacity-50"
                >
                  <span>{t.label}</span>
                  {aiLoadingTask === t.key && (
                    <span className="text-[10px] text-indigo-600 animate-pulse">Running...</span>
                  )}
                </button>
              ))}
            </div>

            {aiError && (
              <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
                {aiError}
              </div>
            )}

            {aiResult && (
              <div className="rounded-lg border border-indigo-300 dark:border-indigo-800 bg-white dark:bg-slate-800 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                  <span>AI Suggestion ({aiResult.provider})</span>
                  <button
                    type="button"
                    onClick={() => {
                      const taskMeta = AI_TASKS.find((x) => x.key === aiResult.task);
                      if (taskMeta) applyAiOutput(taskMeta, aiResult.output);
                    }}
                    className="rounded bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1 text-[10px] font-bold text-white"
                  >
                    Apply to {activeTabMeta.short}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-slate-200 max-h-56 overflow-y-auto">
                  {aiResult.output}
                </pre>
                <p className="text-[10px] text-amber-600 dark:text-amber-400 italic">
                  {aiResult.disclaimer}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
