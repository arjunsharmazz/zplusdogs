// Checkout: Razorpay orders + signature verification, free enrolment and demo mode
const crypto = require('crypto');
const router = require('express').Router();
const { User, Course, Order, Purchase } = require('../models');
const { requireUser } = require('../middleware');
const { PROD } = require('../config');
const {
  uid, wrap, safeEqual, getSettings, rzpKey, rzpSecret, rzpWebhookSecret, paymentsLive, paymentMode, hasAccess, ownedCourseIds,
} = require('../utils');

// give the student the course; the unique (userId, courseId) index makes this safe to call twice
async function grantAccess(userId, courseId, amount, extra = {}) {
  if (!courseId || !(await Course.exists({ id: courseId }))) return;
  await Purchase.updateOne(
    { userId, courseId },
    { $setOnInsert: { id: uid(), userId, courseId, amount, createdAt: new Date(), ...extra } },
    { upsert: true },
  ).catch(e => { if (e.code !== 11000) throw e; });
}

// mark an order paid exactly once; returns the order, or null if it was not found / already paid
const markPaid = (filter, paymentId) => Order.findOneAndUpdate(
  { ...filter, status: { $ne: 'paid' } },
  { $set: { status: 'paid', paidAt: new Date(), ...(paymentId ? { paymentId } : {}) } },
  { new: true },
).lean();

router.post('/checkout/course/:courseId', requireUser, wrap(async (req, res) => {
  const course = await Course.findOne({ id: String(req.params.courseId), published: true }).lean();
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const user = await User.findOne({ id: req.session.userId }).lean();
  if (!user) return res.status(401).json({ error: 'Please log in first.' });
  if (hasAccess(req, course, await ownedCourseIds(req))) return res.json({ owned: true });

  if (Number(course.price) === 0) {
    await grantAccess(user.id, course.id, 0, { method: 'free' });
    return res.json({ owned: true });
  }

  const s = await getSettings();
  if (!paymentsLive(s)) {
    // never give paid courses away on the live site just because the keys are missing
    if (PROD) return res.status(503).json({ error: 'Online payment is not available right now. Please contact us.' });
    const demoToken = uid();
    await Order.create({ id: demoToken, userId: user.id, courseId: course.id, amount: course.price, status: 'created', demo: true });
    return res.json({ demo: true, orderId: demoToken, amount: course.price, title: course.title });
  }

  const amount = Math.round(Number(course.price) * 100); // paise
  if (!(amount >= 100)) return res.status(400).json({ error: 'Course price must be at least ₹1.' }); // Razorpay minimum

  try {
    const key = rzpKey(s), secret = rzpSecret(s);
    const r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64') },
      body: JSON.stringify({
        amount, currency: 'INR', receipt: 'zp_' + uid(),
        notes: { courseId: course.id, userId: user.id },
      }),
    });
    const order = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error('Razorpay rejected the API keys. Check Key ID / Key Secret.');
    if (!r.ok) throw new Error(order?.error?.description || 'Razorpay error');
    await Order.create({ id: order.id, userId: user.id, courseId: course.id, amount: course.price, status: 'created', mode: paymentMode(s) });
    res.json({
      keyId: key, orderId: order.id, amount: order.amount, currency: 'INR', title: course.title,
      prefill: { name: user.name, email: user.email, contact: user.phone },
    });
  } catch (e) {
    console.error('Razorpay order failed:', e.message);
    res.status(502).json({ error: 'Could not start the payment. Please try again.' });
  }
}));

// Access is granted ONLY after Razorpay's payment signature is verified here.
router.post('/checkout/verify', requireUser, wrap(async (req, res) => {
  const b = req.body || {};
  const orderId = String(b.razorpay_order_id || ''), paymentId = String(b.razorpay_payment_id || '');
  const signature = String(b.razorpay_signature || '');
  if (!orderId || !paymentId || !signature) return res.status(400).json({ error: 'Payment details are missing.' });
  const s = await getSettings();
  const order = await Order.findOne({ id: orderId, userId: req.session.userId, demo: { $ne: true } }).lean();
  if (!order || !paymentsLive(s)) return res.status(400).json({ error: 'Unknown order' });
  const expected = crypto.createHmac('sha256', rzpSecret(s)).update(orderId + '|' + paymentId).digest('hex');
  if (!safeEqual(expected, signature)) return res.status(400).json({ error: 'Payment verification failed.' });
  await markPaid({ id: order.id }, paymentId);
  await grantAccess(order.userId, order.courseId, order.amount, { orderId: order.id, paymentId, method: 'razorpay' });
  res.json({ ok: true });
}));

// Demo mode only: simulates a successful payment when no Razorpay keys are configured (never on the live server).
router.post('/checkout/demo-complete', requireUser, wrap(async (req, res) => {
  if (PROD || paymentsLive(await getSettings())) return res.status(403).json({ error: 'Demo payments are disabled.' });
  const order = await Order.findOne({ id: String(req.body?.orderId || ''), userId: req.session.userId, demo: true }).lean();
  if (!order) return res.status(400).json({ error: 'Unknown order' });
  await markPaid({ id: order.id });
  await grantAccess(order.userId, order.courseId, order.amount, { orderId: order.id, method: 'demo' });
  res.json({ ok: true });
}));

// Razorpay webhook (backup): unlocks the course even if the student closed the tab right after paying.
// Razorpay Dashboard → Webhooks → URL: https://YOUR-SITE/api/checkout/webhook, events: payment.captured, order.paid
// Mounted in app.js with express.raw() because the signature is computed over the exact raw body.
async function webhook(req, res) {
  const secret = rzpWebhookSecret(await getSettings());
  if (!secret) return res.status(503).json({ error: 'Webhook secret not set' });
  const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  if (!safeEqual(expected, req.get('x-razorpay-signature') || '')) return res.status(400).json({ error: 'Invalid signature' });
  let evt;
  try { evt = JSON.parse(raw.toString('utf8')); } catch { return res.status(400).json({ error: 'Bad JSON' }); }
  const pay = evt?.payload?.payment?.entity;
  const orderId = evt?.payload?.order?.entity?.id || pay?.order_id;
  if (['payment.captured', 'order.paid'].includes(evt?.event) && orderId) {
    const order = await Order.findOne({ id: String(orderId), demo: { $ne: true } }).lean();
    if (order) {
      await markPaid({ id: order.id }, pay?.id);
      await grantAccess(order.userId, order.courseId, order.amount,
        { orderId: order.id, paymentId: pay?.id || order.paymentId, method: 'razorpay' });
    }
  }
  res.json({ ok: true });
}

module.exports = router;
module.exports.webhook = webhook;
