// Shared helpers: ids, passwords, settings, access checks, course/client serializers
const crypto = require('crypto');
const { Setting, Purchase, LoginAttempt } = require('./models');
const { SITE_URL } = require('./config');

const uid = () => crypto.randomBytes(8).toString('hex');
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || uid();
const nowIso = () => new Date().toISOString();

function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}
function checkPassword(pw, salt, hash) {
  if (!salt || !hash) return false;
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

// ---------- settings (stored in Mongo, admin panel values win over .env) ----------
// Load once per request with `const s = await getSettings()`, then pass `s` to the helpers below.
const getSettings = async () => (await Setting.findById('site').lean()) || {};
const setting = (s, key, envKey) => (s[key] ?? '') !== '' ? s[key] : (process.env[envKey] || '');
const rzpKey = s => setting(s, 'razorpayKeyId', 'RAZORPAY_KEY_ID');
const rzpSecret = s => setting(s, 'razorpayKeySecret', 'RAZORPAY_KEY_SECRET');
const rzpWebhookSecret = s => setting(s, 'razorpayWebhookSecret', 'RAZORPAY_WEBHOOK_SECRET');
const googleClientId = s => setting(s, 'googleClientId', 'GOOGLE_CLIENT_ID');
const brevoKey = s => setting(s, 'brevoApiKey', 'BREVO_API_KEY').trim();
// sender address for emails; default: no-reply@<website domain>
const brevoSender = s => setting(s, 'brevoSenderEmail', 'BREVO_SENDER_EMAIL').trim()
  || 'no-reply@' + new URL(SITE_URL).hostname.replace(/^www\./, '');
const paymentsLive = s => Boolean(rzpKey(s) && rzpSecret(s));
const paymentMode = s => (!paymentsLive(s) ? 'demo' : rzpKey(s).startsWith('rzp_live') ? 'live' : 'test');
const contactSettings = s => ({
  whatsapp: setting(s, 'whatsapp', 'WHATSAPP_NUMBER'),
  phone: setting(s, 'phone', 'CONTACT_PHONE'),
  email: setting(s, 'email', 'CONTACT_EMAIL'),
});

// ---------- brute-force protection, stored in Mongo: `max` failures per key → locked for `minutes` ----------
function rateLimiter(scope, max = 5, minutes = 15) {
  const id = key => scope + '|' + key;
  return {
    async blockedFor(key) {
      const f = await LoginAttempt.findOne({ key: id(key) }).lean();
      return f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 60000) : 0;
    },
    async fail(key) {
      const now = Date.now(), f = await LoginAttempt.findOne({ key: id(key) }).lean();
      const n = (f && f.until && f.until <= now ? 0 : (f?.count || 0)) + 1;
      await LoginAttempt.updateOne({ key: id(key) }, {
        $set: { count: n, until: n >= max ? now + minutes * 60000 : 0, expireAt: new Date(now + minutes * 60000) },
      }, { upsert: true });
    },
    async reset(key) { await LoginAttempt.deleteOne({ key: id(key) }); },
  };
}

// ---------- access ----------
// ids of the courses this visitor has bought (empty when logged out)
async function ownedCourseIds(req) {
  if (!req.session.userId) return new Set();
  const rows = await Purchase.find({ userId: req.session.userId }, { courseId: 1, _id: 0 }).lean();
  return new Set(rows.map(p => p.courseId));
}
const hasAccess = (req, course, owned) =>
  Boolean(req.session.isAdmin || Number(course.price) === 0 || owned.has(course.id));

// ---------- serializers ----------
function publicCourse(c, req, owned, full = false) {
  const access = hasAccess(req, c, owned);
  const out = {
    id: c.id, slug: c.slug, title: c.title, subtitle: c.subtitle, category: c.category, level: c.level,
    price: c.price, mrp: c.mrp, thumbnail: c.thumbnail, instructor: c.instructor, language: c.language,
    tags: c.tags || [], lessonCount: (c.lessons || []).length, owned: access,
  };
  if (full) {
    out.description = c.description;
    out.outcomes = c.outcomes || [];
    out.lessons = (c.lessons || []).map(l => {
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

// strip Mongo's internal _id from lean query results
const clean = d => { if (d) delete d._id; return d; };

// wrap async route handlers so errors reach the Express error handler
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = {
  uid, slugify, nowIso, hashPassword, checkPassword, safeEqual, parseList, isTrue,
  getSettings, rzpKey, rzpSecret, rzpWebhookSecret, googleClientId, brevoKey, brevoSender, paymentsLive, paymentMode, contactSettings, rateLimiter,
  ownedCourseIds, hasAccess, publicCourse, publicClient, sortClients, clean, wrap,
};
