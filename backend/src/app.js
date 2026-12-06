// Express app: middleware, API routes, uploads, and (in production) the built React app
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const { PROD, SESSION_SECRET, CORS_ORIGINS, UPLOAD_DIR, FRONTEND_DIST } = require('./config');

const app = express();
app.disable('x-powered-by');
if (PROD) app.set('trust proxy', 1); // behind HTTPS proxy (Nginx, Render, Hostinger…)

// Only needed when the React app is hosted on a different domain than this API
if (CORS_ORIGINS.length) app.use(cors({ origin: CORS_ORIGINS, credentials: true }));

// Razorpay webhook needs the raw body for signature checks, so it is registered before express.json()
app.post('/api/checkout/webhook', express.raw({ type: '*/*', limit: '1mb' }), require('./routes/checkout').webhook);
app.use(express.json({ limit: '1mb' }));
app.use(session({
  secret: SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 1000 * 60 * 60 * 24 * 30 },
}));

// uploaded thumbnails / client photos
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

// API
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api', require('./routes/public'));
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/checkout'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Production: serve the built React app (frontend/dist) with SPA fallback
if (fs.existsSync(path.join(FRONTEND_DIST, 'index.html'))) {
  app.use(express.static(FRONTEND_DIST, { index: false, maxAge: '1h' }));
  app.get('*', (req, res) => res.sendFile(path.join(FRONTEND_DIST, 'index.html')));
}

// errors
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  res.status(err.status || 500).json({
    error: err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 6 MB).' : 'Something went wrong.',
  });
});
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

module.exports = app;
