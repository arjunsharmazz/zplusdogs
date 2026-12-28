// Forgot password: 1) ask for the email, 2) enter the emailed code + a new password (which also logs the student in)
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import PasswordInput from './PasswordInput';

export default function ForgotPassword({ initialEmail, onDone, onBack }) {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState(initialEmail || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds until "Resend code" is allowed again

  useEffect(() => {
    if (!wait) return undefined;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function run(fn) {
    setBusy(true); setMsg(null);
    try { await fn(); } catch (err) { setMsg({ text: err.message }); }
    setBusy(false);
  }

  const sendCode = () => run(async () => {
    await api('/api/auth/forgot-password', { method: 'POST', body: { email } });
    setSent(true); setCode(''); setWait(60);
    setMsg({ ok: true, text: `If ${email} has an account, we have sent a 6-digit code to it. Please check your spam folder too.` });
  });
  const reset = () => run(async () => {
    onDone(await api('/api/auth/reset-password', { method: 'POST', body: { email, code, password } }));
  });

  return (
    <>
      <h3>Reset Password</h3>
      {!sent && <p className="muted">Enter your account email and we will send you a code.</p>}
      {msg && <div className={`alert show ${msg.ok ? 'ok' : 'err'}`} role="status">{msg.text}</div>}
      <form onSubmit={e => { e.preventDefault(); if (sent) reset(); else sendCode(); }}>
        <div className="field"><label htmlFor="fe">Email</label>
          <input id="fe" type="email" required autoComplete="email" readOnly={sent} value={email} onChange={e => setEmail(e.target.value)} /></div>
        {sent && <>
          <div className="field"><label htmlFor="fc">6-digit code</label>
            <input id="fc" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} title="6-digit code from the email"
              value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /></div>
          <div className="field"><label htmlFor="fp">New password (min 6 characters)</label>
            <PasswordInput id="fp" required minLength={6} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></div>
        </>}
        <button className="btn btn-red btn-block" type="submit" disabled={busy}>{sent ? 'Set New Password' : 'Send Code'}</button>
      </form>
      <div className="auth-links">
        <button type="button" className="text-btn" onClick={onBack}>← Back to login</button>
        {sent && <button type="button" className="text-btn" disabled={busy || wait > 0} onClick={sendCode}>{wait ? `Resend code in ${wait}s` : 'Resend code'}</button>}
      </div>
    </>
  );
}
