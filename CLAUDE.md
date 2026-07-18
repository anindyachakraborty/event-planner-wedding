# CLAUDE.md

Guidance for Claude Code (or any future contributor) working in this repo.

## What this is

A private wedding planning dashboard for Anindya & Triparna — Engagement (2026-12-26) and Wedding
(2028-01-21). Static-export Next.js app on Firebase Hosting, backed by Firebase Auth + Firestore.
Nobody can self-register; accounts are created by the admin only (Firebase Console or `scripts/seed.ts`).

## Stack

Next.js 14 (App Router, `output: "export"`), TypeScript, Tailwind CSS, shadcn/ui primitives
(hand-copied into `components/ui`, not the CLI), Framer Motion, Recharts, Firebase (Auth,
Firestore), `next-themes` for dark mode.

## Commands

- `npm run dev` — local dev server (needs a real `.env.local`, see README.md)
- `npm run build` — `next build`, emits static site to `out/`
- `npm run seed` — seeds Firestore + creates the 3 Auth accounts (admin, member, dev sample login);
  needs `service-account.json` in the repo root (git-ignored)
- `npm run deploy` — build + `firebase deploy` (hosting + firestore rules/indexes)

## Auth model — do not break this invariant

There is **no sign-up page or self-registration flow anywhere in the app**. That absence is what
makes the planner private. If asked to add a "create account" feature, push back — new accounts
should only ever be created via Firebase Console or `scripts/seed.ts`.

- `lib/auth/context.tsx` — `AuthProvider`/`useAuth()`, wraps Firebase Auth + the matching
  `users/{uid}` Firestore profile (`{ name, email, role }`).
- `components/auth/AuthGuard.tsx` — client-side redirect to `/login` when signed out. This is a UX
  guard, not the security boundary — `firestore.rules` is the actual enforcement.
- Roles: `admin` (full read/write everywhere) vs `member` (read everywhere, write only on tasks
  assigned to themselves). See `firestore.rules` for the exact per-collection logic.

## Data model

Collections: `users`, `events`, `tasks`, `vendors` (bookings tracker), `dresses`, `cateringItems`,
`decorations`, `photoBoards`, `entries` (bride/groom entry), `budgetEntries`. Types live in
`lib/types.ts`; typed Firestore converters in `lib/firebase/converters.ts` — always go through the
`*Col` exports from there rather than calling `collection(db, "...")` directly, so reads/writes stay
typed.

Vendor booking urgency (`lib/urgency.ts`) is ratio-based: days remaining until the booking's event
date, divided by that category's typical lead time (`CATEGORY_LEAD_TIME_DAYS`). Only applies to
`status === "Not Booked"`.

## Theming

CSS variables in `app/globals.css` (`:root` = ivory/emerald/gold light theme, `.dark` = dark gray
with the same accent hues), consumed through Tailwind tokens in `tailwind.config.ts`
(`bg-background`, `text-primary`, `bg-gold`, etc.) — don't hardcode hex colors in components.
Headings use `font-display` (Playfair Display), body text `font-sans` (Inter), both loaded via
`next/font/google` in `app/layout.tsx`.

`components/floral/FloralRain.tsx` is the falling-petals background — pure CSS animation
(`animate-petal-fall` in `tailwind.config.ts`), respects `prefers-reduced-motion` via the
`motion-reduce:hidden` class. Use `density="subtle"` on authenticated pages, `density="normal"` on
the public homepage/login.

## Routing

`app/(app)/layout.tsx` is the authenticated shell (nav + floral bg + `AuthGuard`) for every feature
page. `app/page.tsx` and `app/login/page.tsx` sit outside that group and have no nav chrome.

## Constraints from static export

`output: "export"` means no server components with data fetching, no API routes, no middleware.
All data access is client-side Firebase SDK calls behind `"use client"`. Keep it that way — if a
feature seems to need a server route, it almost always doesn't on this stack (do it via Firestore
directly or, if truly needed, a Cloud Function called from the client).
