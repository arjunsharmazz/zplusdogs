import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/hooks';
import { safeNext } from '../lib/utils';
import { useSite } from '../context/SiteContext';
import GoogleButton from '../components/GoogleButton';
import ForgotPassword from '../components/ForgotPassword';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  usePageMeta('Login');
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'), '/my-courses');
  const navigate = useNavigate();
  const { setMe, config } = useSite();
  const [signup, setSignup] = useState(false);
  const [forgot, setForgot] = useState(false);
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
      loggedIn(user);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  function loggedIn(user) { setMe(user); navigate(next); }

  return (
    <div className="auth-wrap">
      <div className="auth-side"><div className="txt">
        <div className="eyebrow" style={{ color: '#ff4a4f' }}>Zed Plus Learning</div>
        <h2>Learn From a Working-Dog Kennel</h2>
        <p style={{ color: '#ddd' }}>Access your courses anytime — your purchases stay in your account.</p>
      </div></div>
      <div className="auth-main">
        <div className="auth-box">
          {forgot ? <ForgotPassword initialEmail={form.email} onDone={loggedIn} onBack={() => { setForgot(false); setError(''); }} /> : <>
          <div className="tabs">
            <button type="button" className={!signup ? 'active' : ''} onClick={() => tab(false)}>Login</button>
            <button type="button" className={signup ? 'active' : ''} onClick={() => tab(true)}>Create Account</button>
          </div>
          {error && <div className="alert err show">{error}</div>}
          <GoogleButton text={signup ? 'signup_with' : 'continue_with'}
            onSuccess={loggedIn} onError={setError} />
          <form onSubmit={submit} key={signup ? 'signup' : 'login'}>
            {signup && <div className="field"><label htmlFor="sn">Full name</label><input id="sn" required autoComplete="name" value={form.name} onChange={set('name')} /></div>}
            <div className="field"><label htmlFor="em">Email</label><input id="em" type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></div>
            {signup && <div className="field"><label htmlFor="sp">Phone / WhatsApp</label><input id="sp" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} /></div>}
            <div className="field">
              <label htmlFor="pw">{signup ? 'Password (min 6 characters)' : 'Password'}</label>
              <PasswordInput id="pw" required minLength={signup ? 6 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} />
            </div>
            <button className="btn btn-red btn-block" type="submit" disabled={busy}>{signup ? 'Create Account' : 'Login'}</button>
          </form>
          {!signup && config.passwordReset && (
            <div className="auth-links"><button type="button" className="text-btn" onClick={() => setForgot(true)}>Forgot password?</button></div>
          )}
          </>}
        </div>
      </div>
    </div>
  );
}
