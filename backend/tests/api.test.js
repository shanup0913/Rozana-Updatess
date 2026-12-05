const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_user_secret_key_123456';
process.env.JWT_ADMIN_SECRET = 'test_admin_secret_key_123456';
process.env.ADMIN_EMAIL = 'admin@rozanaupdate.com';
process.env.ADMIN_PASSWORD = 'TestAdminPassword@2026';
process.env.SITE_URL = 'https://rozanaupdate.com';

const { connectDatabase, disconnectDatabase } = require('../src/config/db');
const { createApp } = require('../src/app');
const { seedIfEmpty } = require('../src/seeds/seedDatabase');
const { publishDueScheduledArticles } = require('../src/services/schedulerService');
const NewsArticle = require('../src/models/NewsArticle');

let app;
let adminToken;
let indiaCategoryId;
let createdArticleId;
let createdArticleSlug;

test.before(async () => {
  await connectDatabase();
  await seedIfEmpty();
  app = createApp();
});

test.after(async () => {
  await disconnectDatabase();
});

test('1. Health, Sitemap XML (rozanaupdate.com), and Robots.txt work', async () => {
  const health = await request(app).get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.service, 'Rozana Update API');

  const sitemap = await request(app).get('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.text, /https:\/\/rozanaupdate\.com/);

  const robots = await request(app).get('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.text, /Disallow: \/admin/);
});

test('2. Open-access homepage & 7-language localization work without login', async () => {
  const catRes = await request(app).get('/api/categories');
  assert.equal(catRes.status, 200);
  assert.ok(catRes.body.categories.length >= 14);
  const india = catRes.body.categories.find((c) => c.slug === 'india');
  assert.ok(india);
  indiaCategoryId = india._id;

  // English homepage
  const homeEn = await request(app).get('/api/articles/homepage?lang=en');
  assert.equal(homeEn.status, 200);
  assert.ok(homeEn.body.data.latestNews.length > 0);

  // Hindi homepage serves genuine Hindi translation where stored
  const homeHi = await request(app).get('/api/articles/homepage?lang=hi');
  assert.equal(homeHi.status, 200);
  const dpiHi = homeHi.body.data.latestNews.find(
    (a) => a.slug === 'india-accelerates-digital-public-infrastructure-corridor-across-18-states'
  );
  assert.ok(dpiHi);
  assert.equal(dpiHi.isTranslated, true);
  assert.equal(dpiHi.activeLanguage, 'hi');
  assert.match(dpiHi.title, /डिजिटल पब्लिक इन्फ्रास्ट्रक्चर/);

  // Tamil homepage without Tamil translation falls back honestly to original English
  const homeTa = await request(app).get('/api/articles/homepage?lang=ta');
  const dpiTa = homeTa.body.data.latestNews.find(
    (a) => a.slug === 'india-accelerates-digital-public-infrastructure-corridor-across-18-states'
  );
  assert.ok(dpiTa);
  assert.equal(dpiTa.translationAvailable, false);
  assert.equal(dpiTa.activeLanguage, 'en');
});

test('3. Admin-only authentication rejects unauthorized access and allows valid Admin login', async () => {
  const unauth = await request(app).get('/api/admin/articles');
  assert.equal(unauth.status, 401);

  const badLogin = await request(app)
    .post('/api/admin/auth/login')
    .send({ email: 'admin@rozanaupdate.com', password: 'wrong' });
  assert.equal(badLogin.status, 401);

  const login = await request(app)
    .post('/api/admin/auth/login')
    .send({ email: 'admin@rozanaupdate.com', password: 'TestAdminPassword@2026' });
  assert.equal(login.status, 200);
  assert.ok(login.body.token);
  adminToken = login.body.token;
});

test('4. Image upload stores PNG safely and returns accessible URL', async () => {
  const pngBytes = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
    'hex'
  );

  const uploadRes = await request(app)
    .post('/api/admin/upload')
    .set('Authorization', `Bearer ${adminToken}`)
    .attach('image', pngBytes, 'test-cover.png');

  assert.equal(uploadRes.status, 201);
  assert.match(uploadRes.body.image.url, /^\/uploads\/np-.*\.png$/);

  const fetchImg = await request(app).get(uploadRes.body.image.url);
  assert.equal(fetchImg.status, 200);
});

test('5. Admin publishes multilingual article (EN + HI + BN + UR) and multilingual search finds it', async () => {
  const createRes = await request(app)
    .post('/api/admin/articles')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Patna Metro Corridor Reaches Automated Testing Milestone',
      shortDescription:
        'Elevated and underground sections enter integrated signalling validation ahead of passenger trials.',
      content: '<p>PATNA — Metro rail engineers verified signalling relays across priority stations.</p>',
      originalLanguage: 'en',
      translations: {
        hi: {
          title: 'पटना मेट्रो कॉरिडोर ने स्वचालित परीक्षण का नया मील का पत्थर पार किया',
          shortDescription: 'यात्री ट्रायल से पहले सिग्नलिंग परीक्षण सफलतापूर्वक शुरू।',
          content: '<p>पटना — मेट्रो रेल इंजीनियरों ने प्रमुख स्टेशनों पर सिग्नलिंग प्रणाली का परीक्षण किया।</p>',
        },
        bn: {
          title: 'পাটনা মেট্রো করিডোর স্বয়ংক্রিয় পরীক্ষার মাইলফলক অর্জন করেছে',
          shortDescription: 'যাত্রী ট্রায়ালের আগে সিগন্যালিং পরীক্ষা শুরু হয়েছে।',
          content: '<p>পাটনা — মেট্রো রেল ইঞ্জিনিয়াররা প্রধান স্টেশনগুলিতে সিগন্যালিং পরীক্ষা করেছেন।</p>',
        },
        ur: {
          title: 'پٹنہ میٹرو کوریڈور نے خودکار جانچ کا اہم سنگ میل عبور کر لیا',
          shortDescription: 'مسافر ٹرائل سے قبل سگنلنگ کی جانچ کا آغاز ہو گیا ہے۔',
          content: '<p>پٹنہ — میٹرو ریل انجینئروں نے ترجیحی اسٹیشنوں پر سگنلنگ کی تصدیق کی۔</p>',
        },
      },
      category: indiaCategoryId,
      authorName: 'Ananya Sinha',
      originalSource: 'Rozana Update Patna Bureau',
      tags: 'Patna, Metro, Bihar, Infrastructure',
      status: 'published',
      isBreaking: true,
      isFeatured: true,
    });

  assert.equal(createRes.status, 201);
  createdArticleId = createRes.body.article._id;
  createdArticleSlug = createRes.body.article.slug;

  // Verify Hindi search locates the Hindi headline
  const searchHi = await request(app).get(
    `/api/articles?lang=hi&search=${encodeURIComponent('पटना मेट्रो')}`
  );
  assert.equal(searchHi.status, 200);
  const matched = searchHi.body.articles.find((a) => a.slug === createdArticleSlug);
  assert.ok(matched);
  assert.equal(matched.activeLanguage, 'hi');
  assert.deepEqual(matched.availableLanguages.sort(), ['bn', 'en', 'hi', 'ur']);

  // Verify Urdu article endpoint serves Urdu translation
  const detailUr = await request(app).get(`/api/articles/${createdArticleSlug}?lang=ur`);
  assert.equal(detailUr.status, 200);
  assert.equal(detailUr.body.article.activeLanguage, 'ur');
  assert.equal(detailUr.body.article.isTranslated, true);
});

test('6. Scheduled news stays hidden until due, then auto-publishes via scheduler', async () => {
  const futureDate = new Date(Date.now() + 3600 * 1000).toISOString();
  const schedRes = await request(app)
    .post('/api/admin/articles')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Scheduled Tomorrow Morning National Briefing',
      shortDescription: 'This report is scheduled for future release and must remain private until due.',
      content: '<p>Scheduled national dispatch content.</p>',
      category: indiaCategoryId,
      authorName: 'Desk Editor',
      status: 'scheduled',
      scheduledFor: futureDate,
    });

  assert.equal(schedRes.status, 201);
  const schedSlug = schedRes.body.article.slug;
  const schedId = schedRes.body.article._id;

  const beforeDue = await request(app).get(`/api/articles/${schedSlug}`);
  assert.equal(beforeDue.status, 404);

  await NewsArticle.updateOne({ _id: schedId }, { $set: { scheduledFor: new Date(Date.now() - 60000) } });
  const sweep = await publishDueScheduledArticles();
  assert.equal(sweep.publishedCount, 1);

  const afterDue = await request(app).get(`/api/articles/${schedSlug}`);
  assert.equal(afterDue.status, 200);
  assert.equal(afterDue.body.article.status, 'published');
});

test('7. Open-access visitor comments (no login required), admin moderation, and newsletter work', async () => {
  const postComment = await request(app)
    .post(`/api/articles/${createdArticleSlug}/comments`)
    .send({
      authorName: 'Rakesh Kumar',
      content: 'Very informative report from Patna!',
    });
  assert.equal(postComment.status, 201);
  const commentId = postComment.body.comment._id;
  assert.equal(postComment.body.comment.status, 'pending');

  const approveRes = await request(app)
    .patch(`/api/admin/comments/${commentId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'approved' });
  assert.equal(approveRes.status, 200);

  const publicComments = await request(app).get(`/api/articles/${createdArticleSlug}/comments`);
  assert.equal(publicComments.body.comments.length, 1);
  assert.equal(publicComments.body.comments[0].authorName, 'Rakesh Kumar');

  const newsSub = await request(app)
    .post('/api/newsletter/subscribe')
    .send({ email: 'subscriber@rozanaupdate.com', name: 'Rohan' });
  assert.equal(newsSub.status, 201);
});

test('8. Analytics, AI/Translation unconfigured handling, and Article Delete work', async () => {
  const analyticsRes = await request(app)
    .get('/api/admin/analytics')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(analyticsRes.status, 200);
  assert.ok(analyticsRes.body.analytics.summary.totalPublished > 0);

  // On-demand translation without API key returns honest 503 instead of fake translation
  const trAttempt = await request(app)
    .post(`/api/articles/${createdArticleSlug}/translate`)
    .send({ targetLang: 'ta' });
  assert.equal(trAttempt.status, 503);

  const liveNews = await request(app).get('/api/live-news');
  assert.equal(liveNews.status, 200);
  assert.equal(liveNews.body.configured, false);

  const delRes = await request(app)
    .delete(`/api/admin/articles/${createdArticleId}`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(delRes.status, 200);
});

test('9. National/International/Tech/Sports sections, Services & Requests, and Tools AI status work', async () => {
  for (const sec of ['national', 'international', 'tech', 'sports']) {
    const res = await request(app).get(`/api/articles?category=${sec}`);
    assert.equal(res.status, 200);
    assert.ok(res.body.articles.length > 0, `Expected articles in ${sec}`);
  }

  const svcList = await request(app).get('/api/services');
  assert.equal(svcList.status, 200);
  assert.equal(svcList.body.services.length, 4);

  const aiGuideSvc = await request(app).get('/api/services/proper-use-of-ai-tools');
  assert.equal(aiGuideSvc.status, 200);
  assert.ok(aiGuideSvc.body.service.guides.length >= 4);

  // Submit a client Service Request to MongoDB
  const reqSubmit = await request(app).post('/api/services/requests').send({
    name: 'Neha Verma',
    email: 'neha@example.com',
    phone: '+91 9876543210',
    serviceSlug: 'graphic-design',
    subService: 'YouTube thumbnails',
    projectDetails: 'Need 5 high-contrast YouTube thumbnails for our education channel.',
  });
  assert.equal(reqSubmit.status, 201);
  const reqId = reqSubmit.body.request.id;

  // Admin lists and updates request status
  const adminReqs = await request(app)
    .get('/api/admin/service-requests')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminReqs.status, 200);
  assert.ok(adminReqs.body.requests.some((r) => r._id === reqId));

  const patchReq = await request(app)
    .patch(`/api/admin/service-requests/${reqId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'contacted' });
  assert.equal(patchReq.status, 200);
  assert.equal(patchReq.body.request.status, 'contacted');

  // Public Tools AI status & honest 503 when unconfigured
  const toolsStatus = await request(app).get('/api/tools/ai-status');
  assert.equal(toolsStatus.status, 200);
  assert.equal(toolsStatus.body.configured, false);

  const aiToolAttempt = await request(app)
    .post('/api/tools/ai-run')
    .send({ tool: 'blog-title-generator', input: 'Digital India AI initiatives' });
  assert.equal(aiToolAttempt.status, 503);
});
