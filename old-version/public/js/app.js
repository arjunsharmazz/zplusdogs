// Shared layout + helpers for every public page
(function () {
  const LOGO = '/img/logo.png'; // put your logo file here (falls back to logo.svg)

  const ICONS = {
    sun: '<svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.3-.3-.3-.6-.5zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></svg>',
    level: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 20v-6M12 20V9M19 20V4"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    paw: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="5.8" r="2.2"/><circle cx="14" cy="5.8" r="2.2"/><circle cx="18" cy="10" r="2.2"/><path d="M12 11c-3 0-6.5 4.5-6.5 7.2C5.5 20 7 21 8.6 21c1.4 0 2.2-.8 3.4-.8s2 .8 3.4.8c1.6 0 3.1-1 3.1-2.8C18.5 15.5 15 11 12 11z"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.5 20 6v6c0 5-3.4 8.6-8 9.5C7.4 20.6 4 17 4 12V6z"/><path d="m8.5 12 2.5 2.5 4.5-5" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5.5C3 4.7 3.7 4 4.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H3zM21 5.5c0-.8-.7-1.5-1.5-1.5H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="6"/><path d="M8.5 10 6 3h4l2 4 2-4h4l-2.5 7"/><path d="m12 12.5.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3.5h3.5l2 5-2.5 1.5a11 11 0 0 0 6 6l1.5-2.5 5 2V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5.5a2 2 0 0 1 2-2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.7 15V9l5.8 3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.6V12h2.7v9.8H14V12h2.7l.4-3.5z"/></svg>',
  };

  // ---------- theme ----------
  const root = document.documentElement;
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('zp-theme', t); } catch { /* storage blocked */ }
  }

  // ---------- helpers ----------
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  async function api(url, opts = {}) {
    const o = { credentials: 'same-origin', ...opts };
    if (o.body && !(o.body instanceof FormData) && typeof o.body !== 'string') {
      o.headers = { 'Content-Type': 'application/json', ...(o.headers || {}) };
      o.body = JSON.stringify(o.body);
    }
    const r = await fetch(url, o);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: r.status });
    return data;
  }
  function ytId(url) {
    const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
  }
  function embedHtml(url, autoplay = true) {
    const id = ytId(url);
    if (id) return `<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1${autoplay ? '&autoplay=1' : ''}" title="Video" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    const vm = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vm) return `<iframe src="https://player.vimeo.com/video/${vm[1]}${autoplay ? '?autoplay=1' : ''}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    if (/\.(mp4|webm|m3u8)(\?|$)/i.test(url)) return `<video src="${esc(url)}" controls ${autoplay ? 'autoplay' : ''} controlslist="nodownload" playsinline></video>`;
    return `<iframe src="${esc(url)}" allowfullscreen></iframe>`;
  }

  function courseCard(c) {
    return `<a class="course-card reveal" href="/course?c=${encodeURIComponent(c.slug)}">
      <div class="course-thumb"><img src="${esc(c.thumbnail)}" alt="${esc(c.title)}" loading="lazy">
        <span class="chip">${esc(c.category)}</span>${c.owned ? '<span class="chip owned">Enrolled</span>' : ''}</div>
      <div class="course-body">
        <h3>${esc(c.title)}</h3>
        <div class="sub">${esc(c.subtitle || '')}</div>${(c.tags || []).length ? `<div class="tag-row">${c.tags.slice(0, 4).map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="course-meta"><span>${ICONS.video}${c.lessonCount} Lessons</span><span>${ICONS.level}${esc(c.level)}</span><span>${ICONS.globe}${esc(c.language || '')}</span></div>
        <div class="instructor"><img src="/img/arun-kumar.webp" alt="" style="object-position:center top">By <b>${esc(c.instructor || 'Arun Kumar')}</b></div>
        <div class="course-foot">
          <div class="price">${Number(c.price) ? inr(c.price) : 'Free'}${c.mrp > c.price ? `<s>${inr(c.mrp)}</s>` : ''}</div>
          <span class="btn btn-red btn-sm">${c.owned ? 'Continue' : 'Start Learning'}</span>
        </div>
      </div></a>`;
  }

  // ---------- layout ----------
  const NAV = [['/', 'Home'], ['/about', 'About'], ['/breeding', 'Our Breeding'], ['/training', 'Dog Training'], ['/courses', 'Courses'], ['/clients', 'Clients'], ['/contact', 'Contact']];
  const here = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  const isActive = href => href === '/' ? here === '/' : here.startsWith(href) || (href === '/courses' && here.startsWith('/course'));
  const links = NAV.map(([h, t]) => `<a href="${h}" class="${isActive(h) ? 'active' : ''}">${t}</a>`).join('');

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="topbar"><div class="container">
      <span class="tag">Purposeful Breeding • Working-Dog Development • Professional Dog Training</span>
      <span>Meerut, Uttar Pradesh &nbsp;·&nbsp; <a href="#" data-cfg="phone-link"><span data-cfg="phone"></span></a> &nbsp;·&nbsp; Since 2014</span>
    </div></div>
    <div class="container nav">
      <a class="brand" href="/"><img src="${LOGO}" alt="Zed Plus KENNEL" onerror="this.onerror=null;this.src='/img/logo.svg'"><span class="brand-text">Zed Plus<small>Kennel</small></span></a>
      <nav class="nav-links" aria-label="Main">${links}</nav>
      <div class="nav-actions">
        <button class="icon-btn" id="themeToggle" aria-label="Toggle dark mode">${ICONS.moon}${ICONS.sun}</button>
        <a class="account-link" id="accountLink" href="/login">Login</a>
        <a class="btn btn-red btn-sm hide-md" href="/courses">Paid Courses</a>
        <button class="icon-btn menu-btn" id="menuOpen" aria-label="Open menu">${ICONS.menu}</button>
      </div>
    </div>`;
  document.body.prepend(header);

  const mm = document.createElement('div');
  mm.className = 'mobile-menu';
  mm.innerHTML = `<div class="mm-head"><a class="brand" href="/"><img src="${LOGO}" alt="" onerror="this.onerror=null;this.src='/img/logo.svg'"><span class="brand-text">Zed Plus<small>Kennel</small></span></a>
    <button class="icon-btn" id="menuClose" aria-label="Close menu">${ICONS.close}</button></div>
    <nav>${links}<a href="/my-courses" id="mmAccount">My Courses</a></nav>
    <a class="btn btn-red btn-block" href="/courses">Paid Courses</a>`;
  document.body.appendChild(mm);

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `<div class="container"><div class="footer-grid">
      <div><a class="brand" href="/"><img src="${LOGO}" alt="" onerror="this.onerror=null;this.src='/img/logo.svg'"><span class="brand-text">Zed Plus<small>Kennel</small></span></a>
        <div class="footer-tag">We believe in generations' development — not genetics alone.</div>
        <p style="font-size:.9rem">Purposeful breeding, practical dog training and handler education since 2014. Meerut, Uttar Pradesh, India.</p>
        <div class="socials"><a href="https://www.youtube.com/@zedplus_arun" target="_blank" rel="noopener" aria-label="YouTube">${ICONS.yt}</a><a href="https://www.instagram.com/zed_plus_kennel/" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.ig}</a></div></div>
      <div><h4>Explore</h4><ul>${NAV.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>
      <div><h4>Learn</h4><ul><li><a href="/courses">Paid Video Courses</a></li><li><a href="/training">Puppy Training</a></li><li><a href="/training#working">Working-Dog Training</a></li><li><a href="/training#trainer">Trainer Education</a></li><li><a href="/my-courses">My Courses</a></li></ul></div>
      <div><h4>Contact</h4><ul>
        <li><a href="#" data-cfg="phone-link"><span data-cfg="phone"></span></a></li>
        <li><a href="#" data-cfg="email-link"><span data-cfg="email"></span></a></li>
        <li><a href="#" data-cfg="wa-link">Chat on WhatsApp</a></li>
        <li><a href="/contact" class="btn btn-red btn-sm" style="margin-top:8px">Send Enquiry</a></li></ul></div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} Zed Plus KENNEL. All rights reserved.</span><span><a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms</a> · <a href="/admin/login" rel="nofollow">Admin Login</a></span></div></div>`;
  document.body.appendChild(footer);

  const wa = document.createElement('a');
  wa.className = 'wa-float'; wa.target = '_blank'; wa.rel = 'noopener'; wa.href = '#';
  wa.setAttribute('aria-label', 'Chat on WhatsApp'); wa.innerHTML = ICONS.wa; wa.dataset.cfg = 'wa-link';
  document.body.appendChild(wa);

  document.getElementById('themeToggle').onclick = () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  document.getElementById('menuOpen').onclick = () => mm.classList.add('open');
  document.getElementById('menuClose').onclick = () => mm.classList.remove('open');

  // config (WhatsApp/phone/email)
  const cfgReady = api('/api/config').then(cfg => {
    const waUrl = cfg.whatsapp ? `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent('Hello Zed Plus KENNEL, I would like to know more.')}` : '/contact';
    document.querySelectorAll('[data-cfg="wa-link"]').forEach(a => { a.href = waUrl; a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-cfg="phone"]').forEach(e => e.textContent = cfg.phone);
    document.querySelectorAll('[data-cfg="phone-link"]').forEach(a => a.href = 'tel:' + cfg.phone.replace(/\s/g, ''));
    document.querySelectorAll('[data-cfg="email"]').forEach(e => e.textContent = cfg.email);
    document.querySelectorAll('[data-cfg="email-link"]').forEach(a => { if (cfg.email) a.href = 'mailto:' + cfg.email; else (a.closest('li') || a).hidden = true; });
    return cfg;
  }).catch(() => ({}));

  const meReady = api('/api/auth/me').then(me => {
    const a = document.getElementById('accountLink');
    if (me) { a.textContent = 'My Courses'; a.href = '/my-courses'; }
    else document.getElementById('mmAccount').textContent = 'Login / Sign up', document.getElementById('mmAccount').href = '/login';
    return me;
  }).catch(() => null);

  // scroll reveal
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 }) : null;
  function reveal(scope = document) {
    scope.querySelectorAll('.reveal:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  }
  reveal();

  // click-to-play YouTube cards
  document.addEventListener('click', e => {
    const card = e.target.closest('.video-card[data-video]');
    if (card && !card.querySelector('iframe')) card.innerHTML = embedHtml(card.dataset.video);
  });
  document.querySelectorAll('.video-card[data-video]').forEach(card => {
    const id = ytId(card.dataset.video);
    if (id && !card.innerHTML.trim()) card.innerHTML = `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="Video thumbnail" loading="lazy"><div class="play"><span>${ICONS.play}</span></div>`;
  });

  window.ZP = { api, esc, inr, ICONS, courseCard, embedHtml, ytId, reveal, cfgReady, meReady };
})();
