# Anindya & Triparna's Wedding Planner

A private, floral-themed wedding planning dashboard — Engagement (Dec 26, 2026) and Wedding
(Jan 21, 2028) — covering event milestones, vendor bookings, dresses, decorations, budget,
catering, photography, entries, and tasks.

Nobody can see this but you: there is no public sign-up. Accounts are created by you (the admin),
either in the Firebase Console or via the seed script below.

Hosted **entirely for free** on Firebase's Spark plan: Firebase Hosting (static site) + Firebase
Auth + Firestore. No Vercel, no Supabase, no credit card required.

---

## Quick Start — run it locally right now (no Firebase account needed)

This runs the whole app on your machine against the Firebase Local Emulator Suite — a fake local
Firebase that needs no real project, no credit card, and no internet after the one-time download.
Good for trying the app out or developing new features before you ever touch the real cloud
project. You'll need [Node.js](https://nodejs.org) 18+ and a JDK (the Firestore emulator runs on
Java — `java -version` in a terminal to check; if missing, install any JDK 11+, e.g. from
[adoptium.net](https://adoptium.net)).

Open **three terminals** in the project folder (`C:\Coding\planner` on this machine) and run one
command in each:

```bash
# 1) Install dependencies (first time only)
npm install
cp .env.local.example .env.local
```

Then edit `.env.local` and set:

```
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-planner
```

(the six `NEXT_PUBLIC_FIREBASE_*` keys can be left as placeholder values from `.env.local.example`
— the emulator never checks them against a real Firebase backend).

**Terminal 1 — start the emulators** (leave this running):

```bash
npm run emulators
```

Wait for `All emulators ready! It is now safe to connect your app.` The first run downloads the
emulator binaries (~1 minute); every run after that is instant. Data persists in `./emulator-data/`
between restarts.

**Terminal 2 — seed accounts + starter data** (one-off, re-run any time to reset the data):

```bash
npm run seed:emulator
```

This prints 3 account emails + passwords to the terminal — copy them now, they won't be shown
again:

- **Admin** — `anindya@planner.local` (full access)
- **Member** — `triparna@planner.local` (can only edit tasks assigned to her)
- **Dev sample login** — `dev@planner.local` (also admin, for quick local testing)

**Terminal 3 — run the app:**

```bash
npm run dev
```

Open **http://localhost:3000**, click "Begin Planning," and sign in with any of the accounts
above. You're now looking at the real app — Event Planning, Vendor Bookings Tracker, Dresses,
Decorations, Budget, Catering, Photography, Bride & Groom Entry, and Tasks — all backed by the
local emulator. Nothing here touches your real Firebase project or costs anything.

Extra tools while developing locally:
- **Emulator UI** — `http://127.0.0.1:4000` — browse/edit Firestore documents and Auth users
  directly in your browser.
- To wipe and start over: stop the emulator (Ctrl+C in terminal 1), delete the `emulator-data/`
  folder, restart `npm run emulators`, then `npm run seed:emulator` again.
- Set `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false` (or delete the line) in `.env.local` whenever you
  want `npm run dev` to point at your real cloud Firebase project instead.

When you're ready to put this on the internet for real, continue below.

---

## 1. Create the Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project** →
   name it anything (e.g. `anindya-triparna-planner`) → you can skip Google Analytics.
2. **Authentication** → Get started → **Sign-in method** → enable **Email/Password**. Do **not**
   enable any other provider, and never add a sign-up form to the app — that's what keeps this
   private.
3. **Firestore Database** → Create database → **Start in production mode** → pick a region close
   to you.
4. **Project settings** (gear icon) → **General** → scroll to "Your apps" → click the `</>` (Web)
   icon → register an app (any nickname) → copy the `firebaseConfig` values, you'll need them next.
5. **Project settings** → **Service accounts** → **Generate new private key** → save the downloaded
   JSON file as `service-account.json` in this project's root folder. (It's already in
   `.gitignore` — never commit it.)

## 2. Configure the app

```bash
npm install
cp .env.local.example .env.local
```

Open `.env.local` and paste in the six `NEXT_PUBLIC_FIREBASE_*` values from step 1.4.

## 3. Deploy the Firestore security rules

```bash
firebase login          # opens a browser, sign in with the Google account that owns the project
firebase use --add      # pick your project, alias it "default" (this writes .firebaserc)
firebase deploy --only firestore:rules,firestore:indexes
```

## 4. Seed your accounts and starter data

```bash
npm run seed
```

This creates 3 Firebase Auth accounts and populates Firestore with the events (Engagement, Haldi,
Mehendi, Wedding, Reception), 19 vendor-booking placeholders across all 14 categories, and sample
tasks/dresses/catering/decorations/photo boards/entries/budget lines so every page looks alive from
the start.

The script prints each account's email + password **once**, to your terminal — copy them
somewhere safe immediately:

- **Admin** — `Anindya` (full access). Override the defaults by setting `ADMIN_EMAIL`/`ADMIN_PASSWORD`
  in `.env.local` before seeding, or just take the generated password from the console output.
- **Member** — `Triparna` (can edit only tasks assigned to her).
- **Dev sample login** — `dev@planner.local`, an admin account meant purely for local testing.
  **Delete this account** (Firebase Console → Authentication → Users) once you've verified
  everything works and before you consider the planner "live."

Re-running `npm run seed` is safe — it upserts by email/doc-id rather than duplicating data.

## 5. Run it locally

```bash
npm run dev
```

Visit `http://localhost:3000`, click "Begin Planning," and sign in with one of the accounts above.

(Prefer to run locally without a real Firebase project at all? See **Quick Start** at the top of
this file — same steps, but against the Firebase Local Emulator Suite.)

## 6. Build & deploy to Firebase Hosting

```bash
npm run build            # next build --output export, emits static site to out/
firebase deploy --only hosting
```

Firebase prints a `https://<your-project-id>.web.app` URL — that's your live app, already gated by
the login screen.

## 7. Point your custom domain at it

`planner.anindyachakraborty.com` on Firebase Hosting's free tier:

1. Firebase Console → **Hosting** → **Add custom domain** → enter `planner.anindyachakraborty.com`.
2. Firebase shows you a TXT record for ownership verification — add it at your domain's DNS
   provider (wherever `anindyachakraborty.com` is registered/managed), wait for it to verify
   (can take a few minutes to a few hours).
3. Firebase then shows you A records (or sometimes a CNAME) to point the subdomain at Hosting — add
   those at the same DNS provider.
4. Firebase auto-provisions an SSL certificate once DNS resolves; this can take up to 24 hours the
   first time.

I can't do steps 1–3 for you — they need your Google login and your DNS provider's login. Happy to
walk through it together interactively if you'd like (run `firebase login` yourself with `!` in
front of the command so it opens your browser).

## 8. Alternative: host from a different laptop instead

Since this is a static export (`out/` folder), you don't need this exact machine to serve it. Copy
the whole repo (including a real `.env.local`, but **not** `service-account.json` unless that
laptop also needs to run the seed script) to any machine with Node.js, then run `npm install`,
`npm run build`, `firebase deploy --only hosting` from there. The Firebase project itself lives in
the cloud regardless of which laptop deploys to it.

---

## Everyday use

- **Add a family member**: Firebase Console → Authentication → Add user (email + password), then
  add a matching doc in Firestore under `users/{their-uid}` with `{ name, email, role: "member" }`.
  Easiest path: add them to `scripts/seed.ts`'s `accounts` array and re-run `npm run seed`.
- **Add/remove events, vendors, budget lines, etc.**: sign in as the admin account and use the
  "Add" buttons on each page — everything writes straight to Firestore in real time.
- **Vendor urgency colors** (red/orange/yellow/green) on the Vendor Bookings Tracker update
  automatically based on today's date vs. each category's typical lead time — no action needed.
- **Budget lines are split by family**: each budget entry has a "Whose budget is this?" field
  (Bride's Family / Groom's Family / Shared). The Budget page shows separate running totals per
  family alongside the overall totals. Seeded defaults: ₹3,00,000 Engagement budget and
  ₹10,00,000 Wedding budget, each per family (₹13,00,000 per side, ₹26,00,000 combined) — edit or
  add more granular category-level lines (venue, catering, etc.) under either family as needed.

## Manual test checklist after any change

1. `npm run build` succeeds with no errors.
2. Sign in with the dev sample login → land on `/events`.
3. Click through all 8 nav pages: Event Planning, Dresses & Attire, Decorations, Budget, Catering
   Menu, Photographer & Poses, Bride & Groom Entry, Tasks & Checklists.
4. Add + edit + delete one item on any page and confirm it appears/disappears immediately.
5. Toggle dark mode (sun/moon icon in the nav).
6. Sign out and confirm you're redirected to `/login`, and that `/events` etc. bounce you back to
   `/login` when signed out.

## Project structure

See `CLAUDE.md` for the technical architecture notes (auth model invariants, data model, theming
tokens, and why this has to stay a static export).
