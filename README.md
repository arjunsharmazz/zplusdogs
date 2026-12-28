# Zed Plus KENNEL — React + Node.js

Live site: **https://www.zedpluskennel.com**

Public website (Home, About, Our Breeding, Dog Training, Courses, Clients, Contact), paid video courses
(all videos locked until the course is bought; admin can mark free preview lessons), student accounts, Razorpay payments and an admin panel.

```
zplus/
├── backend/          Node.js + Express API
│   ├── server.js         entry point
│   ├── src/
│   │   ├── config.js     reads .env
│   │   ├── db.js         MongoDB connection, first-run import, image storage (GridFS)
│   │   ├── models.js     MongoDB schemas (users, courses, orders, purchases, …)
│   │   ├── utils.js      passwords, settings, course/client serializers
│   │   ├── middleware.js auth guards + image upload (multer)
│   │   ├── app.js        express app (also serves frontend/dist in production)
│   │   └── routes/       public.js · auth.js · checkout.js · admin.js
│   ├── data/seed.js      starter courses + clients (used on first run of an empty database)
│   ├── scripts/          set-admin.js (admin login) · migrate.js (old db.json → MongoDB)
│   └── .env              settings (copy from .env.example)
├── frontend/         React (Vite + React Router)
│   ├── public/img/       all photos + logo
│   └── src/
│       ├── main.jsx, App.jsx (routes)
│       ├── context/      SiteContext (contact config + logged-in student)
│       ├── components/   Layout (header/footer), CourseCard, Video, Sections, Icons
│       ├── pages/        Home, About, Breeding, Training, Courses, Course, Clients, Contact, Login, MyCourses, Legal
│       ├── admin/        AdminLayout, AdminLogin, Dashboard/Courses/Sales/Students/Enquiries, CourseEditor, Clients, Settings
│       ├── lib/          api.js (fetch wrapper), utils.js, hooks.js
│       └── styles/       style.css (site), admin.css (admin panel, loaded only on /admin)
├── docs/             content brief, design reference
└── old-version/      the previous HTML + Express version (kept for reference)
```

## Run in development

Requires Node.js 20.19 or newer and a MongoDB database (e.g. a free MongoDB Atlas cluster).
Put its connection string in `backend/.env` as `MONGODB_URI=…`.

```bash
npm run install:all     # installs backend + frontend packages (first time only)
npm run dev             # starts both
```

- Website: http://localhost:5173
- Admin panel: http://localhost:5173/admin/login (login set with `npm run set-admin`, stored in MongoDB)
- API: http://localhost:5000/api/… (the React dev server forwards `/api` and `/uploads` to it)

Or run them separately: `cd backend && npm run dev` and `cd frontend && npm run dev`.

## Live setup

| Part | Where | Settings |
|---|---|---|
| Frontend | **Vercel** — https://www.zedpluskennel.com | Uses `vercel.json`: builds `frontend`, and forwards `/api`, `/uploads`, `/sitemap.xml`, `/robots.txt` to the Render backend (so login cookies and images work on the same domain) |
| Backend | **Render** — https://zplusdogs.onrender.com | Root Directory `backend` · Build `npm install` · Start `npm start` · Health check `/api/health` |
| Database | **MongoDB Atlas** | Network Access must allow `0.0.0.0/0` (Render has no fixed IP) |

Render environment variables: `MONGODB_URI`, `NODE_ENV=production`, `SESSION_SECRET`, `NODE_VERSION=22`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
If the Render address is different, change it in `vercel.json` (and `frontend/vercel.json`).

## Settings (`backend/.env`)

| Key | What it is |
|---|---|
| `PORT` | API port (default 5000) |
| `SITE_URL` | Public website address, used in `/sitemap.xml` and `/robots.txt` (default `https://www.zedpluskennel.com`) |
| `MONGODB_URI` | **Required.** MongoDB connection string (Atlas → Connect → Drivers) |
| `MONGODB_DB` | Optional database name (default: name in the URI, else `zedplus`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` | Used once to create the admin in an empty database. Change the login with `npm run set-admin` (saved in MongoDB) |
| `SESSION_SECRET` | Random secret for login cookies |
| `WHATSAPP_NUMBER`, `CONTACT_PHONE`, `CONTACT_EMAIL` | Shown on the site (can also be changed in Admin → Settings) |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay keys (can also be added in Admin → Settings). Empty = demo mode locally; with `NODE_ENV=production` paid checkout is disabled until keys are added |
| `RAZORPAY_WEBHOOK_SECRET` | Optional backup unlock. Razorpay → Webhooks → URL `https://YOUR-SITE/api/checkout/webhook`, events `payment.captured`, `order.paid` |
| `GOOGLE_CLIENT_ID` | Google login (can also be added in Admin → Settings). Google Cloud Console → Credentials → OAuth client ID (Web application); add your site URL (and `http://localhost:5173` for local) under *Authorised JavaScript origins*. Empty = Google button hidden |
| `BREVO_API_KEY` | Forgot-password emails (can also be added in Admin → Settings). Brevo → SMTP & API → API Keys, permission *Transactional email: All*. Empty = "Forgot password?" hidden |
| `BREVO_SENDER_EMAIL` | Sender address (default `no-reply@` + website domain); its domain must be verified in Brevo |

## How course access works

- Every lesson is **locked** until the student buys the course. The admin can tick **Free preview** on any lesson.
- Locked lessons never send their YouTube link to the browser.
- Razorpay payment → server verifies the payment signature → all videos of that course unlock for that student.

## Data

Everything is stored in MongoDB (database from `MONGODB_URI`):

| Collection | What |
|---|---|
| `users` | student accounts (email/password hash or Google id) |
| `admins` | the admin login (password hash) |
| `sessions` | login sessions (students + admin), auto-deleted after 30 days |
| `loginattempts` | wrong-password counters (auto-deleted) |
| `passwordresets` | forgot-password codes (hashed, auto-deleted after 10 minutes) |
| `courses` | courses with their lessons |
| `orders` | every payment attempt (Razorpay or demo), `created` → `paid` |
| `purchases` | who owns which course — this is what unlocks the videos |
| `enquiries` | contact-form messages |
| `clients` | clients / testimonials |
| `settings` | Admin → Settings (Razorpay keys, Google client id, Brevo key, contact details) |
| `uploads.files`, `uploads.chunks` | uploaded images (GridFS), served at `/uploads/<name>` |

The first time the server starts with an empty database it copies in the old `backend/data/db.json` and
`backend/uploads/` (or the starter data from `data/seed.js`). `npm run migrate` does the same by hand and never
overwrites records already in MongoDB. Back up the database with Atlas backups or `mongodump`.
