// Student accounts: email/password signup + login, forgot password, Google sign-in, logout, me, my courses
const crypto = require('crypto');
const router = require('express').Router();
const { OAuth2Client } = require('google-auth-library');
const { User, Course, PasswordReset } = require('../models');
const { mongoose } = require('../db');
const { sendResetCode } = require('../mailer');
const { requireUser } = require('../middleware');
const {
  uid, wrap, hashPassword, checkPassword, publicCourse, ownedCourseIds, getSettings, googleClientId, brevoKey, rateLimiter,
} = require('../utils');

const publicUser = u => ({ id: u.id, name: u.name, email: u.email, avatar: u.avatar || '', provider: u.googleId ? 'google' : 'email' });
const loginLimiter = rateLimiter('student', 8, 15);
const googleClient = new OAuth2Client();
const RESET_MINUTES = 10, RESET_TRIES = 5;
const resetEmailLimiter = rateLimiter('reset-email', 5, 60); // codes per email address
const resetIpLimiter = rateLimiter('reset-ip', 20, 60);      // codes per visitor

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

// Forgot password, step 1: email a 6-digit code. The answer is the same whether or not the account exists.
router.post('/auth/forgot-password', wrap(async (req, res) => {
  const s = await getSettings();
  if (!brevoKey(s)) return res.status(503).json({ error: 'Password reset is not available right now. Please contact us.' });
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email.' });
  const wait = Math.max(await resetEmailLimiter.blockedFor(email), await resetIpLimiter.blockedFor(req.ip));
  if (wait) return res.status(429).json({ error: `Too many codes requested. Try again in ${wait} minutes.` });
  await Promise.all([resetEmailLimiter.fail(email), resetIpLimiter.fail(req.ip)]);

  if (await User.exists({ email })) {
    const code = String(crypto.randomInt(1000000)).padStart(6, '0');
    await PasswordReset.updateOne({ email }, {
      $set: { ...hashPassword(code), tries: 0, expireAt: new Date(Date.now() + RESET_MINUTES * 60000) },
    }, { upsert: true });
    try { await sendResetCode(s, email, code, RESET_MINUTES); } catch (e) {
      console.error('Reset email failed:', e.message);
      return res.status(502).json({ error: 'Could not send the email. Please try again later or contact us.' });
    }
  }
  res.json({ ok: true });
}));

// step 2: code + new password. Also lets a Google-only student add a password (the code proves the email is theirs).
router.post('/auth/reset-password', wrap(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (password.length < 6) return res.status(400).json({ error: 'The new password needs at least 6 characters.' });
  const bad = () => res.status(400).json({ error: 'The code is wrong or has expired. Check it or request a new one.' });

  // count the try before checking the code, so parallel guesses cannot get past the limit
  const r = await PasswordReset.findOneAndUpdate(
    { email, expireAt: { $gt: new Date() }, tries: { $lt: RESET_TRIES } }, { $inc: { tries: 1 } }).lean();
  if (!r || !checkPassword(String(req.body?.code || '').trim(), r.salt, r.hash)) return bad();
  if (!(await PasswordReset.findOneAndDelete({ email, hash: r.hash }))) return bad(); // each code works once

  const user = await User.findOneAndUpdate({ email }, { $set: hashPassword(password) }, { new: true });
  if (!user) return bad();
  // log this student out everywhere else (sessions are stored as JSON text)
  await mongoose.connection.collection('sessions').deleteMany({ session: { $regex: `"userId":"${user.id}"` } });
  await loginLimiter.reset(req.ip + '|' + email);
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
