# ROZANA UPDATES — All India Multilingual Digital News Portal

**Tagline:** *Get Update, Before the date!*
**Official Domain:** [https://rozanaupdate.com](https://rozanaupdate.com)

ROZANA UPDATES is an open-access, full-stack multilingual Indian digital news portal and citizen utility platform (including **Image Resizer**, **PDF Generator**, and **PDF Resizer**) built with **React**, **Tailwind CSS**, **i18next**, **Node.js**, **Express.js**, and **MongoDB**.

---

## Core Principles & Features

1. **Open Access for All Visitors (No Compulsory Login):**
   - Anyone can read all published news, browse all 15 categories, search news, post moderated comments, and save bookmarks/reading history without registering or logging in.
   - Zero compulsory login popups or gated reader flows.
2. **Admin-Only Secure Login (`/admin/login`):**
   - Separate role-based JWT authentication for authorized editors/admins only. No public admin registration.
   - Full CRUD for news, image uploads, breaking news ticker, scheduled publishing, category management, comment moderation, and analytics.
3. **7-Language Support (`i18next` + Database Translations):**
   - **English (`en`)**, **Hindi (`hi` — हिन्दी)**, **Bengali (`bn` — বাংলা)**, **Urdu (`ur` — اردو, with RTL layout)**, **Marathi (`mr` — मराठी)**, **Tamil (`ta` — தமிழ்)**, and **Telugu (`te` — తెలుగు)**.
   - Visible language selector in desktop and mobile headers remembers visitor preference.
   - Translates navigation, category names, buttons, menus, search, headlines, descriptions, and article bodies whenever stored translations exist.
   - Never displays fake translations: if a translation is unavailable, clearly shows the original language badge and an on-demand translation button powered by the backend AI/Translation API (and caches translations in MongoDB).
4. **Admin 7-Language Manager:**
   - Write articles in English, Hindi, or any supported language.
   - Language tabs in the Admin Editor show `Original`, `Ready`, and `Missing` status for all 7 languages.
   - Edit individual translations manually, auto-translate via backend AI/Translation API, preview any language edition (including RTL for Urdu), and publish multilingual articles.
5. **Scheduled Publishing, AI Assistant, Live News API & Analytics:**
   - `node-cron` scheduler + `POST /api/cron/publish-scheduled` webhook.
   - Live GNews / NewsAPI wire clearly separated from Rozana Update original journalism.
   - Recharts analytics dashboard for daily views, category performance, and monthly publishing volume.

---

## Setup & Installation

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Edit `backend/.env` with your `MONGODB_URI`, `JWT_SECRET`, `JWT_ADMIN_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optional `CLOUDINARY_*`, `GEMINI_API_KEY` / `OPENAI_API_KEY`, and `GNEWS_API_KEY` / `NEWSAPI_KEY`.

### 3. Seed & Run
```bash
npm run seed
npm run dev:backend
npm run dev:frontend
```

### 4. Run Tests
```bash
npm test
```
