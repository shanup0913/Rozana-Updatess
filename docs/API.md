# Rozana Update API Documentation

Official Domain: `https://rozanaupdate.com`
Base URL: `http://localhost:5000/api`

---

## 1. Public Open-Access Endpoints (No Login Required)

### `GET /api/health`
Health check endpoint returning `{ success: true, service: "Rozana Update API" }`.

### `GET /api/categories`
Returns all active news categories ordered by navigation priority.

### `GET /api/articles/homepage?lang=en`
Supports `lang` in `en | hi | bn | ur | mr | ta | te`.
Returns localized `breakingNews`, `featured`, `latestNews`, `trendingNews`, `editorsPicks`, `mostRead`, and `categorySections`.

### `GET /api/articles?lang=en`
Query parameters:
- `lang`: Language code (`en`, `hi`, `bn`, `ur`, `mr`, `ta`, `te`)
- `category`: Category slug (`india`, `bihar`, `breaking-news`, `politics`, etc.)
- `search`: Multilingual keyword search across base fields and stored translations
- `tag`: Topic tag
- `sort`: `latest` or `popular`
- `page`, `limit`

### `GET /api/articles/:slug?lang=en`
Returns localized published article, `availableLanguages`, `missingLanguages`, `translationAvailable`, `originalLanguage`, `activeLanguage`, `relatedArticles`, and view count increment.

### `POST /api/articles/:slug/translate`
Body: `{ "targetLang": "hi" }`.
Returns cached DB translation if present, or translates via backend AI/Translation API, stores in MongoDB for future visitors, and returns the localized article.

### `GET /api/articles/:slug/comments` & `POST /api/articles/:slug/comments`
Public visitors can read approved comments and submit moderated comments with `{ "authorName", "content" }` without registering.

### `POST /api/newsletter/subscribe`
Body: `{ "email", "name" }`.

### `GET /api/live-news`
Query: `scope` (`india` | `world`), `category`, `limit`.

---

## 2. Admin-Only Endpoints (`Authorization: Bearer <admin_token>`)

- `POST /api/admin/auth/login` (`{ email, password }`)
- `POST /api/admin/auth/logout` & `GET /api/admin/auth/me`
- `GET /api/admin/articles` (includes `availableLanguages` and `missingLanguages`)
- `GET /api/admin/articles/:id`, `POST /api/admin/articles`, `PUT /api/admin/articles/:id`, `PATCH /api/admin/articles/:id/status`, `DELETE /api/admin/articles/:id`
- `POST /api/admin/upload` (`image` multipart file)
- `GET /api/admin/analytics`
- `GET /api/admin/ai/status`, `POST /api/admin/ai/assist`, `POST /api/admin/ai/translate-article`
- `GET /api/admin/comments`, `PATCH /api/admin/comments/:id`, `DELETE /api/admin/comments/:id`
- `GET /api/admin/categories`, `POST /api/admin/categories`, `PUT /api/admin/categories/:id`, `DELETE /api/admin/categories/:id`
- `GET /api/admin/newsletter`
- `POST /api/cron/publish-scheduled`

---

## 3. SEO Endpoints
- `GET /sitemap.xml`
- `GET /robots.txt`
