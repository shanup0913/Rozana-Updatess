const axios = require('axios');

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

const TOOL_SPECS = {
  'ai-prompt-generator': {
    label: 'AI Prompt Generator',
    system:
      'You are a prompt engineering specialist. Craft clear, structured, reusable prompts with role, objective, context, constraints, and desired output format.',
    buildPrompt: ({ input, options }) =>
      `Create a well-structured, high-performing AI prompt for:\nGoal / Topic: ${input}\nTarget AI Tool: ${options?.platform || 'Any LLM'}\nTone / Style: ${options?.tone || 'Professional'}\nOutput Format: ${options?.format || 'Structured Markdown'}`,
  },
  'social-caption-generator': {
    label: 'Social Media Caption Generator',
    system:
      'You are a digital social media strategist. Write engaging, authentic captions tailored to the chosen platform without making false claims.',
    buildPrompt: ({ input, options }) =>
      `Write 3 distinct social media captions for:\nTopic / Post Idea: ${input}\nPlatform: ${options?.platform || 'Instagram'}\nTone: ${options?.tone || 'Engaging & Professional'}\nInclude a clear call-to-action.`,
  },
  'hashtag-generator': {
    label: 'Hashtag Generator',
    system:
      'You are a social media growth editor. Group relevant, clean, non-spammy hashtags by reach tier.',
    buildPrompt: ({ input, options }) =>
      `Generate 18 relevant hashtags for:\nTopic / Niche: ${input}\nPlatform: ${options?.platform || 'Instagram'}\nGroup them into: Broad Reach (6), Niche Community (6), and Specific/Regional (6).`,
  },
  'youtube-script-generator': {
    label: 'YouTube Script Generator',
    system:
      'You are a YouTube producer and scriptwriter. Write engaging, well-paced video scripts with Hook, Intro, Main Sections, Visual Cues, and Outro.',
    buildPrompt: ({ input, options }) =>
      `Write a structured YouTube script:\nVideo Topic: ${input}\nTarget Duration: ${options?.duration || '5-7 minutes'}\nTone: ${options?.tone || 'Informative & Conversational'}\nInclude [Visual Cue] markers.`,
  },
  'blog-title-generator': {
    label: 'Blog Title Generator',
    system:
      'You are an editorial SEO headline writer. Produce clear, accurate, click-worthy blog titles without clickbait.',
    buildPrompt: ({ input, options }) =>
      `Generate 8 strong blog/article titles for:\nTopic / Keywords: ${input}\nAudience: ${options?.audience || 'General Readers'}\nTone: ${options?.tone || 'Informative'}`,
  },
  'instagram-bio-generator': {
    label: 'Instagram Bio Generator',
    system:
      'You are a personal branding copywriter. Keep every Instagram bio concise (under 150 characters) and impactful.',
    buildPrompt: ({ input, options }) =>
      `Create 5 Instagram bio options (each strictly under 150 characters):\nProfile / Niche / Services: ${input}\nTone: ${options?.tone || 'Clean & Professional'}`,
  },
  'content-idea-generator': {
    label: 'Content Idea Generator',
    system:
      'You are a creative content strategist. Propose practical, original video, post, and article concepts.',
    buildPrompt: ({ input, options }) =>
      `Generate 8 actionable content ideas for:\nNiche / Industry: ${input}\nFormat Focus: ${options?.platform || 'Reels, YouTube & Articles'}\nInclude title idea and brief angle for each.`,
  },
  'text-summarizer': {
    label: 'Text Summarizer',
    system:
      'You are a senior news editor. Summarize ONLY the facts present in the input text. Never invent details.',
    buildPrompt: ({ input, options }) =>
      `Summarize the following text clearly in ${options?.length || '4-5 concise bullet points'} using only information present in the source:\n\n${input}`,
  },
  'grammar-checker': {
    label: 'Grammar Checker',
    system:
      'You are a copy editor. Fix grammar, spelling, and punctuation while preserving the original meaning and facts. List brief key corrections at the end.',
    buildPrompt: ({ input }) =>
      `Proofread and correct the grammar, spelling, and clarity of the text below. Output "Corrected Text:" followed by "Key Fixes:":\n\n${input}`,
  },
  'ai-content-writer': {
    label: 'AI Content Writing Assistant',
    system:
      'You are an experienced digital content writer. Write clear, structured, factual drafts based strictly on the provided brief. Never invent statistics or quotes.',
    buildPrompt: ({ input, options }) =>
      `Draft a ${options?.format || 'structured article/post'} based on this brief:\nBrief: ${input}\nTone: ${options?.tone || 'Professional & Clear'}\nLength: ${options?.length || 'Medium (~300 words)'}`,
  },
};

async function callProvider(systemInstruction, prompt) {
  const provider = getConfiguredProvider();
  if (!provider) {
    const err = new Error(
      'AI API is not configured on the server. Add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env to enable AI-powered tools.'
    );
    err.statusCode = 503;
    throw err;
  }

  if (provider === 'gemini') {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await axios.post(
      url,
      {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1500 },
      },
      { timeout: 25000 }
    );
    const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini returned an empty response');
    return { output: text.trim(), provider: 'gemini', model };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const res = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model,
      temperature: 0.4,
      max_tokens: 1500,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 25000,
    }
  );
  const text = res.data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('OpenAI returned an empty response');
  return { output: text.trim(), provider: 'openai', model };
}

async function runPublicTool({ tool, input, options = {} }) {
  const spec = TOOL_SPECS[tool];
  if (!spec) {
    const err = new Error(`Unknown AI tool: ${tool}`);
    err.statusCode = 400;
    throw err;
  }

  const cleanInput = String(input || '').trim();
  if (cleanInput.length < 3) {
    const err = new Error('Please enter at least 3 characters of input before generating.');
    err.statusCode = 400;
    throw err;
  }

  const prompt = spec.buildPrompt({
    input: cleanInput.slice(0, 8000),
    options,
  });

  const result = await callProvider(spec.system, prompt);
  return {
    tool,
    label: spec.label,
    ...result,
  };
}

function getPublicToolsStatus() {
  const provider = getConfiguredProvider();
  return {
    configured: Boolean(provider),
    provider,
    supportedAiTools: Object.keys(TOOL_SPECS),
  };
}

module.exports = {
  runPublicTool,
  getPublicToolsStatus,
};
