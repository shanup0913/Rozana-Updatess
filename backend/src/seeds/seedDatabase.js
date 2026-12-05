require('dotenv').config();

const { connectDatabase, disconnectDatabase } = require('../config/db');
const Category = require('../models/Category');
const AdminAccount = require('../models/AdminAccount');
const NewsArticle = require('../models/NewsArticle');
const ArticleAnalytics = require('../models/ArticleAnalytics');
const ServiceCatalog = require('../models/ServiceCatalog');
const { getIstDateString } = require('../utils/dateUtils');

const DEFAULT_SERVICES = [
  {
    slug: 'graphic-design',
    title: 'Graphic Design',
    shortDescription:
      'High-impact social media posters, Instagram posts & stories, business banners, YouTube thumbnails, logos, and advertisement creatives.',
    fullOverview:
      'Our creative design desk crafts crisp, brand-consistent visuals tailored for digital newsrooms, educators, startups, and local businesses across India.',
    iconName: 'Palette',
    accentColor: '#C8102E',
    offerings: [
      'Social media poster design',
      'Instagram posts and stories',
      'Business banners',
      'Promotional posters',
      'YouTube thumbnails',
      'Logo and branding design',
      'Advertisement creatives',
    ],
    deliverables: [
      'Print-ready & web-optimized PNG / JPG / PDF files',
      'Editable source files (Figma / PSD / Canva link on request)',
      'Platform-sized exports (1080×1080, 1080×1920, 1280×720)',
      'Up to 2 revision rounds included',
    ],
    turnaround: '24–48 Hours',
    order: 1,
    isActive: true,
  },
  {
    slug: 'script-writing',
    title: 'Script Writing',
    shortDescription:
      'Audience-hooked YouTube scripts, Instagram Reel scripts, short-video scripts, ad copy, news presentation scripts, and brand storytelling.',
    fullOverview:
      'Structured, research-backed scripts written in clear English or Hindi so creators, news anchors, and businesses keep viewers engaged from the first 3 seconds.',
    iconName: 'FileText',
    accentColor: '#4338CA',
    offerings: [
      'YouTube scripts',
      'Instagram Reel scripts',
      'Short-video scripts',
      'Advertisement scripts',
      'News presentation scripts',
      'Storytelling scripts',
      'Promotional content writing',
    ],
    deliverables: [
      'Hook + Body + Call-to-Action structured script',
      'Visual B-roll and on-screen text cues',
      'Estimated spoken duration & pacing notes',
      'Fact-checked references for informational videos',
    ],
    turnaround: '24–48 Hours',
    order: 2,
    isActive: true,
  },
  {
    slug: 'proper-use-of-ai-tools',
    title: 'Proper Use of AI Tools',
    shortDescription:
      'Practical tutorials, prompt engineering frameworks, and ethical AI workflows for students, businesses, creators, and daily productivity.',
    fullOverview:
      'Learn how to use modern AI assistants responsibly and productively without hallucinations, plagiarism, or wasted time. Explore our step-by-step guides below or request a tailored 1-on-1 training session.',
    iconName: 'Sparkles',
    accentColor: '#047857',
    offerings: [
      'AI tool tutorials',
      'Prompt engineering',
      'How to write effective prompts',
      'AI for students',
      'AI for businesses',
      'AI for content creators',
      'AI for productivity',
      'Responsible and ethical AI usage',
      'Step-by-step AI tool guides',
    ],
    deliverables: [
      'Custom prompt playbook tailored to your workflow',
      'Fact-checking & verification checklist',
      'Live workshop / team onboarding session (optional)',
      'Safe data-privacy guidelines for AI usage',
    ],
    turnaround: 'Same-day guides + Custom workshops in 2–3 days',
    guides: [
      {
        title: 'Prompt Engineering: The R.C.T.F. Formula',
        summary: 'How to write effective prompts that produce accurate, structured outputs on the first try.',
        steps: [
          'Role: Assign a specific expert role (e.g., "Act as a senior Indian copy editor").',
          'Context: Provide verified background facts, audience, and constraints.',
          'Task: State the exact action ("Summarize in 4 bullet points" or "Draft a 60-second Reel hook").',
          'Format: Specify output structure (table, JSON, Hindi Devanagari, word limit).',
        ],
        examplePrompt:
          'Act as a concise educator. Explain India\'s Digital Public Infrastructure in 5 simple bullet points for Class 12 students, using verified public facts only.',
      },
      {
        title: 'AI for Students & Competitive Exam Aspirants',
        summary: 'Use AI as a study coach for UPSC, BPSC, SSC, and university courses without relying on unverified answers.',
        steps: [
          'Paste your syllabus topic or textbook paragraph and ask for practice MCQs.',
          'Ask AI to quiz you interactively one question at a time.',
          'Always cross-verify dates, constitutional articles, and statistics against official sources (PIB, NCERT).',
        ],
        examplePrompt:
          'Create 5 conceptual practice questions from the notes below and wait for my answers before showing explanations.',
      },
      {
        title: 'AI for Businesses & Content Creators',
        summary: 'Accelerate content calendars, customer support templates, and video outlines while keeping your authentic voice.',
        steps: [
          'Feed 2 examples of your brand tone before asking for captions or email drafts.',
          'Use AI to brainstorm 10 angles, then select and fact-check the strongest 2.',
          'Never paste confidential customer passwords, Aadhaar numbers, or financial credentials into public AI tools.',
        ],
        examplePrompt:
          'Based on our product launch details below, suggest 5 Instagram Reel hooks under 12 words in a friendly, trustworthy tone.',
      },
      {
        title: 'Responsible & Ethical AI Usage',
        summary: 'Protect credibility, copyright, and privacy in journalism and creative work.',
        steps: [
          'Never publish AI-generated statistics, quotes, or legal claims without primary source verification.',
          'Disclose synthetic or AI-assisted media clearly to maintain reader trust.',
          'Respect creator copyright and avoid impersonating real individuals.',
        ],
        examplePrompt:
          'Review this draft and highlight any factual claims or numbers that require primary source citation.',
      },
    ],
    order: 3,
    isActive: true,
  },
  {
    slug: 'video-editing',
    title: 'Video Editing',
    shortDescription:
      'Polished Instagram Reels, YouTube videos, promotional edits, crisp captions & subtitles, and clean motion graphics.',
    fullOverview:
      'Fast, retention-focused video editing designed for creators, educators, news explainers, and businesses looking to grow organically.',
    iconName: 'Video',
    accentColor: '#1D4ED8',
    offerings: [
      'Instagram Reels editing',
      'YouTube video editing',
      'Promotional video editing',
      'Short-form video editing',
      'Captions and subtitles',
      'Basic motion graphics',
      'Video content creation',
    ],
    deliverables: [
      '1080p / 4K MP4 export in 9:16 (Reels/Shorts) or 16:9 (YouTube)',
      'Synchronized burned-in captions & clean lower-thirds',
      'Audio noise cleanup & background score balancing',
      'B-roll overlays and smooth jump-cut pacing',
    ],
    turnaround: '48–72 Hours',
    order: 4,
    isActive: true,
  },
];

const DEFAULT_CATEGORIES = [
  { name: 'India', slug: 'india', color: '#C8102E', order: 1, description: 'National affairs, governance, infrastructure, and civic developments across India.' },
  { name: 'Breaking News', slug: 'breaking-news', color: '#DC2626', order: 2, description: 'Urgent developing stories and real-time dispatches from the Rozana Update desk.' },
  { name: 'Politics', slug: 'politics', color: '#991B1B', order: 3, description: 'Parliament, elections, cabinet policy decisions, and state legislatures.' },
  { name: 'World', slug: 'world', color: '#1D4ED8', order: 4, description: 'Global diplomacy, international markets, and geopolitical developments.' },
  { name: 'Bihar', slug: 'bihar', color: '#B45309', order: 5, description: 'Comprehensive coverage from Patna, Gaya, Muzaffarpur, Bhagalpur, and all Bihar districts.' },
  { name: 'Business', slug: 'business', color: '#047857', order: 6, description: 'Markets, RBI policy, startups, banking, and Indian macroeconomic insights.' },
  { name: 'Technology & AI', slug: 'technology-ai', color: '#4338CA', order: 7, description: 'Artificial intelligence, deep tech, cybersecurity, and India digital public infrastructure.' },
  { name: 'Education', slug: 'education', color: '#0369A1', order: 8, description: 'Universities, board exams, NEP reforms, scholarships, and academic research.' },
  { name: 'Government Jobs', slug: 'government-jobs', color: '#0F766E', order: 9, description: 'Verified UPSC, SSC, BPSC, railway, banking, and public sector recruitment updates.' },
  { name: 'Sports', slug: 'sports', color: '#15803D', order: 10, description: 'Indian cricket, athletics, badminton, football, and international tournaments.' },
  { name: 'Entertainment', slug: 'entertainment', color: '#9333EA', order: 11, description: 'Indian cinema, streaming, music, literature, and cultural reviews.' },
  { name: 'Health', slug: 'health', color: '#BE123C', order: 12, description: 'Public health, medical research, nutrition, and wellness advisories.' },
  { name: 'Science', slug: 'science', color: '#0284C7', order: 13, description: 'ISRO space missions, climate science, physics, and clean energy breakthroughs.' },
  { name: 'Lifestyle', slug: 'lifestyle', color: '#C2410C', order: 14, description: 'Travel, heritage, cuisine, personal finance, and modern Indian living.' },
];

function buildStarterArticles(catMap, adminId) {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);
  const hoursAhead = (h) => new Date(now + h * 60 * 60 * 1000);

  return [
    {
      title: 'India Accelerates Digital Public Infrastructure Corridor Across 18 States',
      slug: 'india-accelerates-digital-public-infrastructure-corridor-across-18-states',
      shortDescription:
        'A coordinated national rollout integrates unified citizen document verification, real-time district grievance portals, and multilingual public service access.',
      content: `<p>NEW DELHI — Union and state technology ministries have finalized a joint operational framework to expand India's Digital Public Infrastructure (DPI) backbone across 18 participating states over the next two quarters.</p>
<p>Officials briefed reporters that the initiative focuses on interoperable identity verification, instant municipal certificate delivery, and open API standards that allow regional civic bodies to plug into verified registries without rebuilding legacy software.</p>
<h2>Key Pillars of the Rollout</h2>
<ul>
<li><strong>Multilingual Voice Access:</strong> District portals will support 14 scheduled Indian languages with assisted kiosk modes in rural blocks.</li>
<li><strong>Real-Time SLA Tracking:</strong> Citizens can track land revenue, scholarship, and licensing applications with time-stamped accountability alerts.</li>
<li><strong>Zero-Trust Data Security:</strong> State data centres are adopting audited encryption and consent-led data sharing protocols.</li>
</ul>
<p>Policy analysts note that uniform standards across states will reduce compliance delays for small enterprises while giving district administrations measurable performance dashboards.</p>`,
      originalLanguage: 'en',
      translations: {
        hi: {
          title: 'भारत ने 18 राज्यों में डिजिटल पब्लिक इन्फ्रास्ट्रक्चर कॉरिडोर का विस्तार तेज किया',
          shortDescription:
            'एक समन्वित राष्ट्रीय अभियान के तहत नागरिक दस्तावेज़ सत्यापन, जिला शिकायत पोर्टल और बहुभाषी सार्वजनिक सेवाओं को जोड़ा जा रहा है।',
          content: `<p>नई दिल्ली — केंद्र और राज्य के प्रौद्योगिकी मंत्रालयों ने अगले दो तिमाहियों में 18 भागीदार राज्यों में भारत के डिजिटल पब्लिक इन्फ्रास्ट्रक्चर (DPI) ढांचे के विस्तार के लिए एक संयुक्त कार्ययोजना को अंतिम रूप दिया है।</p>
<p>अधिकारियों ने बताया कि इस पहल का मुख्य उद्देश्य नगर निकाय प्रमाणपत्रों की त्वरित डिलीवरी, मानकीकृत पहचान सत्यापन और खुले एपीआई मानकों को लागू करना है।</p>
<h2>प्रमुख बिंदु</h2>
<ul>
<li><strong>बहुभाषी सुविधा:</strong> जिला पोर्टल 14 भारतीय भाषाओं का समर्थन करेंगे और ग्रामीण क्षेत्रों में सहायता कियोस्क उपलब्ध होंगे।</li>
<li><strong>समयबद्ध निगरानी:</strong> नागरिक भूमि राजस्व, छात्रवृत्ति और लाइसेंस आवेदनों की वास्तविक समय में स्थिति देख सकेंगे।</li>
<li><strong>डेटा सुरक्षा:</strong> राज्य डेटा केंद्र एन्क्रिप्शन और सहमति-आधारित डेटा साझाकरण प्रोटोकॉल अपना रहे हैं।</li>
</ul>`,
          seoTitle: '18 राज्यों में डिजिटल पब्लिक इन्फ्रास्ट्रक्चर कॉरिडोर तेज | Rozana Update',
          seoDescription: 'भारत में 18 राज्यों के बीच डिजिटल सार्वजनिक बुनियादी ढांचे का विस्तार।',
          translationMethod: 'manual',
          translatedAt: hoursAgo(1),
        },
      },
      featuredImage: {
        url: '/images/covers/india.svg',
        caption: 'Digital governance command centres are connecting state and district registries.',
        alt: 'India digital public infrastructure editorial illustration',
      },
      category: catMap.get('india'),
      authorName: 'Raghavendra Menon',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update National Bureau',
      tags: ['Digital India', 'Governance', 'Infrastructure', 'Policy'],
      status: 'published',
      isBreaking: true,
      isFeatured: true,
      isEditorsPick: true,
      publishedAt: hoursAgo(1),
      views: 4820,
    },
    {
      title: 'Bihar Unveils New Agro-Processing & Textile Logistics Hub Plan Along Ganga Industrial Belt',
      slug: 'bihar-unveils-agro-processing-textile-logistics-hub-plan-ganga-belt',
      shortDescription:
        'Patna, Muzaffarpur, and Bhagalpur corridors receive dedicated cold-chain financing, freight connectivity upgrades, and single-window MSME clearances.',
      content: `<p>PATNA — The Bihar Industries Department has announced a focused expansion blueprint to build integrated agro-processing and textile logistics parks along the Patna–Begusarai–Bhagalpur corridor.</p>
<p>According to state planners, the parks will house modern maize and makhana grading facilities, solar-powered cold storage units, and plug-and-play apparel manufacturing sheds designed for local entrepreneurs and returning skilled workers.</p>
<h2>Regional Highlights</h2>
<p>In Muzaffarpur and Darbhanga, farmer producer organisations (FPOs) will receive direct testing lab access to meet national retail and export packaging standards. Meanwhile, Bhagalpur's traditional silk weavers are slated to gain upgraded dyeing effluent treatment infrastructure.</p>
<p>Industry representatives welcomed the single-window clearance timeline, emphasizing that reliable multimodal freight connectivity to eastern ports will improve price realization for Bihar's agricultural produce.</p>`,
      originalLanguage: 'en',
      translations: {
        hi: {
          title: 'बिहार ने गंगा औद्योगिक बेल्ट के साथ नए कृषि-प्रसंस्करण और टेक्सटाइल लॉजिस्टिक्स हब की घोषणा की',
          shortDescription:
            'पटना, मुजफ्फरपुर और भागलपुर कॉरिडोर को कोल्ड-चेन वित्तपोषण, माल ढुलाई संपर्क और सिंगल-विंडो एमएसएमई मंजूरी मिलेगी।',
          content: `<p>पटना — बिहार उद्योग विभाग ने पटना–बेगूसराय–भागलपुर कॉरिडोर के साथ एकीकृत कृषि-प्रसंस्करण और टेक्सटाइल लॉजिस्टिक्स पार्क विकसित करने की नई कार्ययोजना घोषित की है।</p>
<p>योजना के तहत मक्का और मखाना ग्रेडिंग सुविधाएं, सौर ऊर्जा संचालित कोल्ड स्टोरेज तथा स्थानीय उद्यमियों के लिए तैयार परिधान निर्माण इकाइयां स्थापित की जाएंगी।</p>
<h2>क्षेत्रीय लाभ</h2>
<p>मुजफ्फरपुर और दरभंगा में किसान उत्पादक संगठनों को गुणवत्ता परीक्षण प्रयोगशाला की सुविधा मिलेगी, जबकि भागलपुर के रेशम बुनकरों के लिए आधुनिक बुनियादी ढांचा तैयार किया जाएगा।</p>`,
          seoTitle: 'बिहार में कृषि-प्रसंस्करण और टेक्सटाइल हब योजना | Rozana Update',
          seoDescription: 'पटना, मुजफ्फरपुर और भागलपुर कॉरिडोर में नए औद्योगिक लॉजिस्टिक्स पार्क।',
          translationMethod: 'manual',
          translatedAt: hoursAgo(2),
        },
      },
      featuredImage: {
        url: '/images/covers/bihar.svg',
        caption: 'Industrial corridors in Bihar target agro-value addition and local employment.',
        alt: 'Bihar industrial corridor editorial graphic',
      },
      category: catMap.get('bihar'),
      authorName: 'Ananya Sinha',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Patna Desk',
      tags: ['Bihar', 'Patna', 'Industry', 'Agriculture', 'MSME'],
      status: 'published',
      isBreaking: true,
      isFeatured: true,
      isEditorsPick: false,
      publishedAt: hoursAgo(2),
      views: 3910,
    },
    {
      title: 'Sovereign AI Compute Mission Opens First Academic & Startup GPU Clusters in Bengaluru and Hyderabad',
      slug: 'sovereign-ai-compute-mission-opens-gpu-clusters-bengaluru-hyderabad',
      shortDescription:
        'Indian researchers, deep-tech startups, and regional language model teams gain subsidized access to high-density compute nodes.',
      content: `<p>BENGALURU — Under the national artificial intelligence compute initiative, the first phase of subsidized high-performance GPU clusters has opened applications for Indian universities, healthcare AI researchers, and early-stage startups.</p>
<p>The initial allocation prioritizes foundational models trained on Indian languages, agricultural advisory systems, and clinical diagnostic tools tailored to district hospital workflows.</p>
<h2>Supporting Vernacular Innovation</h2>
<p>Founders building speech-to-speech interfaces in Hindi, Bhojpuri, Maithili, Tamil, Telugu, and Marathi will receive dedicated compute credits and curated open datasets audited for privacy compliance.</p>
<p>Technology economists observe that lower compute barriers will help domestic teams compete on domain-specific enterprise software rather than relying exclusively on imported foundation APIs.</p>`,
      originalLanguage: 'en',
      translations: {
        hi: {
          title: 'बेंगलुरु और हैदराबाद में सॉवरेन AI कंप्यूट मिशन के पहले GPU क्लस्टर शुरू',
          shortDescription:
            'भारतीय शोधकर्ताओं, डीप-टेक स्टार्टअप्स और क्षेत्रीय भाषा मॉडल टीमों को रियायती कंप्यूट क्षमता मिलेगी।',
          content: `<p>बेंगलुरु — राष्ट्रीय आर्टिफिशियल इंटेलिजेंस कंप्यूट पहल के तहत भारतीय विश्वविद्यालयों, हेल्थकेयर शोधकर्ताओं और स्टार्टअप्स के लिए उच्च-क्षमता वाले GPU क्लस्टर के पहले चरण के आवेदन खुल गए हैं।</p>
<p>शुरुआती आवंटन में भारतीय भाषाओं पर आधारित मॉडल, कृषि सलाह प्रणाली और जिला अस्पतालों के लिए नैदानिक उपकरणों को प्राथमिकता दी जा रही है।</p>`,
          translationMethod: 'manual',
          translatedAt: hoursAgo(4),
        },
      },
      featuredImage: {
        url: '/images/covers/tech.svg',
        caption: 'Domestic compute access lowers costs for Indian language AI research.',
        alt: 'Technology and AI compute editorial illustration',
      },
      category: catMap.get('technology-ai'),
      authorName: 'Siddharth Kulkarni',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Tech Desk',
      tags: ['AI', 'IndiaAI', 'Startups', 'Bengaluru', 'DeepTech'],
      status: 'published',
      isBreaking: false,
      isFeatured: true,
      isEditorsPick: true,
      publishedAt: hoursAgo(4),
      views: 3450,
    },
    {
      title: 'RBI Keeps Repo Rate Steady, Highlights Strong Domestic Manufacturing & Services Momentum',
      slug: 'rbi-keeps-repo-rate-steady-highlights-domestic-manufacturing-momentum',
      shortDescription:
        'Monetary Policy Committee retains neutral stance while projecting resilient urban demand and moderating food price volatility.',
      content: `<p>MUMBAI — The Reserve Bank of India's Monetary Policy Committee voted to hold the benchmark repo rate unchanged at its bi-monthly review, signaling confidence in domestic growth drivers while staying vigilant on seasonal food prices.</p>
<p>Addressing the post-policy briefing, central bank officials pointed to steady capacity utilization in manufacturing, healthy bank balance sheets, and sustained capital expenditure in roads, railways, and renewable power.</p>
<p>Bond yields remained range-bound following the announcement, while banking and mid-cap industrial indices recorded measured gains during afternoon trade.</p>`,
      originalLanguage: 'en',
      translations: {
        hi: {
          title: 'आरबीआई ने रेपो दर को स्थिर रखा, घरेलू विनिर्माण और सेवा क्षेत्र की मजबूती पर जताया भरोसा',
          shortDescription:
            'मौद्रिक नीति समिति ने तटस्थ रुख बरकरार रखते हुए शहरी मांग में मजबूती और खाद्य मुद्रास्फीति में नरमी का अनुमान जताया।',
          content: `<p>मुंबई — भारतीय रिज़र्व बैंक की मौद्रिक नीति समिति ने अपनी द्विमासिक समीक्षा में प्रमुख रेपो दर को अपरिवर्तित रखने का निर्णय लिया है।</p>
<p>केंद्रीय बैंक के अधिकारियों ने विनिर्माण क्षेत्र में स्थिर क्षमता उपयोग, मजबूत बैंकिंग बैलेंस शीट और बुनियादी ढांचे में निरंतर पूंजीगत व्यय को विकास का प्रमुख आधार बताया।</p>`,
          translationMethod: 'manual',
          translatedAt: hoursAgo(5),
        },
      },
      featuredImage: {
        url: '/images/covers/business.svg',
        caption: 'Central bank emphasizes price stability alongside sustained credit growth.',
        alt: 'Business and RBI policy editorial illustration',
      },
      category: catMap.get('business'),
      authorName: 'Meera Deshmukh',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Markets Desk',
      tags: ['RBI', 'Economy', 'Banking', 'Markets', 'Inflation'],
      status: 'published',
      isBreaking: true,
      isFeatured: false,
      isEditorsPick: true,
      publishedAt: hoursAgo(5),
      views: 2980,
    },
    {
      title: 'Parliament Standing Committee Reviews Data Protection Rules & Digital News Sustainability',
      slug: 'parliament-standing-committee-reviews-data-protection-rules-digital-news',
      shortDescription:
        'Lawmakers examine algorithmic transparency, consent dashboards, and fair revenue frameworks for verified digital journalism.',
      content: `<p>NEW DELHI — A bipartisan Parliamentary Standing Committee convened consultations with legal scholars, consumer rights groups, and news publishers to review implementation timelines for upcoming digital data governance rules.</p>
<p>Members sought clarity on simplified consent notices for citizens, grievance redressal turnaround times, and safeguards protecting minors online without creating excessive friction for small publishers.</p>
<p>Newsroom associations also presented briefs on sustaining independent regional reporting in an era of automated search summaries.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/politics.svg',
        caption: 'Committee deliberations focus on citizen privacy and transparent digital standards.',
        alt: 'Indian politics and Parliament editorial graphic',
      },
      category: catMap.get('politics'),
      authorName: 'Vikramaditya Joshi',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Political Bureau',
      tags: ['Parliament', 'Policy', 'Digital Rights', 'New Delhi'],
      status: 'published',
      isBreaking: false,
      isFeatured: true,
      isEditorsPick: false,
      publishedAt: hoursAgo(7),
      views: 2410,
    },
    {
      title: 'UPSC & State PSC Calendar Update: Combined Civil Services Prelims Application Guidelines Issued',
      slug: 'upsc-state-psc-calendar-update-prelims-application-guidelines',
      shortDescription:
        'Aspirants advised to verify OTR profile records, category certificates, and centre preferences ahead of closing deadlines.',
      content: `<p>NEW DELHI — Public recruitment commissions have published updated candidate advisories covering One-Time Registration (OTR) verification, photo specification standards, and exam city allocation rules for the upcoming cycle.</p>
<p>Candidates preparing for UPSC, BPSC, and allied state administrative examinations are urged to cross-check educational document dates and avoid last-minute portal congestion.</p>
<h2>Checklist for Applicants</h2>
<ul>
<li>Verify Aadhaar or government photo ID matching application spelling.</li>
<li>Keep scanned academic transcripts and reservation certificates in prescribed PDF limits.</li>
<li>Download acknowledgement slips immediately after fee confirmation.</li>
</ul>`,
      originalLanguage: 'en',
      translations: {
        hi: {
          title: 'यूपीएससी और राज्य पीएससी परीक्षा कैलेंडर अपडेट: प्रारंभिक परीक्षा आवेदन दिशानिर्देश जारी',
          shortDescription:
            'अभ्यर्थियों को अंतिम तिथि से पहले ओटीआर प्रोफ़ाइल, श्रेणी प्रमाणपत्र और परीक्षा केंद्र प्राथमिकता जांचने की सलाह।',
          content: `<p>नई दिल्ली — लोक सेवा भर्ती आयोगों ने आगामी परीक्षा चक्र के लिए वन-टाइम रजिस्ट्रेशन (OTR) सत्यापन, फोटो मानकों और परीक्षा शहर आवंटन नियमों पर अद्यतन दिशानिर्देश जारी किए हैं।</p>
<p>यूपीएससी, बीपीएससी और अन्य राज्य प्रशासनिक परीक्षाओं की तैयारी कर रहे अभ्यर्थियों से समय रहते दस्तावेज़ जांचने का आग्रह किया गया है।</p>`,
          translationMethod: 'manual',
          translatedAt: hoursAgo(9),
        },
      },
      featuredImage: {
        url: '/images/covers/jobs.svg',
        caption: 'Verified recruitment timelines help aspirants plan preparation cleanly.',
        alt: 'Government jobs and UPSC exam editorial illustration',
      },
      category: catMap.get('government-jobs'),
      authorName: 'Prashant Tiwari',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Careers & Exams Desk',
      tags: ['UPSC', 'BPSC', 'Government Jobs', 'Sarkari Exam', 'Recruitment'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(9),
      views: 4120,
    },
    {
      title: 'IITs and Central Universities Expand Interdisciplinary Climate & Semiconductor Degrees',
      slug: 'iits-central-universities-expand-climate-semiconductor-degrees',
      shortDescription:
        'New undergraduate and M.Tech tracks combine chip design, battery chemistry, and urban climate resilience with industry internships.',
      content: `<p>CHENNAI — Leading engineering institutes and central universities are introducing modular undergraduate minors and specialized master's programmes in semiconductor packaging, grid-scale storage, and climate modelling for the upcoming academic session.</p>
<p>Academic deans stated that laboratory apprenticeships with domestic fabrication and clean-tech firms will carry full semester credits under updated curriculum flexibility norms.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/education.svg',
        caption: 'Universities align engineering curricula with emerging hardware and climate roles.',
        alt: 'Higher education editorial illustration',
      },
      category: catMap.get('education'),
      authorName: 'Dr. Kavita Nair',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Education Desk',
      tags: ['Education', 'IIT', 'Semiconductors', 'Universities'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: true,
      publishedAt: hoursAgo(11),
      views: 1960,
    },
    {
      title: 'India Clinches Thrilling Series Victory as Young Pace Attack Shines Under Lights',
      slug: 'india-clinches-thrilling-series-victory-young-pace-attack-shines',
      shortDescription:
        'Disciplined death-over bowling and a composed middle-order partnership seal a memorable win in front of a packed stadium.',
      content: `<p>AHMEDABAD — India sealed the bilateral white-ball series in emphatic fashion after defending a competitive total with clinical yorkers and sharp boundary fielding in the final five overs.</p>
<p>After a watchful powerplay on a surface offering early seam movement, the middle order rotated strike effortlessly before accelerating in the slog overs. The young fast-bowling unit then choked scoring options in the chase to trigger celebrations across the stands.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/sports.svg',
        caption: 'Disciplined bowling in the final overs turned the match decisively.',
        alt: 'Indian sports and cricket editorial illustration',
      },
      category: catMap.get('sports'),
      authorName: 'Arjun Malhotra',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Sports Desk',
      tags: ['Cricket', 'Team India', 'Sports', 'Series Win'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(13),
      views: 3320,
    },
    {
      title: 'ISRO Completes Key Cryogenic Propulsion Test Ahead of Next Deep-Space Orbit Mission',
      slug: 'isro-completes-key-cryogenic-propulsion-test-deep-space-mission',
      shortDescription:
        'Mahendragiri test stand validates sustained burn stability and restart precision for upcoming heavy-lift launch vehicles.',
      content: `<p>BENGALURU — Engineers at the Indian Space Research Organisation's Propulsion Complex in Mahendragiri successfully conducted a full-duration hot test of an upgraded cryogenic upper-stage engine configuration.</p>
<p>Telemetry confirmed nominal chamber pressure, thermal stability, and restart readiness—critical milestones for heavier communication satellites and future interplanetary payloads.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/science.svg',
        caption: 'Precision propulsion testing strengthens India heavy-lift launch capabilities.',
        alt: 'ISRO science and space mission illustration',
      },
      category: catMap.get('science'),
      authorName: 'Nandini Subramanian',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Science Desk',
      tags: ['ISRO', 'Space', 'Science', 'Cryogenic'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: true,
      publishedAt: hoursAgo(16),
      views: 2740,
    },
    {
      title: 'Global Clean Energy Summit: Emerging Economies Call for Faster Grid Financing',
      slug: 'global-clean-energy-summit-emerging-economies-grid-financing',
      shortDescription:
        'Ministers emphasize cross-border transmission links, battery supply resilience, and concessional capital for developing grids.',
      content: `<p>GENEVA — Energy delegates from over 40 countries concluded two days of ministerial talks calling for lower-cost green transition financing and accelerated grid modernization across Asia, Africa, and Latin America.</p>
<p>India's delegation highlighted rapid solar capacity additions alongside domestic pumped-hydro storage projects designed to balance evening peak loads.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/world.svg',
        caption: 'Multilateral energy dialogues focus on grid resilience and clean capital.',
        alt: 'World affairs and clean energy editorial illustration',
      },
      category: catMap.get('world'),
      authorName: 'Rohan Chatterjee',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update International Desk',
      tags: ['World', 'Clean Energy', 'Climate', 'Global Economy'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(20),
      views: 1580,
    },
    {
      title: 'CERT-In Issues Zero-Trust Cybersecurity & Smartphone Passkey Guidelines for Indian Enterprises',
      slug: 'cert-in-issues-zero-trust-cybersecurity-smartphone-passkey-guidelines',
      shortDescription:
        'Updated software security advisories outline phishing-resistant passkeys, encrypted backups, and patch timelines for mobile and cloud teams.',
      content: `<p>NEW DELHI — National cybersecurity advisories highlighted rapid adoption of hardware-backed passkeys and zero-trust identity controls across Indian banking apps, SaaS startups, and enterprise software platforms.</p>
<p>Security researchers recommend enabling automated OS updates on smartphones, rotating API credentials, and auditing third-party browser extensions regularly.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/tech.svg',
        caption: 'Passkey adoption strengthens mobile and enterprise cybersecurity.',
        alt: 'Cybersecurity and smartphone safety illustration',
      },
      category: catMap.get('technology-ai'),
      authorName: 'Siddharth Kulkarni',
      createdByAdmin: adminId,
      originalSource: 'ROZANA UPDATES Tech Desk',
      tags: ['Cybersecurity', 'Gadgets', 'Smartphones', 'Software', 'Tech Explainers'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(6),
      views: 2290,
    },
    {
      title: 'Indian Hockey & Badminton Squads Impress in International Tournament Warm-Ups',
      slug: 'indian-hockey-badminton-squads-impress-international-tournament',
      shortDescription:
        'Fast penalty-corner conversions in hockey and straight-game badminton wins build momentum ahead of continental qualifiers, alongside ISL football and ATP tennis action.',
      content: `<p>NEW DELHI — India's national hockey and badminton contingents posted commanding victories in overseas warm-up fixtures, showcasing disciplined midfield pressing and sharp net-play.</p>
<p>Meanwhile, domestic football fans tracked intense late-match fixtures across club leagues, while Indian doubles tennis pairs advanced cleanly through early tournament rounds.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/sports.svg',
        caption: 'Multi-sport Indian athletes prepare for major international tournaments.',
        alt: 'Hockey, badminton, football, and tennis coverage',
      },
      category: catMap.get('sports'),
      authorName: 'Arjun Malhotra',
      createdByAdmin: adminId,
      originalSource: 'ROZANA UPDATES Sports Desk',
      tags: ['Hockey', 'Badminton', 'Football', 'Tennis', 'Tournament Updates', 'Match Reports', 'Sports Analysis'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: true,
      publishedAt: hoursAgo(8),
      views: 2610,
    },
    {
      title: 'Global Trade Corridors: Asia-Europe Logistics & Maritime Digital Customs Pact Advances',
      slug: 'global-trade-corridors-asia-europe-logistics-digital-customs-pact',
      shortDescription:
        'International affairs ministers review paperless port manifests, cross-border payment links, and resilient manufacturing supply chains.',
      content: `<p>SINGAPORE — Trade and foreign affairs delegates from 28 nations endorsed interoperable digital customs manifests aimed at cutting container dwell times between South Asia, the Gulf, and European ports.</p>
<p>Economists project faster customs clearance will benefit electronics, pharmaceuticals, and agricultural exporters amid shifting global economic alignments.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/world.svg',
        caption: 'Digital customs frameworks streamline international commerce.',
        alt: 'World economy and international affairs illustration',
      },
      category: catMap.get('world'),
      authorName: 'Rohan Chatterjee',
      createdByAdmin: adminId,
      originalSource: 'ROZANA UPDATES International Desk',
      tags: ['World Politics', 'International Affairs', 'Global Business', 'World Economy', 'International Events'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(10),
      views: 1920,
    },
    {
      title: 'Preventive Cardiology Experts Urge Annual Metabolic Screening for Urban Professionals Over 30',
      slug: 'preventive-cardiology-experts-urge-annual-metabolic-screening',
      shortDescription:
        'Clinicians recommend early lipid, HbA1c, and sleep-health checks alongside 150 minutes of weekly brisk movement.',
      content: `<p>NEW DELHI — Leading cardiologists and public health researchers emphasized at a national preventive medicine symposium that early metabolic screening significantly reduces premature cardiovascular risk among working adults.</p>
<p>Doctors advised pairing balanced whole-grain diets and reduced ultra-processed sodium intake with regular walking and strength routines.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/health.svg',
        caption: 'Early screening and daily movement remain foundational to heart health.',
        alt: 'Public health editorial graphic',
      },
      category: catMap.get('health'),
      authorName: 'Dr. Shalini Verma',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Health Desk',
      tags: ['Health', 'Cardiology', 'Wellness', 'Preventive Care'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(24),
      views: 1840,
    },
    {
      title: 'Regional Indian Cinema Wins Acclaim at International Film Forum for Storytelling Craft',
      slug: 'regional-indian-cinema-wins-acclaim-international-film-forum',
      shortDescription:
        'Independent filmmakers from Bihar, Kerala, and Assam draw standing ovations for rooted screenplays and restorative sound design.',
      content: `<p>MUMBAI — Independent Indian features rooted in small-town life and regional languages earned major jury citations this week, underscoring growing global appetite for authentic local narratives.</p>
<p>Critics praised nuanced performances, naturalistic cinematography, and collaborative independent distribution models bringing regional cinema to wider audiences.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/entertainment.svg',
        caption: 'Independent regional filmmakers expand Indian cinema global footprint.',
        alt: 'Entertainment and cinema editorial illustration',
      },
      category: catMap.get('entertainment'),
      authorName: 'Tanya Kapoor',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Culture Desk',
      tags: ['Cinema', 'Entertainment', 'Regional Film', 'Culture'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(28),
      views: 1490,
    },
    {
      title: 'Slow Travel Across Mithila & Nalanda: Exploring Bihar Heritage Circuits This Season',
      slug: 'slow-travel-across-mithila-nalanda-bihar-heritage-circuits',
      shortDescription:
        'From ancient monastic ruins and Madhubani artist villages to riverside culinary trails, heritage tourism sees fresh civic upkeep.',
      content: `<p>NALANDA — Travellers seeking immersive cultural itineraries are increasingly exploring Bihar's archaeological and craft corridors, spanning the UNESCO-listed Nalanda Mahavihara, Rajgir hills, and Madhubani painting cooperatives.</p>
<p>Local homestays and museum guides report rising weekend footfall aided by improved highway links and curated heritage walks.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/lifestyle.svg',
        caption: 'Cultural heritage trails blend traditional arts with community-led hospitality.',
        alt: 'Lifestyle and heritage travel editorial graphic',
      },
      category: catMap.get('lifestyle'),
      authorName: 'Ananya Sinha',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Lifestyle Desk',
      tags: ['Travel', 'Heritage', 'Bihar', 'Culture', 'Lifestyle'],
      status: 'published',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      publishedAt: hoursAgo(32),
      views: 1210,
    },
    {
      title: 'Draft Policy Analysis: Urban Green Transit Corridors & Electric Bus Fleet Expansion',
      slug: 'draft-policy-analysis-urban-green-transit-corridors',
      shortDescription:
        'Editorial working draft examining Tier-2 city electric bus procurement, charging depots, and commuter pass integration.',
      content: `<p>Working editorial draft prepared for upcoming urban mobility feature. Verify state-wise fleet numbers with Ministry of Housing & Urban Affairs release before scheduling.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/india.svg',
        caption: 'Urban electric transit draft.',
        alt: 'Urban transit editorial illustration',
      },
      category: catMap.get('india'),
      authorName: 'Raghavendra Menon',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Bureau',
      tags: ['EV', 'Urban Transit', 'Draft'],
      status: 'draft',
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      views: 0,
    },
    {
      title: 'Scheduled Morning Briefing: Q3 Export Trends & Manufacturing PMI Outlook',
      slug: 'scheduled-morning-briefing-q3-export-trends-manufacturing-pmi',
      shortDescription:
        'Scheduled morning edition briefing reviewing engineering goods exports, electronics assembly, and logistics costs.',
      content: `<p>Scheduled briefing set for tomorrow morning edition. Covers engineering exports, electronics supply chains, and port turnaround metrics.</p>`,
      originalLanguage: 'en',
      featuredImage: {
        url: '/images/covers/business.svg',
        caption: 'Morning business briefing.',
        alt: 'Business outlook editorial graphic',
      },
      category: catMap.get('business'),
      authorName: 'Meera Deshmukh',
      createdByAdmin: adminId,
      originalSource: 'Rozana Update Markets Desk',
      tags: ['Exports', 'Manufacturing', 'Economy'],
      status: 'scheduled',
      scheduledFor: hoursAhead(18),
      isBreaking: false,
      isFeatured: false,
      isEditorsPick: false,
      views: 0,
    },
  ];
}

async function seedIfEmpty() {
  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log(`[Seed] Inserted ${DEFAULT_CATEGORIES.length} editorial categories.`);
  }

  const adminCount = await AdminAccount.countDocuments();
  let defaultAdmin = null;
  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@rozanaupdate.com').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'RozanaAdmin@2026';
    const name = process.env.ADMIN_NAME || 'Rozana Update Chief Editor';
    defaultAdmin = await AdminAccount.create({
      name,
      email,
      password,
      role: 'admin',
      designation: 'Editor-in-Chief',
    });
    console.log(`[Seed] Created default Admin account: ${email}`);
  } else {
    defaultAdmin = await AdminAccount.findOne().sort({ createdAt: 1 });
  }

  const articleCount = await NewsArticle.countDocuments();
  if (articleCount === 0) {
    const categories = await Category.find().lean();
    const catMap = new Map(categories.map((c) => [c.slug, c._id]));
    const starterArticles = buildStarterArticles(catMap, defaultAdmin?._id);
    const created = await NewsArticle.insertMany(starterArticles);

    const analyticsDocs = [];
    for (let i = 0; i < Math.min(created.length, 10); i += 1) {
      const art = created[i];
      if (art.status !== 'published') continue;
      for (let d = 0; d < 6; d += 1) {
        const dayStr = getIstDateString(new Date(Date.now() - d * 24 * 60 * 60 * 1000));
        analyticsDocs.push({
          article: art._id,
          category: art.category,
          date: dayStr,
          views: Math.max(40, Math.round((art.views || 500) / (d + 3))),
          shares: Math.max(2, Math.round(12 / (d + 1))),
          bookmarks: Math.max(3, Math.round(18 / (d + 1))),
        });
      }
    }
    if (analyticsDocs.length > 0) {
      await ArticleAnalytics.insertMany(analyticsDocs, { ordered: false }).catch(() => {});
    }

    console.log(`[Seed] Inserted ${created.length} starter Rozana Update articles.`);
  }

  const serviceCount = await ServiceCatalog.countDocuments();
  if (serviceCount === 0) {
    await ServiceCatalog.insertMany(DEFAULT_SERVICES);
    console.log(`[Seed] Inserted ${DEFAULT_SERVICES.length} Creative & Digital Services.`);
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDatabase();
      await seedIfEmpty();
      await disconnectDatabase();
      console.log('[Seed] Database seeding complete.');
      process.exit(0);
    } catch (error) {
      console.error('[Seed] Failed:', error);
      process.exit(1);
    }
  })();
}

module.exports = {
  seedIfEmpty,
  DEFAULT_CATEGORIES,
};
