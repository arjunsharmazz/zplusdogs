// Express app: middleware, API routes, uploads, and (in production) the built React app
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const cors = require('cors');
const { PROD, SESSION_SECRET, CORS_ORIGINS, UPLOAD_DIR, FRONTEND_DIST, MONGODB_DB, SITE_URL } = require('./config');
const { mongoose, ready, dbReady, bucket } = require('./db');
const { Course } = require('./models');
const { wrap } = require('./utils');

const app = express();
app.disable('x-powered-by');
// Live: browser → Vercel (rewrites /api) → Render's proxy → this app = 2 proxies, so the visitor's real IP
// (used for the wrong-password lock) is 2 hops back. Override with TRUST_PROXY if the hosting changes.
if (PROD) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 2);

// Only needed when the React app is hosted on a different domain than this API
if (CORS_ORIGINS.length) app.use(cors({ origin: CORS_ORIGINS, credentials: true }));

// every API / upload request waits for MongoDB to be connected
app.use(['/api', '/uploads'], dbReady);

// Razorpay webhook needs the raw body for signature checks, so it is registered before express.json()
app.post('/api/checkout/webhook', express.raw({ type: '*/*', limit: '1mb' }), wrap(require('./routes/checkout').webhook));
app.use(express.json({ limit: '1mb' }));

// login sessions are stored in MongoDB (collection "sessions"), so they survive restarts and work on several servers
const SESSION_DAYS = 30;
// keeps retrying until MongoDB is reachable (a failed first connect must not break sessions for good)
const clientPromise = (async () => {
  for (;;) {
    try { await ready(); return mongoose.connection.getClient(); }
    catch { await new Promise(r => setTimeout(r, 5000).unref()); }
  }
})();
app.use(['/api'], session({
  secret: SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    clientPromise,
    dbName: MONGODB_DB,
    collectionName: 'sessions',
    ttl: SESSION_DAYS * 24 * 60 * 60,
    touchAfter: 24 * 60 * 60,
  }),
  cookie: { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 1000 * 60 * 60 * 24 * SESSION_DAYS },
}));

// uploaded thumbnails / client photos, streamed from MongoDB GridFS
app.get('/uploads/:name', wrap(async (req, res, next) => {
  const name = req.params.name;
  if (!/^[\w.-]+$/.test(name)) return next();
  const file = await bucket().find({ filename: name }).sort({ uploadDate: -1 }).limit(1).next();
  if (!file) return next();
  const etag = '"' + file._id + '"';
  if (req.get('if-none-match') === etag) return res.status(304).end();
  res.set({
    'Content-Type': file.metadata?.contentType || 'application/octet-stream',
    'Content-Length': file.length,
    'Cache-Control': 'public, max-age=604800',
    ETag: etag,
  });
  bucket().openDownloadStream(file._id).on('error', next).pipe(res);
}));
// fallback for any old image still on disk
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

// API
app.get('/api/health', (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'down' }));
app.use('/api', require('./routes/public'));
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/checkout'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// SEO: robots.txt + sitemap.xml (public pages + every published course), using SITE_URL
app.get('/robots.txt', (req, res) => res.type('text/plain').send(
  `User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /my-courses\nDisallow: /login\n\nSitemap: ${SITE_URL}/sitemap.xml\n`));
app.get('/sitemap.xml', dbReady, wrap(async (req, res) => {
  const courses = await Course.find({ published: true }, { slug: 1, createdAt: 1, updatedAt: 1 }).sort({ createdAt: -1 }).lean();
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const url = (p, d) => `  <url><loc>${esc(SITE_URL + p)}</loc>${d ? `<lastmod>${new Date(d).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`;
  const pages = ['/', '/about', '/breeding', '/training', '/courses', '/clients', '/contact', '/privacy', '/terms'];
  res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + [...pages.map(p => url(p)), ...courses.map(c => url('/courses/' + encodeURIComponent(c.slug), c.updatedAt || c.createdAt))].join('\n')
    + '\n</urlset>\n');
}));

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
