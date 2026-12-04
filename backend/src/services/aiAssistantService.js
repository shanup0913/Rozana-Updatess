const axios = require('axios');
const { getLanguageMeta, isSupportedLanguage } = require('../config/languages');

const SYSTEM_INSTRUCTION = [
  'You are an experienced senior copy editor and multilingual translator for Rozana Update, an Indian digital newspaper.',
  'STRICT EDITORIAL RULES:',
  '1. NEVER invent, extrapolate, or fabricate facts, statistics, dates, names, locations, sources, or quotations.',
  '2. Work ONLY with the facts and details explicitly provided in the user input.',
  '3. Maintain neutral, accurate, trustworthy journalistic tone.',
  '4. Return clean output without unnecessary markdown code fences unless asked for JSON.',
].join('\n');

const TASK_PROMPTS = {
  headlines: (text, title) =>
    `Generate 5 crisp, authoritative, accurate news headline options based strictly on the provided article. Do not exaggerate or invent facts. Return one headline per line numbered 1 to 5.\n\nCurrent Title: ${title || 'N/A'}\n\nArticle:\n${text}`,
  simplify: (text) =>
    `Rewrite the following news content in clear, simple, accessible English suitable for all readers while preserving every factual detail accurately and adding no new facts.\n\nContent:\n${text}`,
  short_description: (text, title) =>
    `Write a crisp 1-to-2 sentence news deck / short description (max 280 characters) summarizing the core verified facts of this story.\n\nTitle: ${title || 'N/A'}\n\nContent:\n${text}`,
  summary: (text) =>
    `Create a concise 3-to-4 bullet point summary ("Key Takeaways") using only facts present in the text. Start each bullet with "- ".\n\nContent:\n${text}`,
  seo_title: (text, title) =>
    `Write 1 optimal SEO headline (maximum 60 characters) for search engines that stays strictly factual and faithful to the story. Return only the SEO title.\n\nTitle: ${title || 'N/A'}\n\nContent:\n${text}`,
  keywords: (text, title) =>
    `Suggest 8 relevant SEO tags/keywords (people, places, policies, topics mentioned in the article) as a single comma-separated line. Return only the comma-separated keywords.\n\nTitle: ${title || 'N/A'}\n\nContent:\n${text}`,
  grammar: (text) =>
    `Proofread and correct grammar, spelling, punctuation, and sentence clarity in the text below. Do NOT change facts, names, figures, or quotes. Preserve paragraph breaks.\n\nText:\n${text}`,
  translate_hi: (text) =>
    `Translate the following English news text into natural, accurate, standard journalistic Hindi (Devanagari script). Keep proper nouns, figures, and facts exact.\n\nEnglish Text:\n${text}`,
  translate_en: (text) =>
    `Translate the following Hindi news text into natural, accurate, standard journalistic English. Keep proper nouns, figures, and facts exact.\n\nHindi Text:\n${text}`,
};

function getConfiguredProvider() {
  const preferred = (process.env.AI_PROVIDER || '').toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);

  if (preferred === 'openai' && hasOpenAI) return 'openai';
  if (preferred === 'gemini' && hasGemini) return 'gemini';
  if (hasGemini) return 'gemini';
  if (hasOpenAI) return 'openai';
  return null;
}

async function callGemini(prompt, { responseMimeType } = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const generationConfig = {
    temperature: 0.25,
    maxOutputTokens: 2500,
  };
  if (responseMimeType) {
    generationConfig.responseMimeType = responseMimeType;
  }

  const response = await axios.post(
    url,
    {
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig,
    },
    { timeout: 30000 }
  );

  const output = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!output) {
    throw new Error('Gemini API returned an empty response');
  }
  return { output: output.trim(), provider: 'gemini', model };
}

async function callOpenAI(prompt, { jsonMode = false } = {}) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const body = {
    model,
    temperature: 0.25,
    max_tokens: 2500,
    messages: [
      { role: 'system', content: SYSTEM_INSTRUCTION },
      { role: 'user', content: prompt },
    ],
  };
  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  const response = await axios.post('https://api.openai.com/v1/chat/completions', body, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 30000,
  });

  const output = response.data?.choices?.[0]?.message?.content;
  if (!output) {
    throw new Error('OpenAI API returned an empty response');
  }
  return { output: output.trim(), provider: 'openai', model };
}

async function runAiWritingTask({ task, text, title }) {
  const builder = TASK_PROMPTS[task];
  if (!builder) {
    const err = new Error(`Unsupported AI task: ${task}`);
    err.statusCode = 400;
    throw err;
  }

  const cleanText = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText && !title) {
    const err = new Error('Please provide article text or title for the AI assistant to process.');
    err.statusCode = 400;
    throw err;
  }

  const provider = getConfiguredProvider();
  if (!provider) {
    const err = new Error(
      'AI writing assistant is not configured yet. Add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env to enable AI features.'
    );
    err.statusCode = 503;
    throw err;
  }

  const prompt = builder(cleanText.slice(0, 12000), title);
  const result = provider === 'gemini' ? await callGemini(prompt) : await callOpenAI(prompt);

  return {
    ...result,
    task,
    disclaimer:
      'AI-assisted draft: Editor must review and fact-check all names, dates, numbers, and quotes before publishing.',
  };
}

/**
 * Translates an entire news article accurately into any of the 7 supported languages.
 * Preserves HTML structure in `content` and returns structured JSON.
 */
async function translateArticleToLanguage({
  sourceLang = 'en',
  targetLang,
  title,
  shortDescription,
  content,
  seoTitle,
  seoDescription,
}) {
  if (!isSupportedLanguage(targetLang)) {
    const err = new Error(`Unsupported target language: ${targetLang}`);
    err.statusCode = 400;
    throw err;
  }

  const provider = getConfiguredProvider();
  if (!provider) {
    const err = new Error(
      'Automated translation service is not configured yet. Configure GEMINI_API_KEY or OPENAI_API_KEY in backend/.env, or add the translation manually in the Admin Editor.'
    );
    err.statusCode = 503;
    throw err;
  }

  const sourceMeta = getLanguageMeta(sourceLang);
  const targetMeta = getLanguageMeta(targetLang);

  const prompt = [
    `Translate the following news article from ${sourceMeta.name} into accurate, natural journalistic ${targetMeta.name} (${targetMeta.nativeName}).`,
    'RULES:',
    '- Keep all facts, numbers, dates, names, and HTML tags (<p>, <h2>, <ul>, <li>, <strong>, <blockquote>) intact.',
    '- NEVER add or invent new facts.',
    '- Return a single valid JSON object with exact keys: "title", "shortDescription", "content", "seoTitle", "seoDescription".',
    '',
    `SOURCE_JSON: ${JSON.stringify({
      title: title || '',
      shortDescription: shortDescription || '',
      content: String(content || '').slice(0, 12000),
      seoTitle: seoTitle || title || '',
      seoDescription: seoDescription || shortDescription || '',
    })}`,
  ].join('\n');

  const raw =
    provider === 'gemini'
      ? await callGemini(prompt, { responseMimeType: 'application/json' })
      : await callOpenAI(prompt, { jsonMode: true });

  let parsed;
  try {
    const stripped = raw.output.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    parsed = JSON.parse(stripped);
  } catch {
    throw new Error('Translation service returned invalid JSON format');
  }

  return {
    language: targetLang,
    title: String(parsed.title || '').trim(),
    shortDescription: String(parsed.shortDescription || '').trim(),
    content: String(parsed.content || '').trim(),
    seoTitle: String(parsed.seoTitle || parsed.title || '').trim().slice(0, 140),
    seoDescription: String(parsed.seoDescription || parsed.shortDescription || '').trim().slice(0, 320),
    translationMethod: 'ai',
    provider: raw.provider,
    model: raw.model,
  };
}

function getAiStatus() {
  const provider = getConfiguredProvider();
  return {
    configured: Boolean(provider),
    provider,
    supportedTasks: Object.keys(TASK_PROMPTS),
  };
}

module.exports = {
  runAiWritingTask,
  translateArticleToLanguage,
  getAiStatus,
};
