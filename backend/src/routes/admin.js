// Admin API (one admin account from .env). 5 wrong logins from one IP = locked for 15 minutes.
const router = require('express').Router();
const { db, save } = require('../db');
const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_PASSWORD_HASH } = require('../config');
const { requireAdmin, upload } = require('../middleware');
const {
  uid, slugify, nowIso, checkPassword, safeEqual, parseList, isTrue,
  rzpKey, rzpSecret, rzpWebhookSecret, googleClientId, paymentsLive, paymentMode, contactSettings, userById, sortClients,
} = require('../utils');

// ---------- login ----------
const loginFails = new Map();
function adminPasswordOk(pw) {
  if (ADMIN_PASSWORD_HASH) {
    const [salt, hash] = ADMIN_PASSWORD_HASH.split(':');
    return Boolean(salt && hash) && checkPassword(pw, salt, hash);
  }
  return safeEqual(pw, ADMIN_PASSWORD);
}

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!ADMIN_EMAIL || (!ADMIN_PASSWORD && !ADMIN_PASSWORD_HASH))
    return res.status(500).json({ error: 'Admin login is not set up. Run: npm run set-admin' });
  const ip = req.ip, now = Date.now(), f = loginFails.get(ip);
  if (f && f.until > now)
    return res.status(429).json({ error: `Too many wrong attempts. Try again in ${Math.ceil((f.until - now) / 60000)} minutes.` });
  const okEmail = safeEqual(String(email || '').trim().toLowerCase(), ADMIN_EMAIL);
  const okPass = adminPasswordOk(String(password || ''));
  if (!okEmail || !okPass) {
    const n = (f && f.until && f.until <= now ? 0 : (f?.count || 0)) + 1;
    loginFails.set(ip, { count: n, until: n >= 5 ? now + 15 * 60000 : 0 });
    return res.status(401).json({ error: 'Incorrect admin email or password.' });
  }
  loginFails.delete(ip);
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: 'Login failed, please try again.' });
    req.session.isAdmin = true;
    res.json({ ok: true });
  });
});
router.post('/logout', (req, res) => { req.session.isAdmin = false; res.json({ ok: true }); });
router.get('/me', (req, res) => res.json({
  isAdmin: Boolean(req.session.isAdmin), paymentsLive: paymentsLive(), paymentMode: paymentMode(),
}));

// everything below needs an admin session
router.use(requireAdmin);

router.get('/stats', (req, res) => {
  const paid = db.purchases.filter(p => p.method !== 'demo');
  res.json({
    courses: db.courses.length, published: db.courses.filter(c => c.published).length,
    students: db.users.length, sales: db.purchases.length, clients: db.clients.length,
    revenue: paid.reduce((s, p) => s + Number(p.amount || 0), 0),
    unreadEnquiries: db.enquiries.filter(e => !e.read).length,
  });
});

// ---------- courses ----------
router.get('/courses', (req, res) => res.json(db.courses.map(c => ({
  ...c, sales: db.purchases.filter(p => p.courseId === c.id).length,
}))));

function courseFromBody(body, existing = {}) {
  let lessons = [];
  try { lessons = JSON.parse(body.lessons || '[]'); } catch { /* ignore */ }
  return {
    ...existing,
    title: String(body.title || '').trim().slice(0, 140),
    subtitle: String(body.subtitle || '').slice(0, 240),
    category: String(body.category || 'Dog Training').slice(0, 60),
    level: String(body.level || 'Beginner').slice(0, 40),
    language: String(body.language || 'Hindi / English').slice(0, 40),
    instructor: String(body.instructor || 'Arun Kumar').slice(0, 80),
    price: Math.max(0, Number(body.price) || 0),
    mrp: Math.max(0, Number(body.mrp) || 0),
    description: String(body.description || '').slice(0, 8000),
    published: isTrue(body.published),
    tags: parseList(body.tags, 15).map(t => t.slice(0, 40)),
    outcomes: parseList(body.outcomes, 20),
    lessons: (Array.isArray(lessons) ? lessons : []).filter(l => l && l.title).map(l => ({
      id: l.id || uid(), title: String(l.title).slice(0, 160), duration: String(l.duration || '').slice(0, 20),
      summary: String(l.summary || '').slice(0, 600), videoUrl: String(l.videoUrl || '').trim().slice(0, 500),
      playMode: l.playMode === 'youtube' ? 'youtube' : 'embed',
      free: isTrue(l.free), // free preview; every other lesson stays locked until the course is bought
    })),
  };
}

router.post('/courses', upload.single('thumbnail'), (req, res) => {
  const c = courseFromBody(req.body, { id: uid(), createdAt: nowIso() });
  if (!c.title) return res.status(400).json({ error: 'Title is required.' });
  let slug = slugify(c.title);
  while (db.courses.some(x => x.slug === slug)) slug += '-' + uid().slice(0, 4);
  c.slug = slug;
  c.thumbnail = req.file ? '/uploads/' + req.file.filename : (req.body.thumbnailUrl || '/img/gsd-sit.jpg');
  db.courses.unshift(c); save();
  res.json(c);
});

router.put('/courses/:id', upload.single('thumbnail'), (req, res) => {
  const i = db.courses.findIndex(c => c.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Course not found' });
  const c = courseFromBody(req.body, db.courses[i]);
  if (!c.title) return res.status(400).json({ error: 'Title is required.' });
  if (req.file) c.thumbnail = '/uploads/' + req.file.filename;
  c.updatedAt = nowIso();
  db.courses[i] = c; save();
  res.json(c);
});

router.delete('/courses/:id', (req, res) => {
  db.courses = db.courses.filter(c => c.id !== req.params.id); save();
  res.json({ ok: true });
});

// ---------- clients ----------
router.get('/clients', (req, res) => res.json(sortClients(db.clients)));

function clientFromBody(b, existing = {}) {
  return {
    ...existing,
    name: String(b.name || '').trim().slice(0, 120),
    designation: String(b.designation || '').slice(0, 160),
    breed: String(b.breed || '').slice(0, 120),
    service: String(b.service || '').slice(0, 160),
    testimonial: String(b.testimonial || '').slice(0, 1500),
    order: Number.isFinite(Number(b.order)) && b.order !== '' && b.order !== undefined ? Number(b.order) : 999,
    featured: isTrue(b.featured),
    published: isTrue(b.published),
  };
}

router.post('/clients', upload.single('photo'), (req, res) => {
  const c = clientFromBody(req.body, { id: uid(), createdAt: nowIso(), photo: '' });
  if (!c.name) return res.status(400).json({ error: 'Client name is required.' });
  if (req.file) c.photo = '/uploads/' + req.file.filename;
  db.clients.push(c); save();
  res.json(c);
});

router.put('/clients/:id', upload.single('photo'), (req, res) => {
  const i = db.clients.findIndex(c => c.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Client not found' });
  const c = clientFromBody(req.body, db.clients[i]);
  if (!c.name) return res.status(400).json({ error: 'Client name is required.' });
  if (req.file) c.photo = '/uploads/' + req.file.filename;
  if (req.body.removePhoto === 'true') c.photo = '';
  db.clients[i] = c; save();
  res.json(c);
});

router.delete('/clients/:id', (req, res) => {
  db.clients = db.clients.filter(c => c.id !== req.params.id); save();
  res.json({ ok: true });
});

// ---------- settings (the Razorpay secret is never sent back) ----------
router.get('/settings', (req, res) => res.json({
  razorpayKeyId: rzpKey(), razorpaySecretSet: Boolean(rzpSecret()), razorpayWebhookSecretSet: Boolean(rzpWebhookSecret()),
  googleClientId: googleClientId(), ...contactSettings(), paymentMode: paymentMode(),
}));

router.put('/settings', (req, res) => {
  const b = req.body || {};
  const s = db.settings;
  if (typeof b.razorpayKeyId === 'string') {
    const k = b.razorpayKeyId.trim();
    if (k && !/^rzp_(test|live)_[A-Za-z0-9]+$/.test(k))
      return res.status(400).json({ error: 'Razorpay Key ID should start with rzp_test_ or rzp_live_.' });
    s.razorpayKeyId = k;
  }
  if (typeof b.razorpayKeySecret === 'string' && b.razorpayKeySecret.trim()) s.razorpayKeySecret = b.razorpayKeySecret.trim();
  if (typeof b.razorpayWebhookSecret === 'string' && b.razorpayWebhookSecret.trim()) s.razorpayWebhookSecret = b.razorpayWebhookSecret.trim();
  if (b.clearRazorpay === true) { s.razorpayKeyId = ''; s.razorpayKeySecret = ''; s.razorpayWebhookSecret = ''; }
  if (typeof b.googleClientId === 'string') {
    const g = b.googleClientId.trim();
    if (g && !/^[\w-]+\.apps\.googleusercontent\.com$/.test(g))
      return res.status(400).json({ error: 'Google Client ID should end with .apps.googleusercontent.com' });
    s.googleClientId = g;
  }
  if (typeof b.whatsapp === 'string') s.whatsapp = b.whatsapp.replace(/\D/g, '').slice(0, 15);
  if (typeof b.phone === 'string') s.phone = b.phone.trim().slice(0, 30);
  if (typeof b.email === 'string') {
    const e = b.email.trim();
    if (e && !/^\S+@\S+\.\S+$/.test(e)) return res.status(400).json({ error: 'Enter a valid email or leave it empty.' });
    s.email = e;
  }
  save();
  res.json({ ok: true, paymentsLive: paymentsLive() });
});

// ---------- sales / students / enquiries ----------
router.get('/sales', (req, res) => res.json(db.purchases.slice().reverse().map(p => {
  const u = userById(p.userId), c = db.courses.find(x => x.id === p.courseId);
  return { ...p, userName: u?.name, userEmail: u?.email, courseTitle: c?.title || '(deleted course)' };
})));

router.get('/students', (req, res) => res.json(db.users.map(u => ({
  id: u.id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt,
  courses: db.purchases.filter(p => p.userId === u.id).length,
}))));

router.get('/enquiries', (req, res) => res.json(db.enquiries));
router.post('/enquiries/:id/read', (req, res) => {
  const e = db.enquiries.find(x => x.id === req.params.id);
  if (e) { e.read = true; save(); }
  res.json({ ok: true });
});

module.exports = router;
