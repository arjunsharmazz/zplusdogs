// Checkout: Razorpay orders + signature verification, free enrolment and demo mode
const crypto = require('crypto');
const router = require('express').Router();
const { db, save } = require('../db');
const { requireUser } = require('../middleware');
const { uid, nowIso, safeEqual, rzpKey, rzpSecret, rzpWebhookSecret, paymentsLive, hasAccess, userById } = require('../utils');

function grantAccess(userId, course, amount, extra = {}) {
  if (!course || db.purchases.some(p => p.userId === userId && p.courseId === course.id)) return;
  db.purchases.push({ id: uid(), userId, courseId: course.id, amount, createdAt: nowIso(), ...extra });
  save();
}

router.post('/checkout/course/:courseId', requireUser, async (req, res) => {
  const course = db.courses.find(c => c.id === req.params.courseId && c.published);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  if (hasAccess(req, course)) return res.json({ owned: true });
  const user = userById(req.session.userId);
  if (!user) return res.status(401).json({ error: 'Please log in first.' });

  if (Number(course.price) === 0) {
    grantAccess(user.id, course, 0, { method: 'free' });
    return res.json({ owned: true });
  }

  if (!paymentsLive()) {
    const demoToken = uid();
    db.orders.push({ id: demoToken, userId: user.id, courseId: course.id, amount: course.price, status: 'created', demo: true, createdAt: nowIso() });
    save();
    return res.json({ demo: true, orderId: demoToken, amount: course.price, title: course.title });
  }

  try {
    const key = rzpKey(), secret = rzpSecret();
    const r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64') },
      body: JSON.stringify({
        amount: Math.round(Number(course.price) * 100), currency: 'INR', receipt: 'zp_' + uid(),
        notes: { courseId: course.id, userId: user.id },
      }),
    });
    const order = await r.json();
    if (!r.ok) throw new Error(order?.error?.description || 'Razorpay error');
    db.orders.push({ id: order.id, userId: user.id, courseId: course.id, amount: course.price, status: 'created', createdAt: nowIso() });
    save();
    res.json({
      keyId: key, orderId: order.id, amount: order.amount, currency: 'INR', title: course.title,
      prefill: { name: user.name, email: user.email, contact: user.phone },
    });
  } catch (e) {
    console.error('Razorpay order failed:', e.message);
    res.status(502).json({ error: 'Could not start the payment. Please try again.' });
  }
});

// Access is granted ONLY after Razorpay's payment signature is verified here.
router.post('/checkout/verify', requireUser, (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const order = db.orders.find(o => o.id === razorpay_order_id && o.userId === req.session.userId && !o.demo);
  if (!order || !paymentsLive()) return res.status(400).json({ error: 'Unknown order' });
  const expected = crypto.createHmac('sha256', rzpSecret()).update(razorpay_order_id + '|' + razorpay_payment_id).digest('hex');
  if (!safeEqual(expected, razorpay_signature || '')) return res.status(400).json({ error: 'Payment verification failed.' });
  order.status = 'paid'; order.paymentId = razorpay_payment_id;
  grantAccess(order.userId, db.courses.find(c => c.id === order.courseId), order.amount,
    { orderId: order.id, paymentId: razorpay_payment_id, method: 'razorpay' });
  res.json({ ok: true });
});

// Demo mode only: simulates a successful payment when no Razorpay keys are configured.
router.post('/checkout/demo-complete', requireUser, (req, res) => {
  if (paymentsLive()) return res.status(403).json({ error: 'Demo payments are disabled.' });
  const order = db.orders.find(o => o.id === req.body?.orderId && o.userId === req.session.userId && o.demo);
  if (!order) return res.status(400).json({ error: 'Unknown order' });
  order.status = 'paid';
  grantAccess(order.userId, db.courses.find(c => c.id === order.courseId), order.amount, { orderId: order.id, method: 'demo' });
  res.json({ ok: true });
});

// Razorpay webhook (backup): unlocks the course even if the student closed the tab right after paying.
// Razorpay Dashboard → Webhooks → URL: https://YOUR-SITE/api/checkout/webhook, events: payment.captured, order.paid
// Mounted in app.js with express.raw() because the signature is computed over the exact raw body.
function webhook(req, res) {
  const secret = rzpWebhookSecret();
  if (!secret) return res.status(503).json({ error: 'Webhook secret not set' });
  const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  if (!safeEqual(expected, req.get('x-razorpay-signature') || '')) return res.status(400).json({ error: 'Invalid signature' });
  let evt;
  try { evt = JSON.parse(raw.toString('utf8')); } catch { return res.status(400).json({ error: 'Bad JSON' }); }
  const pay = evt?.payload?.payment?.entity;
  const orderId = evt?.payload?.order?.entity?.id || pay?.order_id;
  if (['payment.captured', 'order.paid'].includes(evt?.event) && orderId) {
    const order = db.orders.find(o => o.id === orderId && !o.demo);
    if (order) {
      order.status = 'paid';
      if (pay?.id) order.paymentId = pay.id;
      grantAccess(order.userId, db.courses.find(c => c.id === order.courseId), order.amount,
        { orderId: order.id, paymentId: pay?.id || order.paymentId, method: 'razorpay' });
      save();
    }
  }
  res.json({ ok: true });
}

module.exports = router;
module.exports.webhook = webhook;
