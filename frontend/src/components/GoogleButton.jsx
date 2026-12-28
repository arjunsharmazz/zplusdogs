// "Continue with Google" button (Google Identity Services).
// Google's own button cannot be styled, so it lies invisibly on top of ours (.gsi-hit) and receives the real click.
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

const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export default function GoogleButton({ onSuccess, onError, text = 'continue_with' }) {
  const { config } = useSite();
  const ref = useRef(null);
  const cb = useRef({ onSuccess, onError });
  cb.current = { onSuccess, onError };
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const clientId = config.googleClientId;

  useEffect(() => {
    if (!clientId) return undefined;
    let cancelled = false, ro;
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
      const hit = ref.current, box = hit.parentElement;
      const width = Math.max(200, Math.min(box.clientWidth, 400)); // Google allows 200–400px, 40px high
      hit.style.width = width + 'px';
      window.google.accounts.id.renderButton(hit, {
        type: 'standard', size: 'large', text, width,
      });
      // stretch it so that every part of our button is clickable
      const fit = () => { hit.style.transform = `scale(${box.clientWidth / width}, ${box.clientHeight / 40})`; };
      fit();
      if ('ResizeObserver' in window) { ro = new ResizeObserver(fit); ro.observe(box); }
      setReady(true);
    }).catch(() => setFailed(true));
    return () => { cancelled = true; ro?.disconnect(); };
  }, [clientId, text]);

  if (!clientId) return null;
  return (
    <>
      <div className={'gsi-wrap' + (ready ? ' ready' : '')}>
        <div className="gsi-face" aria-hidden="true"><GoogleLogo />{text === 'signup_with' ? 'Sign up with Google' : 'Continue with Google'}</div>
        <div className="gsi-hit" ref={ref} />
      </div>
      {failed && <p className="muted" style={{ fontSize: '.85rem', textAlign: 'center' }}>Google sign-in could not load. Check your connection.</p>}
      <div className="auth-or"><span>or</span></div>
    </>
  );
}
