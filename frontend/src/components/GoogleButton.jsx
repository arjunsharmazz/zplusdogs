// "Continue with Google" button (Google Identity Services).
// Google gives the browser a signed ID token; the backend verifies it and starts the session.
import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useSite } from '../context/SiteContext';

let gsiPromise;
function loadGsi() {
  if (window.google?.accounts?.id) return Promise.resolve();
  gsiPromise ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = res;
    s.onerror = () => { gsiPromise = null; rej(new Error('Could not load Google sign-in.')); };
    document.head.appendChild(s);
  });
  return gsiPromise;
}

export default function GoogleButton({ onSuccess, onError, text = 'continue_with' }) {
  const { config } = useSite();
  const ref = useRef(null);
  const cb = useRef({ onSuccess, onError });
  cb.current = { onSuccess, onError };
  const [failed, setFailed] = useState(false);
  const clientId = config.googleClientId;

  useEffect(() => {
    if (!clientId) return undefined;
    let cancelled = false;
    loadGsi().then(() => {
      if (cancelled || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            const user = await api('/api/auth/google', { method: 'POST', body: { credential } });
            cb.current.onSuccess?.(user);
          } catch (e) { cb.current.onError?.(e.message); }
        },
        ux_mode: 'popup',
      });
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      window.google.accounts.id.renderButton(ref.current, {
        type: 'standard', theme: dark ? 'filled_black' : 'outline', size: 'large', text, shape: 'pill',
        width: Math.min(ref.current.offsetWidth || 360, 400),
      });
    }).catch(() => setFailed(true));
    return () => { cancelled = true; };
  }, [clientId, text]);

  if (!clientId) return null;
  return (
    <>
      <div className="gsi-wrap" ref={ref} />
      {failed && <p className="muted" style={{ fontSize: '.85rem', textAlign: 'center' }}>Google sign-in could not load. Check your connection.</p>}
      <div className="auth-or"><span>or</span></div>
    </>
  );
}
