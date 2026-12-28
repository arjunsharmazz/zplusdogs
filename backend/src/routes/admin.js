// Admin API (one admin account, stored in MongoDB "admins"). 5 wrong logins from one IP = locked for 15 minutes.
const router = require('express').Router();
const { Admin, User, Course, Order, Purchase, Enquiry, Client, Setting } = require('../models');
const { requireAdmin, upload, saveUpload } = require('../middleware');
const { sendTest } = require('../mailer');
const { listPayments } = require('../payments');
const {
  uid, wrap, slugify, checkPassword, safeEqual, parseList, isTrue, clean, getSettings,
  rzpKey, rzpSecret, rzpWebhookSecret, googleClientId, brevoKey, brevoSender, paymentsLive, paymentMode, contactSettings, sortClients,
} = require('../utils');

// ---------- login ----------
const loginLimiter = require('../utils').rateLimiter('admin', 5, 15);

router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const admin = await Admin.findById('admin').lean();
  if (!admin) return res.status(500).json({ error: 'Admin login is not set up. Run: npm run set-admin' });
  const wait = await loginLimiter.blockedFor(req.ip);
  if (wait) return res.status(429).json({ error: `Too many wrong attempts. Try again in ${wait} minutes.` });
  const okEmail = safeEqual(String(email || '').trim().toLowerCase(), admin.email);
  const okPass = checkPassword(String(password || ''), admin.salt, admin.hash);
  if (!okEmail || !okPass) {
    await loginLimiter.fail(req.ip);
    return res.status(401).json({ error: 'Incorrect admin email or password.' });
  }
  await loginLimiter.reset(req.ip);
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: 'Login failed, please try again.' });
    req.session.isAdmin = true;
    res.json({ ok: true });
  });
}));
router.post('/logout', (req, res) => { req.session.isAdmin = false; res.json({ ok: true }); });
router.get('/me', wrap(async (req, res) => {
  const s = await getSettings();
  res.json({ isAdmin: Boolean(req.session.isAdmin), paymentsLive: paymentsLive(s), paymentMode: paymentMode(s) });
}));

// everything below needs an admin session
router.use(requireAdmin);

router.get('/stats', wrap(async (req, res) => {
  const [courses, published, students, sales, clients, unreadEnquiries, rev] = await Promise.all([
    Course.countDocuments(), Course.countDocuments({ published: true }), User.countDocuments(),
    Purchase.countDocuments(), Client.countDocuments(), Enquiry.countDocuments({ read: { $ne: true } }),
    Purchase.aggregate([{ $match: { method: { $ne: 'demo' } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);
  res.json({ courses, published, students, sales, clients, revenue: rev[0]?.total || 0, unreadEnquiries });
}));

// ---------- courses ----------
router.get('/courses', wrap(async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find().sort({ createdAt: -1, _id: 1 }).lean(),
    Purchase.aggregate([{ $group: { _id: '$courseId', n: { $sum: 1 } } }]),
  ]);
  const sales = new Map(counts.map(c => [c._id, c.n]));
  res.json(courses.map(c => ({ ...clean(c), sales: sales.get(c.id) || 0 })));
}));

function courseFromBody(body) {
  let lessons = [];
  try { lessons = JSON.parse(body.lessons || '[]'); } catch { /* ignore */ }
  return {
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
      id: String(l.id || uid()), title: String(l.title).slice(0, 160), duration: String(l.duration || '').slice(0, 20),
      summary: String(l.summary || '').slice(0, 600), videoUrl: String(l.videoUrl || '').trim().slice(0, 500),
      playMode: l.playMode === 'youtube' ? 'youtube' : 'embed',
      free: isTrue(l.free), // free preview; every other lesson stays locked until the course is bought
    })),
  };
}

router.post('/courses', upload.single('thumbnail'), wrap(async (req, res) => {
  const c = courseFromBody(req.body);
  if (!c.title) return res.status(400).json({ error: 'Title is required.' });
  c.id = uid();
  c.thumbnail = (await saveUpload(req.file)) || String(req.body.thumbnailUrl || '/img/gsd-sit.jpg').slice(0, 500);
  const base = slugify(c.title);
  for (let slug = base, i = 0; ; slug = base + '-' + uid().slice(0, 4), i++) {
    try { return res.json((await Course.create({ ...c, slug })).toJSON()); }
    catch (e) { if (e.code !== 11000 || !e.keyPattern?.slug || i > 5) throw e; } // slug taken → try another
  }
}));

router.put('/courses/:id', upload.single('thumbnail'), wrap(async (req, res) => {
  const c = courseFromBody(req.body);
  if (!c.title) return res.status(400).json({ error: 'Title is required.' });
  const img = await saveUpload(req.file);
  if (img) c.thumbnail = img;
  c.updatedAt = new Date();
  const doc = await Course.findOneAndUpdate({ id: String(req.params.id) }, { $set: c }, { new: true }).lean();
  if (!doc) return res.status(404).json({ error: 'Course not found' });
  res.json(clean(doc));
}));

router.delete('/courses/:id', wrap(async (req, res) => {
  await Course.deleteOne({ id: String(req.params.id) });
  res.json({ ok: true });
}));

// ---------- clients ----------
router.get('/clients', wrap(async (req, res) =>
  res.json(sortClients((await Client.find().sort({ _id: 1 }).lean()).map(clean)))));

function clientFromBody(b) {
  return {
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

router.post('/clients', upload.single('photo'), wrap(async (req, res) => {
  const c = clientFromBody(req.body);
  if (!c.name) return res.status(400).json({ error: 'Client name is required.' });
  const doc = await Client.create({ ...c, id: uid(), photo: (await saveUpload(req.file)) || '' });
  res.json(doc.toJSON());
}));

router.put('/clients/:id', upload.single('photo'), wrap(async (req, res) => {
  const c = clientFromBody(req.body);
  if (!c.name) return res.status(400).json({ error: 'Client name is required.' });
  const img = await saveUpload(req.file);
  if (img) c.photo = img;
  if (req.body.removePhoto === 'true') c.photo = '';
  const doc = await Client.findOneAndUpdate({ id: String(req.params.id) }, { $set: c }, { new: true }).lean();
  if (!doc) return res.status(404).json({ error: 'Client not found' });
  res.json(clean(doc));
}));

router.delete('/clients/:id', wrap(async (req, res) => {
  await Client.deleteOne({ id: String(req.params.id) });
  res.json({ ok: true });
}));

// ---------- settings (the Razorpay secret and Brevo key are never sent back) ----------
router.get('/settings', wrap(async (req, res) => {
  const s = await getSettings();
  res.json({
    razorpayKeyId: rzpKey(s), razorpaySecretSet: Boolean(rzpSecret(s)), razorpayWebhookSecretSet: Boolean(rzpWebhookSecret(s)),
    brevoKeySet: Boolean(brevoKey(s)), brevoSenderEmail: brevoSender(s),
    googleClientId: googleClientId(s), ...contactSettings(s), paymentMode: paymentMode(s),
  });
}));

router.put('/settings', wrap(async (req, res) => {
  const b = req.body || {};
  const s = {};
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
  if (typeof b.brevoApiKey === 'string' && b.brevoApiKey.trim()) {
    const k = b.brevoApiKey.trim();
    if (!/^xkeysib-[\w-]+$/.test(k))
      return res.status(400).json({ error: 'Brevo API key should start with xkeysib- (from the API Keys tab, not SMTP).' });
    s.brevoApiKey = k;
  }
  if (b.clearBrevo === true) s.brevoApiKey = '';
  if (typeof b.brevoSenderEmail === 'string') {
    const e = b.brevoSenderEmail.trim();
    if (e && !/^\S+@\S+\.\S+$/.test(e)) return res.status(400).json({ error: 'Enter a valid Brevo sender email.' });
    s.brevoSenderEmail = e;
  }
  if (typeof b.whatsapp === 'string') s.whatsapp = b.whatsapp.replace(/\D/g, '').slice(0, 15);
  if (typeof b.phone === 'string') s.phone = b.phone.trim().slice(0, 30);
  if (typeof b.email === 'string') {
    const e = b.email.trim();
    if (e && !/^\S+@\S+\.\S+$/.test(e)) return res.status(400).json({ error: 'Enter a valid email or leave it empty.' });
    s.email = e;
  }
  await Setting.updateOne({ _id: 'site' }, { $set: s }, { upsert: true });
  res.json({ ok: true, paymentsLive: paymentsLive(await getSettings()) });
}));

// send a test email with the saved Brevo settings; the admin sees Brevo's own error message
router.post('/settings/test-email', wrap(async (req, res) => {
  const to = String(req.body?.to || '').trim();
  if (!/^\S+@\S+\.\S+$/.test(to)) return res.status(400).json({ error: 'Enter a valid email.' });
  const s = await getSettings();
  if (!brevoKey(s)) return res.status(400).json({ error: 'Save your Brevo API key first.' });
  try { await sendTest(s, to); } catch (e) { return res.status(502).json({ error: 'Brevo: ' + e.message }); }
  res.json({ ok: true });
}));

// ---------- sales / students / enquiries / orders ----------
router.get('/sales', wrap(async (req, res) => {
  const sales = await Purchase.find().sort({ createdAt: -1, _id: -1 }).lean();
  const [users, courses] = await Promise.all([
    User.find({ id: { $in: [...new Set(sales.map(p => p.userId))] } }, { id: 1, name: 1, email: 1 }).lean(),
    Course.find({ id: { $in: [...new Set(sales.map(p => p.courseId))] } }, { id: 1, title: 1 }).lean(),
  ]);
  const u = new Map(users.map(x => [x.id, x])), c = new Map(courses.map(x => [x.id, x]));
  res.json(sales.map(p => ({
    ...clean(p), userName: u.get(p.userId)?.name, userEmail: u.get(p.userId)?.email,
    courseTitle: c.get(p.courseId)?.title || '(deleted course)',
  })));
}));

router.get('/students', wrap(async (req, res) => {
  const [users, counts] = await Promise.all([
    User.find({}, { id: 1, name: 1, email: 1, phone: 1, createdAt: 1, _id: 0 }).sort({ createdAt: 1, _id: 1 }).lean(),
    Purchase.aggregate([{ $group: { _id: '$userId', n: { $sum: 1 } } }]),
  ]);
  const n = new Map(counts.map(c => [c._id, c.n]));
  res.json(users.map(u => ({ ...u, courses: n.get(u.id) || 0 })));
}));

router.get('/enquiries', wrap(async (req, res) =>
  res.json((await Enquiry.find().sort({ createdAt: -1, _id: -1 }).lean()).map(clean))));
router.post('/enquiries/:id/read', wrap(async (req, res) => {
  await Enquiry.updateOne({ id: String(req.params.id) }, { $set: { read: true } });
  res.json({ ok: true });
}));

// payments page: orders + student details + Razorpay's own record (method, failures, refunds)
router.get('/payments', wrap(async (req, res) => res.json(await listPayments())));

// payment attempts (created + paid), newest first — useful to check a student's payment
router.get('/orders', wrap(async (req, res) =>
  res.json((await Order.find().sort({ createdAt: -1, _id: -1 }).limit(500).lean()).map(clean))));

module.exports = router;
