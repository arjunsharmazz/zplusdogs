# Zed Plus KENNEL — Website + Course Platform

Public website (Home, About, Our Breeding, Dog Training, Courses, Contact), paid video courses
(first lesson free, rest unlocked after payment), student accounts, Razorpay payments and an admin panel.

## What's in this folder

| Path | Contents |
|---|---|
| `public/` | All website pages (HTML), styles (`css/`), scripts (`js/`), admin panel (`admin/`) |
| `public/img/` | All photos used: dogs, training, founder Arun Kumar, logo |
| `server.js` | Backend: courses, student login, Razorpay payments, admin API |
| `data/seed.js` | Sample starter courses (loaded on first run) |
| `docs/01-CONTENT-BRIEF.md` | Full website content (all text) |
| `docs/02-AI-STUDIO-PROMPT.md` | Prompt to rebuild the site in Google AI Studio |
| `docs/03-VERIFICATION-AND-CORRECTIONS.md` | What was verified, what was corrected, what the owner must still confirm |
| `docs/reference-design.webp` | UI design reference image |
| `.env.example` | Settings template — copy to `.env` |

## Run it

```bash
npm install
cp .env.example .env     # then edit .env: admin password, Razorpay keys, email
npm start
```

- Website: http://localhost:3000
- Admin login page: http://localhost:3000/admin/login  (login = `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`)

Requires Node.js 20.12 or newer.

## Settings (`.env`)

| Key | What it is |
|---|---|
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin panel login — **change the password before going live** |
| `SESSION_SECRET` | Random secret for login cookies |
| `WHATSAPP_NUMBER` | Country code + number, digits only (e.g. `919876543210`) |
| `CONTACT_PHONE`, `CONTACT_EMAIL` | Shown in header, footer and contact page |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | From Razorpay Dashboard → Settings → API Keys |

**Payments:** with Razorpay keys empty the site runs in **demo mode** (a "Simulate Payment" button, no money taken,
shown as "Demo" in admin Sales). Add `rzp_test_…` keys to test real checkout, then `rzp_live_…` keys to go live.
Payment signature is verified on the server before a course is unlocked.

## Admin panel

**Login:** open `/admin/login` (also linked as "Admin Login" in the website footer). Only ONE admin account exists.
The password is stored only as a secure hash (`ADMIN_PASSWORD_HASH` in `.env`). After 5 wrong tries, that
device is blocked from logging in for 15 minutes. To change the admin email or password, run `npm run set-admin`
and restart the server.


- **Dashboard** – revenue, sales, students, courses
- **Add Course / Edit** – thumbnail upload, title, subtitle, category (course type), level, language,
  instructor, **tags**, price + MRP, description, "What you'll learn" points, lessons (title, duration, summary, video link),
  per-video choice **Play on website** or **Open on YouTube**, reorder lessons, publish/draft
- **Clients** – add / edit / hide / delete clients (name, designation, photo, breed, service, testimonial, order,
  featured on home page). Shown on the public `/clients` page.
- **Settings / Payments** – paste Razorpay Key ID + Key Secret here (no need to edit `.env`), WhatsApp, phone, email.
  The secret is stored on the server only and never shown again.
- **Sales, Students, Enquiries** (contact form submissions, WhatsApp/call buttons)

Lesson 1 of every course is always free. Video links can be YouTube (use **Unlisted**), Vimeo or a direct `.mp4` URL.
Locked video links are never sent to the browser until the student has bought the course.

> Note: a buyer can still copy an unlisted YouTube link and share it. For stronger protection use
> Vimeo (domain-restricted embeds) or Bunny Stream / similar.

## Replace before launch

- **Logo:** the real logo is `public/img/logo.png` (original kept as `logo-original.jpg`).
- **Home page photos:** `public/img/malinois-portrait.jpg` (hero dog) and `public/img/arun-with-dog.jpg` (founder section).
  If a file is missing the page falls back to another photo automatically.
- Contact details + WhatsApp in `.env`; social links in `public/js/app.js` (footer).
- Privacy Policy / Terms text (`public/privacy.html`, `public/terms.html`) — template text.
- Verify the founder's qualifications and Mack/Zed claims (per the content brief).
- Starter courses come from `data/seed.js` on first run; edit or delete them in the admin panel.

## Data & hosting

- All data is stored in `data/db.json`; uploaded thumbnails in `public/uploads/`. **Back up both.**
- Host on any Node.js server/VPS (e.g. Hostinger VPS, DigitalOcean, Render with a persistent disk) behind HTTPS.
- On the live HTTPS server set `NODE_ENV=production` in `.env` (turns on secure cookies and proxy support).
- Step-by-step deployment: see `HANDOVER-DEPLOY.md`.
- For large traffic, move from the JSON file to a database (MongoDB/Postgres) and a session store.
