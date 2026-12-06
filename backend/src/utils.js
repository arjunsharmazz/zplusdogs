// Shared helpers: ids, passwords, settings, course/client serializers
const crypto = require('crypto');
const { db } = require('./db');

const uid = () => crypto.randomBytes(8).toString('hex');
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || uid();
const nowIso = () => new Date().toISOString();

function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}
function checkPassword(pw, salt, hash) {
  const a = Buffer.from(crypto.scryptSync(pw, salt, 64).toString('hex'));
  const b = Buffer.from(String(hash));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function parseList(v, max = 20) {
  let arr = v;
  if (typeof v === 'string') { try { arr = JSON.parse(v); } catch { arr = v.split(','); } }
  return (Array.isArray(arr) ? arr : []).map(s => String(s).trim()).filter(Boolean).slice(0, max);
}
const isTrue = v => v === 'true' || v === true;

// ---------- settings (admin panel values win over .env) ----------
const setting = (key, envKey) => (db.settings[key] ?? '') !== '' ? db.settings[key] : (process.env[envKey] || '');
const rzpKey = () => setting('razorpayKeyId', 'RAZORPAY_KEY_ID');
const rzpSecret = () => setting('razorpayKeySecret', 'RAZORPAY_KEY_SECRET');
const rzpWebhookSecret = () => setting('razorpayWebhookSecret', 'RAZORPAY_WEBHOOK_SECRET');
const googleClientId = () => setting('googleClientId', 'GOOGLE_CLIENT_ID');
const paymentsLive = () => Boolean(rzpKey() && rzpSecret());
const paymentMode = () => (!paymentsLive() ? 'demo' : rzpKey().startsWith('rzp_live') ? 'live' : 'test');
const contactSettings = () => ({
  whatsapp: setting('whatsapp', 'WHATSAPP_NUMBER'),
  phone: setting('phone', 'CONTACT_PHONE'),
  email: setting('email', 'CONTACT_EMAIL'),
});

// ---------- brute-force protection: `max` failures per key → locked for `minutes` ----------
function rateLimiter(max = 5, minutes = 15) {
  const fails = new Map();
  return {
    blockedFor(key) {
      const f = fails.get(key);
      return f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 60000) : 0;
    },
    fail(key) {
      const now = Date.now(), f = fails.get(key);
      const n = (f && f.until && f.until <= now ? 0 : (f?.count || 0)) + 1;
      fails.set(key, { count: n, until: n >= max ? now + minutes * 60000 : 0 });
    },
    reset(key) { fails.delete(key); },
  };
}

// ---------- access + serializers ----------
const userById = id => db.users.find(u => u.id === id);
const hasAccess = (req, course) =>
  req.session.isAdmin || Number(course.price) === 0 ||
  Boolean(req.session.userId && db.purchases.some(p => p.userId === req.session.userId && p.courseId === course.id));

function publicCourse(c, req, full = false) {
  const access = hasAccess(req, c);
  const out = {
    id: c.id, slug: c.slug, title: c.title, subtitle: c.subtitle, category: c.category, level: c.level,
    price: c.price, mrp: c.mrp, thumbnail: c.thumbnail, instructor: c.instructor, language: c.language,
    tags: c.tags || [], lessonCount: c.lessons.length, owned: Boolean(access),
  };
  if (full) {
    out.description = c.description;
    out.outcomes = c.outcomes || [];
    out.lessons = c.lessons.map(l => {
      const free = Boolean(l.free); // admin can mark a lesson as a free preview; all others are locked until purchase
      const unlocked = free || access;
      // the video link is only sent once the lesson is unlocked
      return {
        id: l.id, title: l.title, duration: l.duration, summary: l.summary, free, locked: !unlocked,
        playMode: l.playMode === 'youtube' ? 'youtube' : 'embed', videoUrl: unlocked ? l.videoUrl : null,
      };
    });
  }
  return out;
}

const publicClient = c => ({
  id: c.id, name: c.name, designation: c.designation, photo: c.photo, breed: c.breed,
  service: c.service, testimonial: c.testimonial, featured: Boolean(c.featured),
});
const sortClients = list => list.slice().sort((a, b) => (b.featured - a.featured) || ((a.order ?? 999) - (b.order ?? 999)));

module.exports = {
  uid, slugify, nowIso, hashPassword, checkPassword, safeEqual, parseList, isTrue,
  setting, rzpKey, rzpSecret, rzpWebhookSecret, googleClientId, paymentsLive, paymentMode, contactSettings, rateLimiter,
  userById, hasAccess, publicCourse, publicClient, sortClients,
};
