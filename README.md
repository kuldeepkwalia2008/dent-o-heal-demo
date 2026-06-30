# DENT-O-HEAL — Website + Backend

A high-converting marketing site for DENT-O-HEAL (Dr. Manvir Sidhu), a dental clinic in
Tagore Garden, New Delhi. Built with Vite + React on the frontend and Vercel serverless
functions on the backend, ready to deploy as-is.

## What's included

- **Frontend** — Vite + React + Tailwind CSS. Single-page site: hero, doctor bio, services,
  why-us, real reviews, a live open/closed status badge computed from clinic hours, a booking
  form, and an embedded map with address + hours.
- **Backend** — `/api/appointments` (Vercel serverless function) validates and accepts booking
  requests, with honeypot spam protection, basic rate limiting, and optional email notification
  via [Resend](https://resend.com). `/api/health` is a basic uptime check.
- All clinic content (hours, phone, services, reviews) lives in one file:
  `src/lib/clinic.js` — edit that file to update the entire site.

## Run locally

```bash
npm install
npm run dev
```

Visit the printed local URL. The booking form will POST to `/api/appointments`; when running
`vite dev` alone, that route won't exist — use `vercel dev` instead (see below) to run the API
functions locally too:

```bash
npm install -g vercel   # one-time
vercel dev
```

## Configure email notifications (optional)

By default the booking form works without any setup — submissions are validated and logged.
To get an email every time someone books:

1. Create a free account at [resend.com](https://resend.com) and grab an API key.
2. Copy `.env.example` to `.env.local` and fill in `RESEND_API_KEY` and `CLINIC_NOTIFY_EMAIL`.
3. Add the same two variables in **Vercel → Project Settings → Environment Variables** before
   deploying.

If you'd rather pipe submissions into a Google Sheet, Airtable, or CRM instead, swap the
`notifyClinic()` function body in `api/appointments.js` — the validated submission object is
already prepared for you.

## Deploy to Vercel

```bash
npm install -g vercel   # one-time
vercel
```

Or push this folder to a GitHub repo and import it in the Vercel dashboard — it auto-detects
the Vite framework and the `/api` functions, no extra configuration needed.

## Customize

- **Clinic info, hours, services, reviews** → `src/lib/clinic.js`
- **Colors / fonts** → `tailwind.config.js`
- **Open/closed logic** → `src/lib/hours.js`
- **Page sections** → `src/components/*.jsx`, composed in `src/App.jsx`

## Notes on the data used

Hours were not fully listed on the source Google Business profile (only "Closed · Opens
4:45 pm" was visible at scrape time), so a standard split-shift schedule was assumed in
`src/lib/clinic.js`. Confirm and update the `hours` object with the clinic's exact timings
before going live.
