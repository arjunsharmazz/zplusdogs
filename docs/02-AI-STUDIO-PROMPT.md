# Prompt for Google AI Studio (Build mode)

Use this if you want to rebuild the website in Google AI Studio. Upload the dog photos from `public/img/`, the logo,
and `docs/reference-design.webp` together with the prompt.

```text
Build a complete, production-quality website for "ZED PLUS KENNEL" — a dog breeding, dog training and online course brand based in Meerut, Uttar Pradesh, India (working since 2014). Tagline: "We believe in generations' development — not genetics alone."

TECH
- React + Vite + TypeScript + Tailwind CSS. Firebase (Auth, Firestore, Storage) as backend. Razorpay for payments (INR).
- Mobile-first, fast, SEO-friendly (title + meta description per page), clean URLs.

DESIGN
- Premium, confident, working-dog look, matching the logo: bright red #E10A0F, dark red #A10609, white, warm off-white #F7F4F2, dark brown-black text #2A1717.
- Light/Dark mode toggle in the header (remember the choice). Dark mode: background #0E0E10, cards #17171A, text #F2F0EE, red accents #FF2A2F.
- Fonts: "Barlow Condensed" (bold uppercase headings) + "Inter" (body).
- Layout inspiration: the attached reference image (online academy style): hero with text left + big photo right with floating stat badges; red feature band under the hero; course card grid (thumbnail, category tag, title, instructor, lesson count, price + struck MRP, "Start Learning"); numbers band; CTA band; rich footer.
- Use ONLY the uploaded photos (dogs, training, founder Arun Kumar). Use the uploaded logo.
- Floating WhatsApp button on every page: +91 95579 74899.
- Footer social links: YouTube https://www.youtube.com/@zedplus_arun , Instagram https://www.instagram.com/zed_plus_kennel/

PUBLIC PAGES
Nav: Home | About | Our Breeding | Dog Training | Courses | Contact, plus red "Paid Courses" button, theme toggle, Login/My Courses.
1. Home: hero "Breeding With Purpose. Development With Vision." + intro + buttons; core areas (Purposeful Breeding, Professional Dog Training, Working-Dog Development, Education & Courses); popular courses from DB; 4 breeds preview; featured stories Mack and Zed; 5-step training philosophy; YouTube videos; CTA.
2. About the Founder: Arun Kumar — Dog Training Coach | Breeder | PSA-Certified Decoy. Background: offshore fire & safety with ONGC, helicopter landing operations, industrial safety officer; Higher Secondary (PCM), graduation in History & Defence Studies; NEBOSH IGC, HAI, ADISSM. Philosophy + brand line. Use his portrait photo.
3. Our Breeding: philosophy + Belgian Malinois, Dutch Shepherd, German Shepherd Dog, Working Labrador (speciality text + photos). Featured stories Zed (Malinois) and "Mack — Ten Years Old. Still Active. A Legacy Beyond Himself." (Working Labrador; wording "According to our experience…"). Puppy enquiry button. No health-test/pedigree profile pages.
4. Dog Training: "Better Dogs. Better Handlers. Better Understanding." "At Zed Plus, we develop both ends of the leash." Programmes: Puppy & Pet Parent Training, Advanced & Working-Dog Training, Decoy-to-Handler Development, Dog Trainer Education. 5-step philosophy. Embed: https://youtu.be/evgZJUg3Ubg , https://youtu.be/ZxDYvxvLtK0 , https://youtu.be/ykS5ljKnWXU
5. Courses: grid of published courses with category filter + search.
6. Course detail: hero, price + MRP, "What you'll learn", description, lesson list. FIRST lesson always FREE; other lessons locked until purchase; video player (YouTube/Vimeo/mp4); "Buy Now" → login → Razorpay → unlock instantly.
7. Contact: location "Meerut, Uttar Pradesh, India", WhatsApp, phone; enquiry form (Name, Location, Phone/WhatsApp, Breed or service, Dog's age, Purpose/goal, Experience) saved to DB.
8. Student login/signup + My Courses.

ADMIN PANEL (/admin)
- Dashboard (courses, students, sales, revenue, new enquiries).
- Courses: list, edit, delete, publish toggle. Add Course: thumbnail upload with preview, title, subtitle, category, level, language, instructor, price, MRP, description, "What you'll learn" points, lessons builder (title, duration, summary, video link; add/remove/reorder; lesson 1 free).
- Sales, Students, Enquiries inbox.

SECURITY
- Never send paid lesson links to the browser before purchase (protected Firestore rules or a Cloud Function).
- Create Razorpay orders and verify payment signatures server-side (Cloud Function); secret never in frontend.
- Admin via Firebase custom claim. Free courses (price 0) enroll without payment.

CONTENT RULES
- Do not invent facts, numbers, reviews, addresses, emails or policies. Leave clearly marked placeholders where information is missing.
```

---

## Update (latest features to include)

- Use the supplied Zed Plus "Working Dog" logo exactly (red dog outline, red "Z+", dark "WORKING DOG" text); on dark backgrounds place it on a white rounded badge.
- Separate admin login page at `/admin/login`; the admin panel opens only after login.
- Courses have **tags** (shown as #chips on cards and the course page, and searchable).
- Each lesson video has a mode: **Play on website** (embedded player) or **Open on YouTube** (thumbnail + red "Watch on YouTube" button, new tab). Lesson 1 is free; others unlock only after a server-verified Razorpay payment.
- **Clients** page (`/clients`) with cards: photo or initials, name, designation, breed/service, testimonial. Admin can add/edit/hide/delete clients and mark them "featured" to show on the home page. Starter entries: Virender Sehwag (Former Indian international cricketer), Anuj Chaudhary (SP, Uttar Pradesh Police) – names and designations only; no invented quotes.
- Admin **Settings / Payments**: Razorpay Key ID + Secret (secret never shown again), WhatsApp, phone, email.
- Home page (mobile-first): full-screen hero with the dog photo, logo and headline "Dog Breeding, Training & Courses"; four big tappable service tiles (Get a Puppy, Train Your Dog, Online Courses, Working Dogs); founder section with Arun Kumar's photo with his German Shepherd; featured clients strip; sticky bottom bar on phones (Call · WhatsApp · Courses · Enquire).
