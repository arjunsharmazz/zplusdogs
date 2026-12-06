// Public API: site config, courses, clients, enquiries
const router = require('express').Router();
const { db, save } = require('../db');
const { uid, nowIso, paymentsLive, googleClientId, contactSettings, publicCourse, publicClient, sortClients } = require('../utils');

router.get('/config', (req, res) => res.json({ ...contactSettings(), paymentsLive: paymentsLive(), googleClientId: googleClientId() }));

router.get('/courses', (req, res) =>
  res.json(db.courses.filter(c => c.published).map(c => publicCourse(c, req))));

router.get('/courses/:slug', (req, res) => {
  const c = db.courses.find(x => x.slug === req.params.slug && (x.published || req.session.isAdmin));
  if (!c) return res.status(404).json({ error: 'Course not found' });
  res.json(publicCourse(c, req, true));
});

router.get('/clients', (req, res) =>
  res.json(sortClients(db.clients.filter(c => c.published)).map(publicClient)));

router.post('/enquiries', (req, res) => {
  const { name, location, phone, interest, dogAge, purpose, experience } = req.body || {};
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone are required.' });
  const clip = v => String(v || '').slice(0, 1000);
  db.enquiries.unshift({
    id: uid(), name: clip(name), location: clip(location), phone: clip(phone), interest: clip(interest),
    dogAge: clip(dogAge), purpose: clip(purpose), experience: clip(experience), createdAt: nowIso(), read: false,
  });
  save();
  res.json({ ok: true });
});

module.exports = router;
