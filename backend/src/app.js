const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const { apiLimiter } = require('./middleware/rateLimiters');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { UPLOADS_DIR } = require('./services/imageUploadService');

const authRoutes = require('./routes/authRoutes');
const articleRoutes = require('./routes/articleRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const seoRoutes = require('./routes/seoRoutes');
const servicesRoutes = require('./routes/servicesRoutes');
const toolsRoutes = require('./routes/toolsRoutes');

function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:', 'http:'],
          connectSrc: ["'self'", 'https:', 'http:'],
          upgradeInsecureRequests: null,
        },
      },
    })
  );

  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .concat(process.env.SITE_URL ? [process.env.SITE_URL] : [])
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const selfOrigin = `${req.protocol}://${req.get('host')}`;
      if (
        !origin ||
        origin === selfOrigin ||
        allowedOrigins.includes(origin) ||
        process.env.NODE_ENV !== 'production'
      ) {
        return callback(null, { origin: true, credentials: true });
      }
      const err = new Error('Not allowed by CORS');
      err.statusCode = 403;
      return callback(err);
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  // Serve locally uploaded article images
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'Rozana Update API',
      timestamp: new Date().toISOString(),
    });
  });

  // SEO endpoints (sitemap.xml & robots.txt)
  app.use('/', seoRoutes);

  // Rate-limited API routes
  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/articles', articleRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/services', servicesRoutes);
  app.use('/api/tools', toolsRoutes);
  app.use('/api', integrationRoutes);

  // Serve built frontend in production when dist exists
  const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      return res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
