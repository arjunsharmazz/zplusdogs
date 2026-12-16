// Central configuration – reads .env once
const path = require('path');

const ROOT = path.join(__dirname, '..');
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch { /* no .env file */ }

const env = process.env;

// Database name: MONGODB_DB wins, then the name inside the URI (…mongodb.net/zedplus?…), else "zedplus"
const MONGODB_URI = (env.MONGODB_URI || '').trim();
const uriDb = (MONGODB_URI.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/) || [])[1];

module.exports = {
  ROOT,
  MONGODB_URI,
  MONGODB_DB: (env.MONGODB_DB || '').trim() || (uriDb ? decodeURIComponent(uriDb) : 'zedplus'),
  PORT: Number(env.PORT) || 5000,
  // public address of the website (used in sitemap.xml / robots.txt), without a trailing slash
  SITE_URL: (env.SITE_URL || 'https://www.zedpluskennel.com').trim().replace(/\/+$/, ''),
  PROD: env.NODE_ENV === 'production',
  SESSION_SECRET: env.SESSION_SECRET || '',
  // comma separated list of allowed browser origins (only needed when the frontend runs on another domain)
  CORS_ORIGINS: (env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  ADMIN_EMAIL: (env.ADMIN_EMAIL || '').toLowerCase(),
  ADMIN_PASSWORD: env.ADMIN_PASSWORD || '',
  // Preferred: ADMIN_PASSWORD_HASH="salt:hash" (made with `npm run set-admin`)
  ADMIN_PASSWORD_HASH: env.ADMIN_PASSWORD_HASH || '',
  DATA_DIR: path.join(ROOT, 'data'),
  UPLOAD_DIR: path.join(ROOT, 'uploads'),
  FRONTEND_DIST: path.join(ROOT, '..', 'frontend', 'dist'),
};
