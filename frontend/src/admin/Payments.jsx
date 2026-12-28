// Admin → Payments: who paid, how, for what, and what was refunded
import { Fragment, useState } from 'react';
import { fmtDate, inr } from '../lib/utils';
import { useAdmin, useAdminData, ViewState } from './AdminContext';

const STATUS = {
  paid: ['Paid', 'on'], refunded: ['Refunded', 'warn'], partial: ['Part refunded', 'warn'],
  authorized: ['On hold', 'warn'], failed: ['Failed', 'bad'], created: ['Not completed', 'off'],
};
const MODE = { demo: 'Demo', test: 'Test', unknown: 'Old / test' };
const METHOD = { upi: 'UPI', card: 'Card', netbanking: 'Net-banking', wallet: 'Wallet', emi: 'EMI', paylater: 'Pay later' };
const FILTERS = [
  ['all', 'All', () => true],
  ['paid', 'Paid', r => r.status === 'paid' || r.status === 'partial'],
  ['refunded', 'Refunded', r => r.refunded > 0],
  ['failed', 'Failed', r => r.status === 'failed'],
  ['pending', 'Not completed', r => r.status === 'created' || r.status === 'authorized'],
];

const digits = v => String(v || '').replace(/\D/g, '');
const waNumber = v => (digits(v).length === 10 ? '91' + digits(v) : digits(v));
const sum = (list, f) => list.reduce((t, r) => t + f(r), 0);

function Details({ r }) {
  const { toast } = useAdmin();
  const phone = r.phone || r.payerPhone, email = r.email || r.payerEmail;
  const copy = v => navigator.clipboard.writeText(v).then(() => toast('Copied'), () => toast('Could not copy', true));
  const row = (k, v, canCopy) => (v ? (
    <><dt>{k}</dt><dd>{v} {canCopy && <button className="mini" onClick={() => copy(v)}>Copy</button>}</dd></>
  ) : null);
  return (
    <div className="enq pay-detail">
      <dl>
        {row('Name', r.name)}
        {row('Mobile', r.phone)}
        {digits(r.payerPhone).slice(-10) !== digits(r.phone).slice(-10) && row('Mobile used to pay', r.payerPhone)}
        {row('Email', r.email)}
        {r.payerEmail.toLowerCase() !== r.email.toLowerCase() && row('Email used to pay', r.payerEmail)}
        {row('Course', r.courseTitle)}
        {row('Payment method', [METHOD[r.method] || r.method, r.methodDetail].filter(Boolean).join(' · '))}
        {row('Payment ID', r.paymentId, true)}
        {row('Order ID', r.id, true)}
        {row('Checkout started', fmtDate(r.createdAt))}
        {row('Paid on', fmtDate(r.paidAt))}
        {row('Razorpay fee', r.fee !== null && inr(r.fee))}
        {row('Refunded', r.refunded > 0 && inr(r.refunded))}
        {row('Failed because', r.failReason)}
        {row('Attempts', r.attempts > 1 && r.attempts)}
      </dl>
      <div className="row-actions" style={{ flexWrap: 'wrap', marginTop: 14 }}>
        {phone && <a className="mini" href={`https://wa.me/${waNumber(phone)}`} target="_blank" rel="noopener">WhatsApp</a>}
        {phone && <a className="mini" href={`tel:${phone}`}>Call</a>}
        {email && <a className="mini" href={`mailto:${email}`}>Email</a>}
        {r.paymentId && r.mode === 'live' && (
          <a className="mini" href={`https://dashboard.razorpay.com/app/payments/${encodeURIComponent(r.paymentId)}`} target="_blank" rel="noopener">Open in Razorpay (refund)</a>
        )}
      </div>
    </div>
  );
}

export default function PaymentsView() {
  const { adminApi } = useAdmin();
  const { data, error, reload } = useAdminData(() => adminApi('/api/admin/payments'), [adminApi]);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [showTest, setShowTest] = useState(false);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!data) return <ViewState error={error} />;

  const live = data.rows.filter(r => r.mode === 'live');
  const base = showTest ? data.rows : live;
  const got = live.filter(r => ['paid', 'partial', 'refunded'].includes(r.status));
  const received = sum(got, r => r.amount), refunded = sum(got, r => r.refunded);
  const attention = live.filter(r => r.needsAttention).length;
  const hidden = data.rows.length - live.length;

  const q = query.trim().toLowerCase();
  const match = FILTERS.find(f => f[0] === filter)[2];
  const list = base.filter(r => match(r) && (!q || [
    r.name, r.email, r.phone, r.payerEmail, r.payerPhone, r.paymentId, r.id, r.courseTitle,
  ].some(v => v.toLowerCase().includes(q))));

  async function refresh() { setBusy(true); await reload(); setBusy(false); }

  return (
    <>
      <div className="stats">
        <div className="stat red"><small>Received</small><b>{inr(received)}</b></div>
        <div className="stat"><small>Refunded</small><b>{inr(refunded)}</b></div>
        <div className="stat"><small>Successful payments</small><b>{got.length}</b></div>
        <div className="stat"><small>Failed payments</small><b>{live.filter(r => r.status === 'failed').length}</b></div>
      </div>

      {data.razorpayError && (
        <div className="pay-note"><b>Could not get the latest details from Razorpay:</b> {data.razorpayError} Refunds, failed payments and payment methods may be missing below.</div>
      )}
      {attention > 0 && (
        <div className="pay-note"><b>{attention} payment(s) received but the course is still locked.</b> Look for “Course locked” in the list and contact the student.</div>
      )}

      <div className="panel">
        <div className="panel-head">
          <h2>Payments ({list.length})</h2>
          <button className="mini" onClick={refresh} disabled={busy}>{busy ? 'Refreshing…' : 'Refresh'}</button>
        </div>
        <div className="pay-tools">
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search name, mobile, email or payment ID" aria-label="Search payments" />
          <div className="row-actions" style={{ flexWrap: 'wrap' }}>
            {FILTERS.map(([id, label, test]) => (
              <button key={id} className={'mini' + (filter === id ? ' sel' : '')} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label} ({base.filter(test).length})
              </button>
            ))}
          </div>
          {hidden > 0 && (
            <label className="check"><input type="checkbox" checked={showTest} onChange={e => setShowTest(e.target.checked)} />Show test / demo ({hidden})</label>
          )}
        </div>

        {list.length ? (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Date</th><th>Student</th><th>Mobile</th><th>Course</th><th>Amount</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map(r => (
                <Fragment key={r.id}>
                  <tr>
                    <td>{fmtDate(r.paidAt || r.createdAt)}</td>
                    <td><b>{r.name || '(deleted student)'}</b><br /><small className="muted">{r.email || r.payerEmail}</small></td>
                    <td style={{ whiteSpace: 'nowrap' }}>{r.phone || r.payerPhone || '—'}</td>
                    <td>{r.courseTitle}</td>
                    <td style={{ whiteSpace: 'nowrap' }}><b>{inr(r.amount)}</b>{r.refunded > 0 && <><br /><small className="muted">−{inr(r.refunded)} refund</small></>}</td>
                    <td>
                      <span className={'status ' + STATUS[r.status][1]}>{STATUS[r.status][0]}</span>
                      {MODE[r.mode] && <> <span className="status off">{MODE[r.mode]}</span></>}
                      {r.needsAttention && <> <span className="status bad">Course locked</span></>}
                      {r.method && <><br /><small className="muted">{METHOD[r.method] || r.method}</small></>}
                    </td>
                    <td><button className="mini" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? 'Close' : 'Details'}</button></td>
                  </tr>
                  {open === r.id && <tr><td colSpan={7}><Details r={r} /></td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table></div>
        ) : <div className="empty">{q || filter !== 'all' ? 'No payments match.' : 'No live payments yet. They will appear here as soon as a student starts a checkout.'}</div>}
        {data.total > data.rows.length && <p className="hint">Showing the latest {data.rows.length} of {data.total} checkouts. The totals above cover only these.</p>}
      </div>
    </>
  );
}
