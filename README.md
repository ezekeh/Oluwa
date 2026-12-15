# Oluwatosin David-Sat: website

The website is built with **Next.js**, and she edits it in **Sanity**.
The design lives in code. The words, photos, books and videos live in Sanity, where Oluwatosin (or anyone she invites) can change them without touching code.

---

## How it works

There are three pieces, plus Cloudinary for videos.

```
  Oluwatosin                 Sanity (online)                The website (Next.js)          Visitors
 ┌───────────────┐  Publish ┌──────────────────────┐  asks  ┌────────────────────────┐     ┌─────────┐
 │ The editor    │ ───────▶ │ Stores the words,    │ ◀───── │ Holds the design.      │ ──▶ │ See the │
 │ (/studio)     │          │ photos and books     │ ─────▶ │ Pours the content into │     │ pages   │
 └───────────────┘          └──────────────────────┘ answer │ it, refreshed every 60s│     └─────────┘
        │                                                    └────────────────────────┘
        └── Videos: uploaded to Cloudinary, and their link is pasted into the editor
```

1. **The editor (Sanity Studio).** It's at `/studio` on the website (e.g. `tosindavidsat.com.ng/studio`). Each page is a form: a box for the headline, a box for the photo, a list of cards, and so on. She types, uploads, and clicks **Publish**.
2. **Sanity's storage (the "Content Lake").** Published content is saved on Sanity's servers, not inside the website. Photos are stored there too, and Sanity's image server resizes them for each screen and converts them to light modern formats (AVIF/WebP).
3. **The website (Next.js).** The code holds the design: layout, colours, fonts, animations. When a page is built, it asks Sanity "what's on the home page?" and fills the design with the answer.
4. **Cloudinary (videos).** Sanity doesn't process video, so videos stay on Cloudinary. She pastes a Cloudinary link, and the site automatically creates a light 8–10 second silent preview for the cards and plays the full video when someone clicks.

**Why it's built this way**

- **She can't break the design.** She only edits content; layout and styling are protected in code. Fields have limits, e.g. a warning if a headline gets too long to fit on one screen.
- **Changes appear within about a minute.** Pages are saved ready-made (so they load fast) and re-checked with Sanity every 60 seconds.
- **Add a book once and it appears everywhere:** the bookshop, the menu, the order form and the home page shelf.
- **Every form is saved in Sanity.** Conference registrations, mentorship requests, speaking invitations, contact messages, book orders and newsletter sign-ups all appear in the editor under **Form submissions**, newest first, with one-click "Reply on WhatsApp" and "Reply by email" buttons and a CSV download for Excel. No emails are sent for now. Book orders also offer to send the order on WhatsApp after saving.
- **Submissions are private.** They're saved with IDs that start with `submission.`; Sanity never shows those to the public, even though the rest of the content is public. Only people logged in to the editor can see them.

---

## What's in this folder

| Folder / file | What it is |
|---|---|
| `app/(site)/` | The pages: `page.jsx` (home), `about/`, `books/`, `coaching/`, `events/`, `contact/`, `privacy/`, plus `layout.jsx` (menu, footer, fonts). |
| `app/(studio)/` | The editor at `/studio`. |
| `components/` | Parts shared between pages: header, footer, buttons, video cards, the book launch section, `SiteBehaviour.jsx` (video previews, pop-up player, carousel, fade-ins) and `Forms.jsx` (every form: checks, "Submitting…", errors, thank-you). |
| `styles/` | The design (CSS), copied from the static prototype: `site.css` is shared, plus one file per page. |
| `sanity/schemaTypes/` | **What's editable.** One file per page describing its boxes in the editor. |
| `sanity/structure.js` | The editor's left-hand menu (pages, Books, Book launch, Site settings, and Form submissions with live counts). |
| `sanity/schemaTypes/submissions.js`, `sanity/components/` | The read-only submission lists, the reply buttons and the CSV download screen. |
| `lib/forms.js` | **The form rules**, shared by the browser, the server and the editor: each form's fields, error messages, thank-you text, and WhatsApp number cleaning (`0803…` → `+234803…`). |
| `lib/submitForm.js` | Runs on the server when a form is sent: spam trap, checks, rate limit, saving to Sanity. |
| `lib/queries.js` | What each page asks Sanity for (in GROQ, Sanity's query language). |
| `lib/fetch.js` | Fetches content from Sanity (or from the starter content before Sanity is connected). |
| `lib/image.js`, `lib/video.js` | Build the resized photo links (Sanity) and the light video previews (Cloudinary). |
| `seed/content.js` + `public/seed/` | **Starter content:** everything on the site today. Used until Sanity is connected, and copied into Sanity once by `npm run seed`. |
| `scripts/seed.mjs` | The script behind `npm run seed`. |
| `EDITOR-GUIDE.md` | A short guide for Oluwatosin on editing. |

---

## Setting it up (one time)

> **Status (14 Dec 2026):** steps 1–3 are done. The Sanity project **0sci5ep7** ("Coach [Oluwatosin David-sat] Website") is connected in `.env.local`, all content and photos are in it, and `localhost:3000` is already allowed in CORS. What's left starts at step 4.

You need [Node.js](https://nodejs.org) 20 or newer.

### 1. Install and preview

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no Sanity project connected yet, the site shows the starter content, so you can check it straight away.

### 2. Create the Sanity project and connect it

1. Go to [sanity.io/manage](https://www.sanity.io/manage), sign in (Google works), and **create a new project**. Name it e.g. "Oluwatosin David-Sat website". When asked for a dataset, keep **production** and leave it **public** (the website reads published content without a password).
2. Copy the **Project ID** shown at the top of the project page (8 letters and numbers).
3. In this folder, copy `.env.example` to a new file called `.env.local` and paste the ID:
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=ab12cd34
   NEXT_PUBLIC_SANITY_DATASET=production
   ```
4. **Let the forms save submissions.** In sanity.io/manage → your project → **API** → **Tokens** → **Add API token**, name it "Website forms", choose **Editor**, and copy it. Paste it into `.env.local` (and nowhere else):
   ```
   SANITY_WRITE_TOKEN=sk...
   ```
   This token stays on the server: it's never sent to visitors' browsers, and `.env.local` is never uploaded to GitHub. Without it, the site works but every form shows "Sorry, something went wrong".
5. Let the editor talk to Sanity from your computer: in sanity.io/manage → your project → **API** → **CORS origins** → **Add CORS origin** → `http://localhost:3000`, and tick **Allow credentials**.

### 3. Copy the current content into Sanity

```bash
npx sanity login      # opens the browser once to log you in
npm run seed          # uploads the 9 photos and creates every page, book and setting
```

`npm run seed` never overwrites anything that already exists, so it's safe to run again. (`npm run seed:dry` shows what it would do without changing anything.)

No login? Use an API token with Editor rights instead (sanity.io/manage → API → Tokens). In PowerShell:

```powershell
$env:SANITY_API_WRITE_TOKEN="sk..."; npm run seed:token
```

If `SANITY_WRITE_TOKEN` is already in `.env.local` (step 2.4), just run `npm run seed:token`; it uses that one.

Never save a token in a file that goes to GitHub, and delete tokens you no longer need. The only token to keep is the website's forms token, `SANITY_WRITE_TOKEN`.

### 4. Open the editor

Restart `npm run dev`, then open http://localhost:3000/studio and log in with the same account. Every page is already filled in. Change something, click **Publish**, and refresh the site.

### 5. Invite Oluwatosin

sanity.io/manage → your project → **Members** → **Invite**, using her email. She logs in at `/studio` on the live site.

### 6. Put it online

The simplest host for Next.js is **Vercel**, made by the company behind Next.js:

1. Put this folder in a GitHub repository.
2. On vercel.com, **Add New → Project**, pick the repository.
3. Add the same environment variables as in `.env.local`: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SITE_URL` (the live address) and **`SANITY_WRITE_TOKEN`**. **Don't forget `SANITY_WRITE_TOKEN`**: without it, no form on the live site can save anything.
4. Deploy. Then add the live address (e.g. `https://tosindavidsat.com.ng`) to Sanity's **CORS origins** with **Allow credentials**, like in step 2.5.
5. Point the domain at Vercel (Vercel shows the DNS records to add at the domain registrar).

> Check Vercel's plan terms: its free "Hobby" plan is meant for non-commercial use, and a site that sells books may need the paid plan. Netlify and Cloudflare Pages also host Next.js sites. Sanity's free plan should cover a site this size; check its current limits at sanity.io/pricing.

---

## Where to change what

| To change… | In the editor (/studio) | In code |
|---|---|---|
| Any heading, paragraph, button, photo or video on a page | That page (Home, About, Shop Books, Coaching, Events) | No code needed |
| The book launch (big "new book" section) | **Book launch** | No code needed |
| Add, edit or reorder books | **Books** | No code needed |
| Launch bar, email, WhatsApp, socials, impact numbers, footer | **Site settings** | No code needed |
| Contact page and Privacy Policy wording | **Contact page**, **Privacy page** | No code needed |
| See, reply to, delete or download form submissions | **Form submissions** | No code needed |
| Menu items and their order | Not editable (book names in the menu are) | `components/Header.jsx` |
| Form questions (the fields themselves) | Only some dropdown options | Add the field in `lib/forms.js` (rules, label) and in the page's form in `page.jsx`. The Studio list and CSV pick it up automatically. |
| Colours, fonts, spacing, layout | Not editable on purpose | `styles/` |
| Add a new editable box | | Add the field in `sanity/schemaTypes/<page>.js`, then show it in `app/(site)/<page>/page.jsx` |

---

## Notes for developers

- **Starter mode.** With no `NEXT_PUBLIC_SANITY_PROJECT_ID`, `lib/fetch.js` runs the same GROQ queries on `seed/content.js` using `groq-js`. If a document is missing from Sanity, that part falls back to the starter content and a warning is logged.
- **Caching.** Pages use `revalidate = 60`. For instant updates, add a Sanity webhook that calls a Next.js route using `revalidatePath`.
- **Images.** `lib/image.js` uses `@sanity/image-url`. Cover images use the editor's hotspot as CSS `object-position`; fixed-shape crops (cards, portraits) are cut by Sanity's CDN around the hotspot.
- **Videos.** `lib/video.js` turns a pasted Cloudinary link into a short silent preview, a still and the full video by adding Cloudinary instructions to the link. `lib/videoShapes.js` asks Cloudinary for each video's width and height when a page is built (cached for a day), so the pop-up player opens at the right shape at once. If that lookup fails, the browser measures a tiny still instead.
- **Interactivity** is plain DOM code in `components/SiteBehaviour.jsx`, re-run on every route change. Pages are server components; only the header, that file and `components/Forms.jsx` run in the browser.
- **Forms.** `components/Forms.jsx` (client) checks each form with `lib/forms.js`, then calls the Server Action `lib/submitForm.js`, which checks again, ignores bots that fill the hidden `website` field (they still see "thank you"), applies the rate limit, and creates a document with `_id: submission.<uuid>` and `submittedAt`. WhatsApp numbers are stored as `+234…` (E.164); numbers without a country code are treated as Nigerian. Failures are logged on the server with a `[forms]` prefix.
- **Rate limit.** Per 10 minutes: 5 submissions per person (IP address + email, `FORM_RATE_LIMIT`) and 30 per IP address (`FORM_RATE_LIMIT_PER_ADDRESS`). The second, looser limit exists because many people can share one IP address (school or venue Wi-Fi, Nigerian mobile networks), e.g. a room full of people registering at the conference. Testing on your own computer counts as one IP address too. It's kept in the server's memory, so on Vercel each server instance counts separately; that's a speed bump for spam, not a guarantee. For a strict limit, use a shared store such as Upstash Redis.
- **Studio.** Submission types are `readOnly`, can't be created from the editor, and only have the **Delete** action (`sanity.config.js`). The CSV is made in the browser from the logged-in editor's session; phone numbers are written as `="+234…"` so Excel keeps the `+`, and cells starting with `= + - @` are prefixed with `'` so they can't run as formulas.
- **Upgrades worth considering:** email notifications for new submissions (e.g. Resend), sent in addition to saving; a newsletter service (Mailchimp, Brevo) fed from Newsletter sign-ups; live preview while editing (Sanity's Presentation tool); a blog page.
