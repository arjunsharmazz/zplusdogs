// Admin → Payments: every checkout on the website, joined with the student and with Razorpay's own payment record
// (method, failed attempts, refunds, fees). Read-only: nothing here moves money or changes a record.
const { User, Course, Order } = require('./models');
const { getSettings, rzpKey, rzpSecret, paymentsLive, paymentMode } = require('./utils');

const MAX_ORDERS = 500;
const PAGE = 100, MAX_PAGES = 10; // Razorpay returns at most 100 payments per call

async function fetchRazorpayPayments(s) {
  const auth = 'Basic ' + Buffer.from(rzpKey(s) + ':' + rzpSecret(s)).toString('base64');
  const all = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const r = await fetch(`https://api.razorpay.com/v1/payments?count=${PAGE}&skip=${page * PAGE}`, {
      headers: { Authorization: auth }, signal: AbortSignal.timeout(15000),
    });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error('Razorpay rejected the API keys. Check them in Settings.');
    if (!r.ok) throw new Error(data?.error?.description || 'Razorpay error ' + r.status);
    all.push(...(data.items || []));
    if ((data.items || []).length < PAGE) break;
  }
  return all;
}

// one order can have several attempts (failed, then paid): the one that took the money wins, then the newest
const rank = p => (['captured', 'refunded'].includes(p.status) ? 2 : p.status === 'authorized' ? 1 : 0);
const bestFirst = (a, b) => rank(b) - rank(a) || b.created_at - a.created_at;

function statusOf(order, p) {
  if (p) {
    if (p.status === 'refunded' || p.refund_status === 'full') return 'refunded';
    if (p.amount_refunded > 0) return 'partial';
    if (p.status === 'captured') return 'paid';
    if (order.status !== 'paid') return p.status === 'authorized' ? 'authorized' : p.status === 'failed' ? 'failed' : 'created';
  }
  return order.status === 'paid' ? 'paid' : 'created';
}

async function listPayments() {
  const s = await getSettings();
  const [orders, total] = await Promise.all([
    Order.find().sort({ createdAt: -1, _id: -1 }).limit(MAX_ORDERS).lean(), Order.countDocuments(),
  ]);
  const [users, courses, rzp] = await Promise.all([
    User.find({ id: { $in: [...new Set(orders.map(o => o.userId))] } }, { id: 1, name: 1, email: 1, phone: 1 }).lean(),
    Course.find({ id: { $in: [...new Set(orders.map(o => o.courseId))] } }, { id: 1, title: 1 }).lean(),
    // if Razorpay is down the page still shows what our own database knows, plus the reason
    paymentsLive(s)
      ? fetchRazorpayPayments(s).then(items => ({ items }), e => ({ items: [], error: e.name === 'TimeoutError' ? 'Razorpay did not reply in time.' : e.message }))
      : { items: [], error: 'Razorpay keys are not added.' },
  ]);
  if (rzp.error) console.error('Razorpay payments list failed:', rzp.error);

  const u = new Map(users.map(x => [x.id, x])), c = new Map(courses.map(x => [x.id, x]));
  const byOrder = new Map();
  for (const p of rzp.items) if (p.order_id) byOrder.set(p.order_id, [...(byOrder.get(p.order_id) || []), p]);

  const rows = orders.map(o => {
    const attempts = (byOrder.get(o.id) || []).sort(bestFirst), p = attempts[0], user = u.get(o.userId);
    const status = statusOf(o, p);
    return {
      id: o.id, status,
      // orders made before `mode` was saved: known only if the current keys can see the payment
      mode: o.demo ? 'demo' : o.mode || (p ? paymentMode(s) : 'unknown'),
      amount: o.amount, refunded: (p?.amount_refunded || 0) / 100,
      fee: p?.fee ? p.fee / 100 : null, // Razorpay's fee, GST included
      createdAt: o.createdAt, paidAt: o.paidAt || null,
      paymentId: p?.id || o.paymentId || '',
      method: p?.method || '', methodDetail: p?.vpa || p?.bank || p?.wallet || '',
      failReason: status === 'failed' ? p.error_description || '' : '', attempts: attempts.length,
      // money was taken but the website never marked the order paid, so the course is still locked
      needsAttention: o.status !== 'paid' && status === 'paid',
      name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
      payerEmail: p?.email || '', payerPhone: p?.contact || '',
      courseTitle: c.get(o.courseId)?.title || '(deleted course)',
    };
  });
  return { rows, total, razorpayError: rzp.error || '' };
}

module.exports = { listPayments };
