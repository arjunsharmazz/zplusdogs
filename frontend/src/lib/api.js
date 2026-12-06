// Small fetch wrapper: JSON in/out, cookies included, throws Error(message) on failure
const API_BASE = import.meta.env.VITE_API_URL || '';

export async function api(url, opts = {}) {
  const o = { credentials: 'include', ...opts };
  if (o.body && !(o.body instanceof FormData) && typeof o.body !== 'string') {
    o.headers = { 'Content-Type': 'application/json', ...(o.headers || {}) };
    o.body = JSON.stringify(o.body);
  }
  const r = await fetch(API_BASE + url, o);
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: r.status });
  return data;
}
