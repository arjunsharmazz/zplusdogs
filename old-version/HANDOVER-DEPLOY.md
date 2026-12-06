# Zed Plus KENNEL — Developer Handover & Deployment Guide

Is guide se developer website ko live server par laga sakta hai.
(This guide tells the developer how to put the website live.)

---

## 1. What this project is

- **Website + course platform** for Zed Plus KENNEL (Meerut, UP).
- **Stack:** Node.js 20.12+ (22 recommended) + Express. No build step, no external database.
- **Data:** saved in `data/db.json` (created automatically on first start from `data/seed.js`).
- **Uploads** (course thumbnails, client photos): `public/uploads/`.
- **Payments:** Razorpay (server-side order + signature verification). Without keys it runs in demo mode.

Pages: Home, About, Our Breeding, Dog Training, Courses, Course detail (first lesson free, rest unlocked after
payment), Clients, Contact, Student Login/Register, My Courses, Privacy, Terms, Admin panel.

## 2. Admin login (already set)

- URL: `https://YOUR-DOMAIN/admin/login` (also the "Admin Login" link in the footer)
- Admin email is already in `.env` (`ADMIN_EMAIL`). The password is stored only as a hash
  (`ADMIN_PASSWORD_HASH`). **The owner knows the password. Ask the owner, not this file.**
- Only one admin account. 5 wrong attempts = that device is blocked for 15 minutes.
- To change the admin email or password on the server: `npm run set-admin`, then restart.

## 3. Run locally (test first)

```bash
npm install
npm start
# open http://localhost:3000
```

## 4. Deploy on a VPS (Hostinger VPS / DigitalOcean / AWS Lightsail – recommended)

```bash
# on the server (Ubuntu), Node 22 installed
unzip ZedPlus-Kennel-Website.zip && cd ZedPlus-Kennel-Website
npm install --omit=dev
nano .env              # set NODE_ENV=production, SITE_URL=https://your-domain, Razorpay keys (or add keys later in Admin > Settings)
npm install -g pm2
pm2 start server.js --name zedplus
pm2 save && pm2 startup
```

Then put **Nginx** in front with HTTPS (Let's Encrypt / certbot), proxying to `http://127.0.0.1:3000`:

```nginx
server {
  server_name your-domain.com www.your-domain.com;
  client_max_body_size 10M;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

`sudo certbot --nginx -d your-domain.com -d www.your-domain.com`

## 5. Deploy on Render / Railway (no server management)

- New **Web Service** from this folder (push it to a private GitHub repo first).
- Build command: `npm install` · Start command: `npm start`
- Add the `.env` values as **Environment Variables** (ADMIN_EMAIL, ADMIN_PASSWORD_HASH, SESSION_SECRET,
  NODE_ENV=production, SITE_URL, WHATSAPP_NUMBER, CONTACT_PHONE, Razorpay keys).
- **Important:** add a **persistent disk** and keep `data/` and `public/uploads/` on it. Without a disk,
  courses, sales, students and uploads are lost on every restart/deploy.

> Shared hosting that only supports PHP/HTML (normal cPanel plans) will **not** run this site.
> It needs Node.js hosting (VPS, Render, Railway, or Hostinger "Node.js" plan).

## 6. Razorpay (payments)

1. Owner creates/opens the Razorpay account and finishes KYC.
2. Razorpay Dashboard → Account & Settings → **API Keys** → generate keys.
3. Paste Key ID + Key Secret in **Admin → Settings / Payments** (or in `.env`).
   Test with `rzp_test_` keys first, then switch to `rzp_live_` keys.
4. A course unlocks only after the server verifies the Razorpay payment signature.

## 7. Before going live – checklist

- [ ] `NODE_ENV=production` and HTTPS working
- [ ] Admin login works with the owner's password
- [ ] Razorpay test payment unlocks a course, then switch to live keys
- [ ] Replace the 3 **sample courses** with real ones (Admin → Courses)
- [ ] Review Privacy Policy / Terms text (`public/privacy.html`, `public/terms.html`)
- [ ] Items in `docs/03-VERIFICATION-AND-CORRECTIONS.md` confirmed by the owner (clients' permission etc.)
- [ ] Optional home-page photos: `public/img/malinois-portrait.jpg`, `public/img/arun-with-dog.jpg`
      (if missing, the page uses other photos automatically)
- [ ] Daily backup of `data/db.json` and `public/uploads/`

## 8. Folder map

| Path | What |
|---|---|
| `server.js` | Backend: pages, courses, student login, Razorpay, admin API |
| `public/` | All pages (HTML), `css/`, `js/`, `img/`, `admin/` (admin panel) |
| `data/seed.js` | Starter content used on first run |
| `scripts/set-admin.js` | Set/change admin email + password (`npm run set-admin`) |
| `docs/` | Content brief, AI Studio prompt, verification notes |
| `.env` | Settings (admin login hash, session secret, contact, Razorpay). **Keep private.** |
