// Student accounts: email/password signup + login, Google sign-in, logout, me, my courses
const router = require('express').Router();
const { OAuth2Client } = require('google-auth-library');
const { db, save } = require('../db');
const { requireUser } = require('../middleware');
const { uid, nowIso, hashPassword, checkPassword, userById, publicCourse, googleClientId, rateLimiter } = require('../utils');

const publicUser = u => ({ id: u.id, name: u.name, email: u.email, avatar: u.avatar || '', provider: u.googleId ? 'google' : 'email' });
const loginLimiter = rateLimiter(8, 15);
const googleClient = new OAuth2Client();

// start a fresh session for this user (prevents session-fixation), keeping nothing from the old one
function startSession(req, res, user) {
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: 'Login failed, please try again.' });
    req.session.userId = user.id;
    res.json(publicUser(user));
  });
}

router.post('/auth/signup', (req, res) => {
  const { name, email, phone, password } = req.body || {};
  const em = String(email || '').trim().toLowerCase();
  if (!String(name || '').trim() || !/^\S+@\S+\.\S+$/.test(em) || String(password || '').length < 6)
    return res.status(400).json({ error: 'Enter your name, a valid email and a password of at least 6 characters.' });
  const existing = db.users.find(u => u.email === em);
  if (existing) {
    return res.status(409).json({
      error: existing.hash ? 'An account with this email already exists. Please log in.'
        : 'This email is registered with Google. Please use "Continue with Google".',
    });
  }
  const { salt, hash } = hashPassword(String(password));
  const user = {
    id: uid(), name: String(name).trim().slice(0, 80), email: em, phone: String(phone || '').slice(0, 20),
    salt, hash, createdAt: nowIso(),
  };
  db.users.push(user); save();
  startSession(req, res, user);
});

router.post('/auth/login', (req, res) => {
  const em = String(req.body?.email || '').trim().toLowerCase();
  const key = req.ip + '|' + em;
  const wait = loginLimiter.blockedFor(key);
  if (wait) return res.status(429).json({ error: `Too many wrong attempts. Try again in ${wait} minutes.` });
  const user = db.users.find(u => u.email === em);
  if (user && !user.hash) return res.status(400).json({ error: 'This account uses Google sign-in. Please use "Continue with Google".' });
  if (!user || !checkPassword(String(req.body?.password || ''), user.salt, user.hash)) {
    loginLimiter.fail(key);
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  loginLimiter.reset(key);
  startSession(req, res, user);
});

// Google sign-in: the browser sends the ID token ("credential") from Google Identity Services;
// we verify its signature, audience and expiry with Google's public keys before trusting it.
router.post('/auth/google', async (req, res) => {
  const clientId = googleClientId();
  if (!clientId) return res.status(503).json({ error: 'Google sign-in is not set up yet.' });
  const credential = String(req.body?.credential || '');
  if (!credential) return res.status(400).json({ error: 'Missing Google credential.' });

  let p;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId });
    p = ticket.getPayload();
  } catch (e) {
    console.warn('Google token rejected:', e.message);
    return res.status(401).json({ error: 'Google sign-in failed. Please try again.' });
  }
  if (!p?.sub || !p.email || !p.email_verified) return res.status(401).json({ error: 'Your Google email is not verified.' });

  const email = p.email.toLowerCase();
  let user = db.users.find(u => u.googleId === p.sub) || db.users.find(u => u.email === email);
  if (user) {
    // link Google to an existing email account (Google has verified the address)
    user.googleId ||= p.sub;
    if (p.picture) user.avatar = p.picture;
    if (!user.name) user.name = String(p.name || email).slice(0, 80);
  } else {
    user = {
      id: uid(), name: String(p.name || email.split('@')[0]).slice(0, 80), email, phone: '',
      googleId: p.sub, avatar: p.picture || '', createdAt: nowIso(),
    };
    db.users.push(user);
  }
  save();
  startSession(req, res, user);
});

router.post('/auth/logout', (req, res) => { delete req.session.userId; res.json({ ok: true }); });

router.get('/auth/me', (req, res) => {
  const u = userById(req.session.userId);
  res.json(u ? publicUser(u) : null);
});

router.get('/my/courses', requireUser, (req, res) => {
  const ids = new Set(db.purchases.filter(p => p.userId === req.session.userId).map(p => p.courseId));
  res.json(db.courses.filter(c => ids.has(c.id)).map(c => publicCourse(c, req)));
});

module.exports = router;
