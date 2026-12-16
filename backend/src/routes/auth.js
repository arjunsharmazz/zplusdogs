// Student accounts: email/password signup + login, Google sign-in, logout, me, my courses
const router = require('express').Router();
const { OAuth2Client } = require('google-auth-library');
const { User, Course } = require('../models');
const { requireUser } = require('../middleware');
const {
  uid, wrap, hashPassword, checkPassword, publicCourse, ownedCourseIds, getSettings, googleClientId, rateLimiter,
} = require('../utils');

const publicUser = u => ({ id: u.id, name: u.name, email: u.email, avatar: u.avatar || '', provider: u.googleId ? 'google' : 'email' });
const loginLimiter = rateLimiter('student', 8, 15);
const googleClient = new OAuth2Client();

// start a fresh session for this user (prevents session-fixation), keeping nothing from the old one
function startSession(req, res, user) {
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: 'Login failed, please try again.' });
    req.session.userId = user.id;
    res.json(publicUser(user));
  });
}

router.post('/auth/signup', wrap(async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  const em = String(email || '').trim().toLowerCase();
  if (!String(name || '').trim() || !/^\S+@\S+\.\S+$/.test(em) || String(password || '').length < 6)
    return res.status(400).json({ error: 'Enter your name, a valid email and a password of at least 6 characters.' });
  const existing = await User.findOne({ email: em }).lean();
  const taken = u => res.status(409).json({
    error: u?.hash ? 'An account with this email already exists. Please log in.'
      : 'This email is registered with Google. Please use "Continue with Google".',
  });
  if (existing) return taken(existing);
  const { salt, hash } = hashPassword(String(password));
  let user;
  try {
    user = await User.create({
      id: uid(), name: String(name).trim().slice(0, 80), email: em, phone: String(phone || '').slice(0, 20), salt, hash,
    });
  } catch (e) {
    if (e.code === 11000) return taken(await User.findOne({ email: em }).lean()); // signed up twice at the same moment
    throw e;
  }
  startSession(req, res, user);
}));

router.post('/auth/login', wrap(async (req, res) => {
  const em = String(req.body?.email || '').trim().toLowerCase();
  const key = req.ip + '|' + em;
  const wait = await loginLimiter.blockedFor(key);
  if (wait) return res.status(429).json({ error: `Too many wrong attempts. Try again in ${wait} minutes.` });
  const user = await User.findOne({ email: em }).lean();
  if (user && !user.hash) return res.status(400).json({ error: 'This account uses Google sign-in. Please use "Continue with Google".' });
  if (!user || !checkPassword(String(req.body?.password || ''), user.salt, user.hash)) {
    await loginLimiter.fail(key);
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  await loginLimiter.reset(key);
  startSession(req, res, user);
}));

// Google sign-in: the browser sends the ID token ("credential") from Google Identity Services;
// we verify its signature, audience and expiry with Google's public keys before trusting it.
router.post('/auth/google', wrap(async (req, res) => {
  const clientId = googleClientId(await getSettings());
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
  let user = (await User.findOne({ googleId: p.sub })) || (await User.findOne({ email }));
  if (user) {
    // link Google to an existing email account (Google has verified the address)
    user.googleId ||= p.sub;
    if (p.picture) user.avatar = p.picture;
    if (!user.name) user.name = String(p.name || email).slice(0, 80);
    await user.save();
  } else {
    try {
      user = await User.create({
        id: uid(), name: String(p.name || email.split('@')[0]).slice(0, 80), email, phone: '',
        googleId: p.sub, avatar: p.picture || '',
      });
    } catch (e) {
      if (e.code !== 11000) throw e;
      user = await User.findOne({ $or: [{ googleId: p.sub }, { email }] }); // created at the same moment by another request
    }
  }
  startSession(req, res, user);
}));

router.post('/auth/logout', (req, res) => { delete req.session.userId; res.json({ ok: true }); });

router.get('/auth/me', wrap(async (req, res) => {
  const u = req.session.userId ? await User.findOne({ id: req.session.userId }).lean() : null;
  res.json(u ? publicUser(u) : null);
}));

router.get('/my/courses', requireUser, wrap(async (req, res) => {
  const owned = await ownedCourseIds(req);
  const courses = await Course.find({ id: { $in: [...owned] } }).sort({ createdAt: -1, _id: 1 }).lean();
  res.json(courses.map(c => publicCourse(c, req, owned)));
}));

module.exports = router;
