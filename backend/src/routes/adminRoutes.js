const express = require('express');
const {
  loginAdmin,
  logoutAdmin,
  getCurrentAdmin,
  listAdminAccounts,
  createAdminAccount,
} = require('../controllers/authController');
const {
  listAdminArticles,
  getAdminArticleById,
  createAdminArticle,
  updateAdminArticle,
  updateArticleStatus,
  deleteAdminArticle,
  uploadImageHandler,
} = require('../controllers/articleController');
const {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const {
  listAdminComments,
  moderateComment,
  deleteComment,
  listNewsletterSubscribers,
} = require('../controllers/userFeaturesController');
const { getAnalyticsOverview } = require('../controllers/analyticsController');
const {
  getAiAssistantStatus,
  runAiAssistant,
  translateAdminArticle,
  triggerScheduledPublish,
} = require('../controllers/integrationsController');
const {
  listAdminServices,
  updateAdminService,
  listAdminServiceRequests,
  updateAdminServiceRequest,
  deleteAdminServiceRequest,
} = require('../controllers/servicesController');
const { protectAdmin, requireAdminRole } = require('../middleware/auth');
const { authLimiter, aiLimiter } = require('../middleware/rateLimiters');
const { uploadImage } = require('../middleware/upload');
const { loginValidation, articleValidation } = require('../middleware/validators');

const router = express.Router();

// Admin Auth
router.post('/auth/login', authLimiter, loginValidation, loginAdmin);
router.post('/auth/logout', logoutAdmin);
router.get('/auth/me', protectAdmin, getCurrentAdmin);
router.get('/auth/accounts', protectAdmin, requireAdminRole('admin'), listAdminAccounts);
router.post('/auth/accounts', protectAdmin, requireAdminRole('admin'), createAdminAccount);

// News Articles CRUD & Publishing
router.get('/articles', protectAdmin, listAdminArticles);
router.get('/articles/:id', protectAdmin, getAdminArticleById);
router.post('/articles', protectAdmin, articleValidation, createAdminArticle);
router.put('/articles/:id', protectAdmin, updateAdminArticle);
router.patch('/articles/:id/status', protectAdmin, updateArticleStatus);
router.delete('/articles/:id', protectAdmin, requireAdminRole('admin', 'editor'), deleteAdminArticle);

// Image Upload
router.post('/upload', protectAdmin, uploadImage.single('image'), uploadImageHandler);

// Categories
router.get('/categories', protectAdmin, getAdminCategories);
router.post('/categories', protectAdmin, createCategory);
router.put('/categories/:id', protectAdmin, updateCategory);
router.delete('/categories/:id', protectAdmin, requireAdminRole('admin'), deleteCategory);

// Comments Moderation
router.get('/comments', protectAdmin, listAdminComments);
router.patch('/comments/:id', protectAdmin, moderateComment);
router.delete('/comments/:id', protectAdmin, deleteComment);

// Newsletter Subscribers
router.get('/newsletter', protectAdmin, listNewsletterSubscribers);

// Analytics Dashboard
router.get('/analytics', protectAdmin, getAnalyticsOverview);

// AI Writing Assistant & Multilingual Translation
router.get('/ai/status', protectAdmin, getAiAssistantStatus);
router.post('/ai/assist', protectAdmin, aiLimiter, runAiAssistant);
router.post('/ai/translate-article', protectAdmin, aiLimiter, translateAdminArticle);

// Manual / Admin Trigger for Scheduled Articles
router.post('/scheduler/run', protectAdmin, triggerScheduledPublish);

// Services Catalog & Client Requests Management
router.get('/services', protectAdmin, listAdminServices);
router.put('/services/:id', protectAdmin, updateAdminService);
router.get('/service-requests', protectAdmin, listAdminServiceRequests);
router.patch('/service-requests/:id', protectAdmin, updateAdminServiceRequest);
router.delete('/service-requests/:id', protectAdmin, deleteAdminServiceRequest);

module.exports = router;
