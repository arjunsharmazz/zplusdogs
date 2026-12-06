import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import '../styles/admin.css';
import { useBodyClass, usePageMeta } from '../lib/hooks';

export default function AdminLogin() {
  usePageMeta('Admin Login');
  useBodyClass('admin');
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // already logged in? go straight to the dashboard
  useEffect(() => {
    api('/api/admin/me').then(m => { if (m.isAdmin) navigate('/admin', { replace: true }); }).catch(() => {});
  }, [navigate]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/admin/login', { method: 'POST', body: { email, password } });
      navigate('/admin', { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div className="adm-login">
      <form className="form-card login-card" onSubmit={submit}>
        <div className="login-logo"><img src="/img/logo.png" alt="Zed Plus Working Dog logo" /></div>
        <h1 className="login-title">Admin Login</h1>
        <p className="muted" style={{ textAlign: 'center', margin: '-4px 0 22px', fontSize: '.92rem' }}>Manage courses, clients, sales and enquiries</p>
        {error && <div className="alert err show">{error}</div>}
        <div className="field" style={{ marginBottom: 14 }}><label htmlFor="ae">Admin email</label>
          <input id="ae" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="field" style={{ marginBottom: 18 }}><label htmlFor="ap">Password</label>
          <input id="ap" type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></div>
        <button className="btn btn-red btn-block" disabled={busy}>Login to Admin Panel</button>
        <p className="muted" style={{ fontSize: '.8rem', margin: '16px 0 0', textAlign: 'center' }}><Link to="/" className="red">← Back to website</Link></p>
      </form>
    </div>
  );
}
