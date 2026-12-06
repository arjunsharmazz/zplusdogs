export const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');

export const fmtDate = d => (d ? new Date(d).toLocaleString('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
}) : '');

export const initials = n => String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

export function ytId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}

export const ytThumb = url => (ytId(url) ? `https://i.ytimg.com/vi/${ytId(url)}/hqdefault.jpg` : null);

export function toggleTheme() {
  const root = document.documentElement;
  const t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', t);
  try { localStorage.setItem('zp-theme', t); } catch { /* storage blocked */ }
}

// only allow same-site relative redirects (prevents open redirects via ?next=)
export const safeNext = (n, fallback) => (n && n.startsWith('/') && !n.startsWith('//') ? n : fallback);
