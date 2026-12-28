// Public API: site config, courses, clients, enquiries
const router = require('express').Router();
const { Course, Client, Enquiry } = require('../models');
const {
  uid, wrap, getSettings, paymentsLive, googleClientId, brevoKey, contactSettings,
  ownedCourseIds, publicCourse, publicClient, sortClients,
} = require('../utils');

const NEWEST_FIRST = { createdAt: -1, _id: 1 };

router.get('/config', wrap(async (req, res) => {
  const s = await getSettings();
  res.json({
    ...contactSettings(s), paymentsLive: paymentsLive(s), googleClientId: googleClientId(s),
    passwordReset: Boolean(brevoKey(s)), // shows "Forgot password?" on the login page
  });
}));

router.get('/courses', wrap(async (req, res) => {
  const [courses, owned] = await Promise.all([
    Course.find({ published: true }).sort(NEWEST_FIRST).lean(), ownedCourseIds(req),
  ]);
  res.json(courses.map(c => publicCourse(c, req, owned)));
}));

router.get('/courses/:slug', wrap(async (req, res) => {
  const q = { slug: String(req.params.slug) };
  if (!req.session.isAdmin) q.published = true;
  const c = await Course.findOne(q).lean();
  if (!c) return res.status(404).json({ error: 'Course not found' });
  res.json(publicCourse(c, req, await ownedCourseIds(req), true));
}));

router.get('/clients', wrap(async (req, res) =>
  res.json(sortClients(await Client.find({ published: true }).sort({ _id: 1 }).lean()).map(publicClient))));

router.post('/enquiries', wrap(async (req, res) => {
  const { name, location, phone, interest, dogAge, purpose, experience } = req.body || {};
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone are required.' });
  const clip = v => String(v || '').slice(0, 1000);
  await Enquiry.create({
    id: uid(), name: clip(name), location: clip(location), phone: clip(phone), interest: clip(interest),
    dogAge: clip(dogAge), purpose: clip(purpose), experience: clip(experience), read: false,
  });
  res.json({ ok: true });
}));

module.exports = router;
