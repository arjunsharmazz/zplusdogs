// Zed Plus KENNEL – website + course platform server
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const multer = require('multer');

try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* no .env */ }

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
// Preferred: ADMIN_PASSWORD_HASH="salt:hash" (made with `npm run set-admin`), so the real password is never stored in plain text
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '';

// ---------- tiny JSON database ----------
const DB_FILE = path.join(__dirname, 'data', 'db.json');
let db;
function loadDb() {
  const seed = require('./data/seed.js');
  if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  else db = JSON.parse(JSON.stringify(seed));
  for (const k of ['users', 'courses', 'purchases', 'orders', 'enquiries']) db[k] ||= [];
  if (!Array.isArray(db.clients)) db.clients = JSON.parse(JSON.stringify(seed.clients || [])); // first run / upgrade
  db.settings ||= {};
  saveDb();
}
function saveDb() {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}
loadDb();

// Settings saved from the admin panel win over .env values
const setting = (key, envKey) => (db.settings[key] ?? '') !== '' ? db.settings[key] : (process.env[envKey] || '');
const rzpKey = () => setting('razorpayKeyId', 'RAZORPAY_KEY_ID');
const rzpSecret = () => setting('razorpayKeySecret', 'RAZORPAY_KEY_SECRET');
const paymentsLive = () => Boolean(rzpKey() && rzpSecret());

const uid = () => crypto.randomBytes(8).toString('hex');
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || uid();
function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}
function checkPassword(pw, salt, hash) {
  const a = Buffer.from(crypto.scryptSync(pw, salt, 64).toString('hex'));
  const b = Buffer.from(hash);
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

// ---------- app ----------
const app = express();
app.disable('x-powered-by');
// On a real server behind HTTPS / a proxy (Render, Nginx, Hostinger…) set NODE_ENV=production
const PROD = process.env.NODE_ENV === 'production';
if (PROD) app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 1000 * 60 * 60 * 24 * 30 },
}));

const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, Date.now() + '-' + uid() + (path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.jpg')),
  }),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)),
});

// pretty URLs: /courses -> courses.html, /admin/login -> admin/login.html
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

const requireUser = (req, res, next) => req.session.userId ? next() : res.status(401).json({ error: 'Please log in first.' });
const requireAdmin = (req, res, next) => req.session.isAdmin ? next() : res.status(401).json({ error: 'Admin login required.' });
const userById = id => db.users.find(u => u.id === id);
const hasAccess = (req, course) =>
  req.session.isAdmin || Number(course.price) === 0 ||
  (req.session.userId && db.purchases.some(p => p.userId === req.session.userId && p.courseId === course.id));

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
    out.lessons = c.lessons.map((l, i) => {
      const free = i === 0 || l.free; // first lesson is always free
      const unlocked = free || access;
      // video link is only sent once the lesson is unlocked
      return { id: l.id, title: l.title, duration: l.duration, summary: l.summary, free, locked: !unlocked,
        playMode: l.playMode === 'youtube' ? 'youtube' : 'embed', videoUrl: unlocked ? l.videoUrl : null };
    });
  }
  return out;
}

// ---------- public API ----------
app.get('/api/config', (req, res) => res.json({
  whatsapp: setting('whatsapp', 'WHATSAPP_NUMBER'), phone: setting('phone', 'CONTACT_PHONE'), email: setting('email', 'CONTACT_EMAIL'),
  paymentsLive: paymentsLive(),
}));

app.get('/api/courses', (req, res) =>
  res.json(db.courses.filter(c => c.published).map(c => publicCourse(c, req))));

app.get('/api/courses/:slug', (req, res) => {
  const c = db.courses.find(x => x.slug === req.params.slug && (x.published || req.session.isAdmin));
  if (!c) return res.status(404).json({ error: 'Course not found' });
  res.json(publicCourse(c, req, true));
});

const publicClient = c => ({ id: c.id, name: c.name, designation: c.designation, photo: c.photo, breed: c.breed,
  service: c.service, testimonial: c.testimonial, featured: Boolean(c.featured) });
const sortClients = list => list.slice().sort((a, b) => (b.featured - a.featured) || ((a.order ?? 999) - (b.order ?? 999)));
app.get('/api/clients', (req, res) => res.json(sortClients(db.clients.filter(c => c.published)).map(publicClient)));

app.post('/api/enquiries', (req, res) => {
  const { name, location, phone, interest, dogAge, purpose, experience } = req.body || {};
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone are required.' });
  const clip = v => String(v || '').slice(0, 1000);
  db.enquiries.unshift({ id: uid(), name: clip(name), location: clip(location), phone: clip(phone), interest: clip(interest),
    dogAge: clip(dogAge), purpose: clip(purpose), experience: clip(experience), createdAt: new Date().toISOString(), read: false });
  saveDb();
  res.json({ ok: true });
});

// ---------- student auth ----------
app.post('/api/auth/signup', (req, res) => {
  const { name, email, phone, password } = req.body || {};
  const em = String(email || '').trim().toLowerCase();
  if (!name || !/^\S+@\S+\.\S+$/.test(em) || String(password || '').length < 6)
    return res.status(400).json({ error: 'Enter your name, a valid email and a password of at least 6 characters.' });
  if (db.users.some(u => u.email === em)) return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
  const { salt, hash } = hashPassword(String(password));
  const user = { id: uid(), name: String(name).slice(0, 80), email: em, phone: String(phone || '').slice(0, 20), salt, hash, createdAt: new Date().toISOString() };
  db.users.push(user); saveDb();
  req.session.userId = user.id;
  res.json({ id: user.id, name: user.name, email: user.email });
});

app.post('/api/auth/login', (req, res) => {
  const em = String(req.body?.email || '').trim().toLowerCase();
  const user = db.users.find(u => u.email === em);
  if (!user || !checkPassword(String(req.body?.password || ''), user.salt, user.hash))
    return res.status(401).json({ error: 'Incorrect email or password.' });
  req.session.userId = user.id;
  res.json({ id: user.id, name: user.name, email: user.email });
});

app.post('/api/auth/logout', (req, res) => { delete req.session.userId; res.json({ ok: true }); });

app.get('/api/auth/me', (req, res) => {
  const u = userById(req.session.userId);
  res.json(u ? { id: u.id, name: u.name, email: u.email } : null);
});

app.get('/api/my/courses', requireUser, (req, res) => {
  const ids = new Set(db.purchases.filter(p => p.userId === req.session.userId).map(p => p.courseId));
  res.json(db.courses.filter(c => ids.has(c.id)).map(c => publicCourse(c, req)));
});

// ---------- checkout (Razorpay) ----------
function grantAccess(userId, course, amount, extra = {}) {
  if (!course || db.purchases.some(p => p.userId === userId && p.courseId === course.id)) return;
  db.purchases.push({ id: uid(), userId, courseId: course.id, amount, createdAt: new Date().toISOString(), ...extra });
  saveDb();
}

app.post('/api/checkout/course/:courseId', requireUser, async (req, res) => {
  const course = db.courses.find(c => c.id === req.params.courseId && c.published);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  if (hasAccess(req, course)) return res.json({ owned: true });
  const user = userById(req.session.userId);

  if (Number(course.price) === 0) { grantAccess(user.id, course, 0, { method: 'free' }); return res.json({ owned: true }); }

  if (!paymentsLive()) {
    const demoToken = uid();
    db.orders.push({ id: demoToken, userId: user.id, courseId: course.id, amount: course.price, status: 'created', demo: true, createdAt: new Date().toISOString() });
    saveDb();
    return res.json({ demo: true, orderId: demoToken, amount: course.price, title: course.title });
  }

  try {
    const key = rzpKey(), secret = rzpSecret();
    const r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64') },
      body: JSON.stringify({ amount: Math.round(Number(course.price) * 100), currency: 'INR', receipt: 'zp_' + uid(), notes: { courseId: course.id, userId: user.id } }),
    });
    const order = await r.json();
    if (!r.ok) throw new Error(order?.error?.description || 'Razorpay error');
    db.orders.push({ id: order.id, userId: user.id, courseId: course.id, amount: course.price, status: 'created', createdAt: new Date().toISOString() });
    saveDb();
    res.json({ keyId: key, orderId: order.id, amount: order.amount, currency: 'INR', title: course.title,
      prefill: { name: user.name, email: user.email, contact: user.phone } });
  } catch (e) {
    console.error('Razorpay order failed:', e.message);
    res.status(502).json({ error: 'Could not start the payment. Please try again.' });
  }
});

// Access is granted ONLY after Razorpay's payment signature is verified here.
app.post('/api/checkout/verify', requireUser, (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const order = db.orders.find(o => o.id === razorpay_order_id && o.userId === req.session.userId && !o.demo);
  if (!order || !paymentsLive()) return res.status(400).json({ error: 'Unknown order' });
  const expected = crypto.createHmac('sha256', rzpSecret()).update(razorpay_order_id + '|' + razorpay_payment_id).digest('hex');
  if (!safeEqual(expected, razorpay_signature || '')) return res.status(400).json({ error: 'Payment verification failed.' });
  order.status = 'paid'; order.paymentId = razorpay_payment_id;
  grantAccess(order.userId, db.courses.find(c => c.id === order.courseId), order.amount, { orderId: order.id, paymentId: razorpay_payment_id, method: 'razorpay' });
  res.json({ ok: true });
});

// Demo mode only: simulates a successful payment when no Razorpay keys are configured.
app.post('/api/checkout/demo-complete', requireUser, (req, res) => {
  if (paymentsLive()) return res.status(403).json({ error: 'Demo payments are disabled.' });
  const order = db.orders.find(o => o.id === req.body?.orderId && o.userId === req.session.userId && o.demo);
  if (!order) return res.status(400).json({ error: 'Unknown order' });
  order.status = 'paid';
  grantAccess(order.userId, db.courses.find(c => c.id === order.courseId), order.amount, { orderId: order.id, method: 'demo' });
  res.json({ ok: true });
});

// ---------- admin ----------
// only ONE admin account (from .env). 5 wrong tries from one IP = locked for 15 minutes.
const loginFails = new Map();
function adminPasswordOk(pw) {
  if (ADMIN_PASSWORD_HASH) { const [salt, hash] = ADMIN_PASSWORD_HASH.split(':'); return Boolean(salt && hash) && checkPassword(pw, salt, hash); }
  return safeEqual(pw, ADMIN_PASSWORD);
}
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!ADMIN_EMAIL || (!ADMIN_PASSWORD && !ADMIN_PASSWORD_HASH)) return res.status(500).json({ error: 'Admin login is not set up. Run: npm run set-admin' });
  const ip = req.ip, now = Date.now(), f = loginFails.get(ip);
  if (f && f.until > now) return res.status(429).json({ error: `Too many wrong attempts. Try again in ${Math.ceil((f.until - now) / 60000)} minutes.` });
  const okEmail = safeEqual(String(email || '').trim().toLowerCase(), ADMIN_EMAIL);
  const okPass = adminPasswordOk(String(password || ''));
  if (!okEmail || !okPass) {
    const n = (f && f.until <= now && f.until ? 0 : (f?.count || 0)) + 1;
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
app.post('/api/admin/logout', (req, res) => { req.session.isAdmin = false; res.json({ ok: true }); });
app.get('/api/admin/me', (req, res) => res.json({ isAdmin: Boolean(req.session.isAdmin), paymentsLive: paymentsLive(),
  paymentMode: !paymentsLive() ? 'demo' : rzpKey().startsWith('rzp_live') ? 'live' : 'test' }));

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const paid = db.purchases.filter(p => p.method !== 'demo');
  res.json({
    courses: db.courses.length, published: db.courses.filter(c => c.published).length,
    students: db.users.length, sales: db.purchases.length, clients: db.clients.length,
    revenue: paid.reduce((s, p) => s + Number(p.amount || 0), 0),
    unreadEnquiries: db.enquiries.filter(e => !e.read).length,
  });
});

app.get('/api/admin/courses', requireAdmin, (req, res) => res.json(db.courses.map(c => ({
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
    published: body.published === 'true' || body.published === true,
    tags: parseList(body.tags, 15).map(t => t.slice(0, 40)),
    outcomes: parseList(body.outcomes, 20),
    lessons: lessons.filter(l => l && l.title).map(l => ({
      id: l.id || uid(), title: String(l.title).slice(0, 160), duration: String(l.duration || '').slice(0, 20),
      summary: String(l.summary || '').slice(0, 600), videoUrl: String(l.videoUrl || '').trim().slice(0, 500),
      playMode: l.playMode === 'youtube' ? 'youtube' : 'embed',
    })),
  };
}

app.post('/api/admin/courses', requireAdmin, upload.single('thumbnail'), (req, res) => {
  const c = courseFromBody(req.body, { id: uid(), createdAt: new Date().toISOString() });
  if (!c.title) return res.status(400).json({ error: 'Title is required.' });
  let slug = slugify(c.title);
  while (db.courses.some(x => x.slug === slug)) slug += '-' + uid().slice(0, 4);
  c.slug = slug;
  c.thumbnail = req.file ? '/uploads/' + req.file.filename : (req.body.thumbnailUrl || '/img/gsd-sit.jpg');
  db.courses.unshift(c); saveDb();
  res.json(c);
});

app.put('/api/admin/courses/:id', requireAdmin, upload.single('thumbnail'), (req, res) => {
  const i = db.courses.findIndex(c => c.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Course not found' });
  const c = courseFromBody(req.body, db.courses[i]);
  if (!c.title) return res.status(400).json({ error: 'Title is required.' });
  if (req.file) c.thumbnail = '/uploads/' + req.file.filename;
  c.updatedAt = new Date().toISOString();
  db.courses[i] = c; saveDb();
  res.json(c);
});

app.delete('/api/admin/courses/:id', requireAdmin, (req, res) => {
  db.courses = db.courses.filter(c => c.id !== req.params.id); saveDb();
  res.json({ ok: true });
});

// clients
app.get('/api/admin/clients', requireAdmin, (req, res) => res.json(sortClients(db.clients)));
function clientFromBody(b, existing = {}) {
  return {
    ...existing,
    name: String(b.name || '').trim().slice(0, 120),
    designation: String(b.designation || '').slice(0, 160),
    breed: String(b.breed || '').slice(0, 120),
    service: String(b.service || '').slice(0, 160),
    testimonial: String(b.testimonial || '').slice(0, 1500),
    order: Number.isFinite(Number(b.order)) && b.order !== '' ? Number(b.order) : 999,
    featured: b.featured === 'true' || b.featured === true,
    published: b.published === 'true' || b.published === true,
  };
}
app.post('/api/admin/clients', requireAdmin, upload.single('photo'), (req, res) => {
  const c = clientFromBody(req.body, { id: uid(), createdAt: new Date().toISOString(), photo: '' });
  if (!c.name) return res.status(400).json({ error: 'Client name is required.' });
  if (req.file) c.photo = '/uploads/' + req.file.filename;
  db.clients.push(c); saveDb();
  res.json(c);
});
app.put('/api/admin/clients/:id', requireAdmin, upload.single('photo'), (req, res) => {
  const i = db.clients.findIndex(c => c.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Client not found' });
  const c = clientFromBody(req.body, db.clients[i]);
  if (!c.name) return res.status(400).json({ error: 'Client name is required.' });
  if (req.file) c.photo = '/uploads/' + req.file.filename;
  if (req.body.removePhoto === 'true') c.photo = '';
  db.clients[i] = c; saveDb();
  res.json(c);
});
app.delete('/api/admin/clients/:id', requireAdmin, (req, res) => {
  db.clients = db.clients.filter(c => c.id !== req.params.id); saveDb();
  res.json({ ok: true });
});

// settings (Razorpay keys, contact details) – the secret is never sent back to the browser
app.get('/api/admin/settings', requireAdmin, (req, res) => res.json({
  razorpayKeyId: rzpKey(), razorpaySecretSet: Boolean(rzpSecret()),
  whatsapp: setting('whatsapp', 'WHATSAPP_NUMBER'), phone: setting('phone', 'CONTACT_PHONE'), email: setting('email', 'CONTACT_EMAIL'),
  paymentMode: !paymentsLive() ? 'demo' : rzpKey().startsWith('rzp_live') ? 'live' : 'test',
}));
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const b = req.body || {};
  const s = db.settings;
  if (typeof b.razorpayKeyId === 'string') {
    const k = b.razorpayKeyId.trim();
    if (k && !/^rzp_(test|live)_[A-Za-z0-9]+$/.test(k)) return res.status(400).json({ error: 'Razorpay Key ID should start with rzp_test_ or rzp_live_.' });
    s.razorpayKeyId = k;
  }
  if (typeof b.razorpayKeySecret === 'string' && b.razorpayKeySecret.trim()) s.razorpayKeySecret = b.razorpayKeySecret.trim();
  if (b.clearRazorpay === true) { s.razorpayKeyId = ''; s.razorpayKeySecret = ''; }
  if (typeof b.whatsapp === 'string') s.whatsapp = b.whatsapp.replace(/\D/g, '').slice(0, 15);
  if (typeof b.phone === 'string') s.phone = b.phone.trim().slice(0, 30);
  if (typeof b.email === 'string') {
    const e = b.email.trim();
    if (e && !/^\S+@\S+\.\S+$/.test(e)) return res.status(400).json({ error: 'Enter a valid email or leave it empty.' });
    s.email = e;
  }
  saveDb();
  res.json({ ok: true, paymentsLive: paymentsLive() });
});

app.get('/api/admin/sales', requireAdmin, (req, res) => res.json(db.purchases.slice().reverse().map(p => {
  const u = userById(p.userId), c = db.courses.find(x => x.id === p.courseId);
  return { ...p, userName: u?.name, userEmail: u?.email, courseTitle: c?.title || '(deleted course)' };
})));

app.get('/api/admin/students', requireAdmin, (req, res) => res.json(db.users.map(u => ({
  id: u.id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt,
  courses: db.purchases.filter(p => p.userId === u.id).length,
}))));

app.get('/api/admin/enquiries', requireAdmin, (req, res) => res.json(db.enquiries));
app.post('/api/admin/enquiries/:id/read', requireAdmin, (req, res) => {
  const e = db.enquiries.find(x => x.id === req.params.id); if (e) { e.read = true; saveDb(); }
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 6 MB).' : 'Something went wrong.' });
});
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));

app.listen(PORT, () => {
  console.log(`Zed Plus KENNEL running at http://localhost:${PORT}`);
  console.log(`Admin login: http://localhost:${PORT}/admin/login`);
  console.log(paymentsLive() ? `Razorpay: ${rzpKey().startsWith('rzp_live') ? 'LIVE' : 'TEST'} keys loaded` : 'Payments: DEMO mode (add Razorpay keys in Admin > Settings or .env)');
});
