import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Sets the browser tab title (and meta description) for a page
export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | Zed Plus KENNEL` : 'Zed Plus KENNEL | Purposeful Breeding & Dog Training';
    if (description) {
      const m = document.querySelector('meta[name="description"]');
      if (m) m.setAttribute('content', description);
    }
  }, [title, description]);
}

// Adds classes to <body> while a page is mounted (e.g. "home has-mbar", "admin")
export function useBodyClass(cls) {
  useEffect(() => {
    if (!cls) return undefined;
    const list = cls.split(' ');
    document.body.classList.add(...list);
    return () => document.body.classList.remove(...list);
  }, [cls]);
}

// Scroll to top (or to #hash) on navigation
export function useScrollRestore() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
}

// Scroll-reveal animation: watches every ".reveal" element, including ones React adds later
export function useRevealObserver() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      const all = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => el.classList.add('in'));
      all();
      const mo = new MutationObserver(all);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    const scan = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); io.disconnect(); };
  }, []);
}
