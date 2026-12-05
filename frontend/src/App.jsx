import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import NewsSectionPage from './pages/NewsSectionPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import SearchPage from './pages/SearchPage';
import LiveWirePage from './pages/LiveWirePage';
import SavedStoriesPage from './pages/SavedStoriesPage';

const ServicesPage = lazy(() => import('./pages/services/ServicesPage'));
const ToolsPage = lazy(() => import('./pages/tools/ToolsPage'));

// Lazy-load Admin Dashboard chunks so public readers get fast initial page loads
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));
const AdminArticlesPage = lazy(() => import('./pages/admin/AdminArticlesPage'));
const AdminArticleEditorPage = lazy(() => import('./pages/admin/AdminArticleEditorPage'));
const AdminCommentsPage = lazy(() => import('./pages/admin/AdminCommentsPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminServicesPage = lazy(() => import('./pages/admin/AdminServicesPage'));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0B0F19] text-sm text-slate-500">
      Loading ROZANA UPDATES...
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Open-Access Public News Portal Routes (No Login Required) */}
                <Route path="/" element={<HomePage />} />
                <Route path="/national" element={<NewsSectionPage sectionKey="national" />} />
                <Route path="/international" element={<NewsSectionPage sectionKey="international" />} />
                <Route path="/tech" element={<NewsSectionPage sectionKey="tech" />} />
                <Route path="/sports" element={<NewsSectionPage sectionKey="sports" />} />
                <Route path="/category/:slug" element={<CategoryPage />} />
                <Route path="/article/:slug" element={<ArticleDetailPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/live-wire" element={<LiveWirePage />} />
                <Route path="/saved" element={<SavedStoriesPage />} />

                {/* Services & Interactive Digital/AI Tools */}
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:tool" element={<ServicesPage />} />
                <Route path="/tools" element={<ToolsPage />} />
                <Route path="/tools/:toolSlug" element={<ToolsPage />} />

                {/* Admin-Only Login & Protected Editorial Dashboard */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminAnalyticsPage />} />
                  <Route path="articles" element={<AdminArticlesPage />} />
                  <Route path="articles/new" element={<AdminArticleEditorPage />} />
                  <Route path="articles/:id/edit" element={<AdminArticleEditorPage />} />
                  <Route path="comments" element={<AdminCommentsPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="services" element={<AdminServicesPage />} />
                </Route>

                {/* Redirect any unknown route to open public homepage */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
