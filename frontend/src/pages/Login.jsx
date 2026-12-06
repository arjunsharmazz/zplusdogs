import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/hooks';
import { safeNext } from '../lib/utils';
import { useSite } from '../context/SiteContext';
import GoogleButton from '../components/GoogleButton';

export default function Login() {
  usePageMeta('Login');
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'), '/my-courses');
  const navigate = useNavigate();
  const { setMe } = useSite();
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  function tab(isSignup) { setSignup(isSignup); setError(''); }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = signup ? form : { email: form.email, password: form.password };
      const user = await api(signup ? '/api/auth/signup' : '/api/auth/login', { method: 'POST', body });
      setMe(user);
      navigate(next);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-side"><div className="txt">
        <div className="eyebrow" style={{ color: '#ff4a4f' }}>Zed Plus Learning</div>
        <h2>Learn From a Working-Dog Kennel</h2>
        <p style={{ color: '#ddd' }}>Access your courses anytime — your purchases stay in your account.</p>
      </div></div>
      <div className="auth-main">
        <div className="auth-box">
          <div className="tabs">
            <button type="button" className={!signup ? 'active' : ''} onClick={() => tab(false)}>Login</button>
            <button type="button" className={signup ? 'active' : ''} onClick={() => tab(true)}>Create Account</button>
          </div>
          {error && <div className="alert err show">{error}</div>}
          <GoogleButton text={signup ? 'signup_with' : 'continue_with'}
            onSuccess={user => { setMe(user); navigate(next); }} onError={setError} />
          <form onSubmit={submit} key={signup ? 'signup' : 'login'}>
            {signup && <div className="field"><label htmlFor="sn">Full name</label><input id="sn" required autoComplete="name" value={form.name} onChange={set('name')} /></div>}
            <div className="field"><label htmlFor="em">Email</label><input id="em" type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></div>
            {signup && <div className="field"><label htmlFor="sp">Phone / WhatsApp</label><input id="sp" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} /></div>}
            <div className="field">
              <label htmlFor="pw">{signup ? 'Password (min 6 characters)' : 'Password'}</label>
              <input id="pw" type="password" required minLength={signup ? 6 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} />
            </div>
            <button className="btn btn-red btn-block" type="submit" disabled={busy}>{signup ? 'Create Account' : 'Login'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
