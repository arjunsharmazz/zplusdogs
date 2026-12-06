# Verification & Corrections — Zed Plus KENNEL Website

Checked: 12 November 2026. Goal: everything shown on the website should be real and confirmable.

## 1. Facts found online (public sources)

| Fact | Status | Source |
|---|---|---|
| Zed Plus Kennel is in **Meerut, Uttar Pradesh, India** | Consistent across sources | [Sulekha listing](https://www.sulekha.com/zed-plus-kennel-meerut-city-meerut-contact-address), [Facebook page](https://www.facebook.com/Zedplusdog/), [LinkedIn – Arun Kumar](https://www.linkedin.com/in/zedplus/) |
| **Arun Kumar** is the founder | Self-reported (LinkedIn) | [LinkedIn](https://www.linkedin.com/in/zedplus/) |
| Breeds: **Belgian Malinois, German Shepherd, Working Labrador, Dutch Shepherd** | Self-reported (LinkedIn) | [LinkedIn](https://www.linkedin.com/in/zedplus/) |
| Arun Kumar: professional dog trainer, **PSA decoy**, behaviour modifier | Self-reported (LinkedIn) | [LinkedIn](https://www.linkedin.com/in/zedplus/) |
| YouTube channel "Zed Plus Kennel" | Confirmed (given by owner) | https://www.youtube.com/@zedplus_arun |
| Instagram | Given by owner | https://www.instagram.com/zed_plus_kennel/ |
| Phone / WhatsApp **+91 95579 74899** | Given by owner | — |

**Conflicting info found online (NOT used on the website):**
- A directory listing shows another phone number and a street address (Shamli Road, Dabathwa). Sulekha shows only "Meerut City – 250002". Opening hours also differ between directories (7am–7pm vs 9am–5pm).
  → The website shows only "Meerut, Uttar Pradesh" and the owner-given phone. **Owner: confirm the full address and hours, then add them.**
- The Facebook page (facebook.com/Zedplusdog) appears to be the kennel's page but was not given by the owner, so it is **not linked**. Add it to the footer if it is yours.

## 2. Corrections made on the website

| Where | Before | After / why |
|---|---|---|
| Email (everywhere) | `info@zedpluskennel.com` (made-up placeholder) | **Removed.** The email is hidden until a real one is set in `.env` (`CONTACT_EMAIL`) |
| Header, footer, contact, SEO | No location | **Meerut, Uttar Pradesh** added (verified) |
| Home — Mack story | "remains fit and high-energy" stated as fact | "According to our experience, he remains fit…" (wording from the brief) |
| Home — Zed story | Invented sentence about Zed's training | Replaced with the brief's neutral wording |
| Photo labels | Some photos were labelled "Mack" / "Zed" | Changed to "Working Labrador / Belgian Malinois at Zed Plus KENNEL", because it is not confirmed which dog is in each photo |
| Numbers band | "3+ Video courses" | Replaced with "PSA Certified decoy" (course count changes) |
| Breed tags | "Protection work, Agility, Detection, Guardian, Resilient, Long & stock coat" | Replaced with qualities stated in the brief (athletic, versatile, cooperative, retrieving, structured work…) |
| Contact form | "We usually reply within 24 hours" (unconfirmed promise) | "Share your details and we will get back to you." |
| Courses | "Lifetime access" (policy not decided) | "Watch anytime, on any device" |
| Terms page | Invented "non-refundable" policy | Marked "[Refund policy to be decided by Zed Plus KENNEL]" |
| Sample courses | Made-up lesson durations | Durations removed; file clearly marked as SAMPLE |

## 3. Owner must confirm before going live

1. **Qualifications:** exact names of NEBOSH IGC, HAI, ADISSM and awarding bodies; ONGC role wording. Check them against your certificates.
2. **Mack (10 years old) and his progeny in defence-service roles**: keep only if you can show proof (photos or videos).
3. **Zed**: add real photos or videos of Zed, and confirm his progeny's working roles.
4. **Breed of photo `public/img/dutch-sit.jpg`** (dark brindle dog). It is used as the Dutch Shepherd image. Confirm the breed or replace the photo.
5. **Course prices, lesson titles and videos.** The 3 courses are samples that reuse public YouTube videos. Replace them in the admin panel.
6. **Logo:** done – the logo you supplied is used (`public/img/logo.png`).
7. **Full address, opening hours, email:** add once confirmed.
8. **Privacy Policy and Terms:** template text. Have them reviewed.
9. **Razorpay:** add your own API keys (test keys first, then live).
10. **Clients page:** Virender Sehwag and SP Anuj Chaudhary were added from your instruction, with name and designation only (no photo or quote was invented). Get each client's permission before showing their name, photo or words, and check the designation wording (e.g. current rank and posting).
