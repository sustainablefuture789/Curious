# Curious — 18+ global social networking platform

A safe, global platform where **adults (18+)** meet interesting people for
friendship, fun, and everything in between. Browse profiles, connect on your
terms, then chat, share photos, and make audio/video calls. **No swiping.**

This repository is a complete, GitHub-ready **frontend** (HTML/CSS/JavaScript)
plus **backend integration points** for authentication, database, secure file
storage, and email alerts.

> **18+ Only — Safe adult social connection platform.**

---

## What's included

```
curious/
├── index.html          Landing page
├── register.html       Sign up (with automatic 18+ age gate)
├── login.html          Log in
├── discover.html       Browse member profiles (no swiping)
├── profile.html        A member's profile + photo gallery
├── connections.html    Friends / requests / sent
├── messages.html       Private chat + audio/video call buttons
├── settings.html       Privacy & visibility controls
├── safety.html         Safety Centre + Community Guidelines
├── privacy.html        Privacy Policy (starter)
├── terms.html          Terms & Conditions (starter)
├── css/                style.css (design system) + app.css (app screens)
├── js/                 config, ui, auth, app, privacy
├── images/             Placeholder avatar SVGs
├── backend/            Supabase schema + Edge Function + .env.example
├── .gitignore          Keeps secrets out of git
└── README.md
```

The site runs immediately in **demo mode** (sample profiles, no login needed).
Connect the backend to make it real.

---

## Privacy & owner-identity protection (important)

Your requirements were: **you receive an email when someone registers, but your
personal identity and email address are never visible to users.** Here is how
that is enforced:

- **The admin email (`bhavcurious@gmail.com`) is NOT in any frontend file.**
  It appears only in `backend/.env` and as a Supabase secret — server-side,
  never sent to a browser.
- The frontend only calls a backend function (`notify-registration`). That
  function reads the admin email from an environment variable and sends the
  alert. Users can open dev tools and inspect all frontend code and still never
  see your address.
- `js/config.js` is documented to hold **only** public-safe values (the
  Supabase URL and anon key, which are designed to be public and protected by
  Row Level Security). No admin data, no service-role key, no SMTP credentials.
- `.gitignore` prevents `.env` from ever being committed.

**Never** paste your admin email or any secret key into `css/`, `js/`, or
`*.html`.

---

## Run locally

No build step. Use any static server:

```bash
# Option A: Python
cd curious
python3 -m http.server 8000
# open http://localhost:8000

# Option B: Node
npx serve curious
```

Opening the `.html` files directly also works, but a local server is
recommended so relative paths and future API calls behave correctly.

---

## Upload to GitHub

```bash
cd curious
git init
git add .
git commit -m "Curious: initial frontend + backend scaffold"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/curious.git
git push -u origin main
```

Confirm `.env` and any keys are **not** listed in the push (they're gitignored).

---

## Deploy the frontend

Any static host works — **GitHub Pages, Netlify, or Vercel**:

- **GitHub Pages:** repo → Settings → Pages → deploy from `main` / root.
- **Netlify / Vercel:** "Import from Git", no build command, publish directory
  is the project root.

---

## Connect the backend (make it real)

The frontend is wired for **Supabase** (auth + Postgres + storage + realtime).
Firebase works too with equivalent steps.

### 1. Create a Supabase project
At <https://supabase.com>, create a project. From **Settings → API** copy:
- Project URL → put in `js/config.js` → `SUPABASE_URL`
- `anon` public key → put in `js/config.js` → `SUPABASE_ANON_KEY`

(The `anon` key is safe for the browser. **Never** put the `service_role` key in
frontend code.)

### 2. Create the database
Open **SQL Editor**, paste `backend/schema.sql`, run it. This creates the
`profiles`, `connections`, `messages`, and `reports` tables and enables **Row
Level Security** so people can only read/write their own data. The `age >= 18`
check is enforced at the database level too.

### 3. Secure photo storage
Create a **private** storage bucket (e.g. `photos`). Serve images through signed
URLs so there are no public image links. The frontend already avoids public
URLs and applies watermark + right-click/drag protection.

### 4. Realtime messaging
Enable Realtime on the `messages` table to stream new chats. The chat UI in
`messages.html` / `js/app.js` is where you'll subscribe.

---

## Add secure email notifications

The admin alert lives in `backend/supabase/functions/notify-registration/`.

1. Sign up with an email provider (example uses **Resend**; SendGrid, Mailgun,
   or SMTP work the same way) and get an API key.
2. Set server secrets (these never touch the frontend):
   ```bash
   supabase secrets set ADMIN_EMAIL=bhavcurious@gmail.com
   supabase secrets set RESEND_API_KEY=your_email_provider_key
   ```
3. Deploy the function:
   ```bash
   supabase functions deploy notify-registration
   ```
4. Point `NOTIFY_ENDPOINT` in `js/config.js` at the deployed function URL.

Now each registration emails your private inbox with the new member's display
name, email (for management), country, city, and timestamp — **without exposing
your address to anyone.**

---

## Video calling (future)

`messages.html` includes audio/video call buttons and a call modal as the
**WebRTC integration point**. To make calls real, add a WebRTC peer connection
plus a signaling channel (Supabase Realtime works well). Requirements to honor:
camera/mic permission prompts, accept/decline, and **no recording without the
consent of both people.**

---

## Screenshot & image protection — honest limits

Curious watermarks images, disables right-click and drag-save, and shows
privacy notices. **But no website can fully prevent screenshots.** Operating
systems capture the screen at the device level, and anyone can photograph a
screen with another camera. Do **not** advertise "100% screenshot blocking" —
the Safety Centre states this limitation honestly, and you should keep it.

---

## Safety features

- Block & report on every profile and chat (fake profile, spam, scam,
  harassment, privacy violation, inappropriate content).
- Safety Centre, Community Guidelines, Privacy Policy, Terms & Conditions.
- Privacy defaults: hide online status, hide city, never share exact GPS.

Curious is open to **all adults**. Anyone who violates the rules can be blocked
by any member and is reviewed by your team.

---

## Premium (future, payment-ready)

Registration is free. The structure supports a later premium tier (broader
discovery, more countries, advanced filters, more connections). Add a payment
provider (e.g. Stripe) server-side when ready.

---

## Security checklist before launch

- [ ] No admin email or secret key in any `html/css/js` file
- [ ] `.env` is gitignored and never committed
- [ ] Supabase RLS policies enabled (from `schema.sql`)
- [ ] Passwords handled only by Supabase Auth (hashed, never plain text)
- [ ] Photos in a private bucket via signed URLs
- [ ] Privacy Policy and Terms reviewed by a professional
- [ ] Age gate tested (under-18 registration is blocked)
