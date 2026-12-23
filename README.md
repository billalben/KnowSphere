<div align="center">

# KnowSphere

**Short video courses with quizzes, discussions and certificates, plus the admin area that runs them.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Stripe](https://img.shields.io/badge/Stripe-635BFF?logo=stripe&logoColor=white)](https://stripe.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

[**Live demo**](https://knowsphere.billalbenz.com/)

</div>

![Home page with a sample course and quiz question](docs/screenshots/home.jpg)

## Try it

Open the [sign-in page](https://knowsphere.billalbenz.com/login) and pick a demo account. No sign-up needed.

| Button | What you get |
| --- | --- |
| **Try as learner** | Three courses at different stages, quizzes, progress and a certificate. Progress resets each time someone starts the demo. |
| **Explore admin (read-only)** | Every admin page, with changes turned off and real people hidden. |

| Learner dashboard | Admin dashboard |
| --- | --- |
| ![Learner dashboard with a course to continue](docs/screenshots/dashboard.jpg) | ![Admin dashboard with revenue and enrollment charts](docs/screenshots/admin.jpg) |

| Course page | Admin list |
| --- | --- |
| ![Course page with price, facts and instructor](docs/screenshots/course.jpg) | ![Admin user list as a table with filters and page numbers](docs/screenshots/lists.jpg) |

## Features

**Everywhere**

- Course, certificate and admin lists open as a table or as cards. The view and the number of rows per page are remembered.

**Learners**

- Search the catalog and filter it by topic or level. Filters live in the URL, so they survive reloads and can be shared.
- Watch free preview lessons before signing in.
- Enroll in free courses at once, or pay through Stripe Checkout.
- Resume a video where you stopped. A lesson completes itself near the end and offers the next one.
- Take single- and multiple-choice quizzes, checked on the server.
- Ask and answer questions under each lesson, and review courses you joined.
- Earn a certificate with a public link anyone can verify, or keep it private.

**Admins**

- Revenue, enrollments, new users and certificates over 7, 30 or 90 days, compared with the period before.
- Course editor with rich text, uploads, drag-and-drop chapters, lessons and quiz questions, and a checklist of what is missing.
- User list with search, role changes and bans.
- Review moderation, contact messages and categories.
- A log of every admin change, filterable and exportable to CSV.

## How it works

```mermaid
flowchart LR
  B[Browser] --> P[proxy.ts<br/>redirects only]
  P --> S[Server components]
  B --> A[Server actions]
  B --> R[Route handlers]
  S --> D[app/data<br/>access checks]
  D --> DB[(PostgreSQL<br/>via Prisma)]
  A --> DB
  R --> DB
  A --> G[Arcjet<br/>rate limits]
  A --> ST[Stripe Checkout]
  ST -- signed webhook --> R
  B -- presigned upload --> S3[(Tigris<br/>object storage)]
```

Some decisions worth knowing about:

- **Access is checked where data is read or changed.** `proxy.ts` only redirects early. The real checks are `requireAdmin()` and `requireUser()`, called by every admin and learner fetcher and action.
- **The demo admin is refused by default.** It has a role of its own, so `requireAdmin()` rejects it everywhere. Only page reads use the looser `requireAdminView()`, which also hides real people on the server.
- **Payment is confirmed by Stripe, not the browser.** Checkout creates a pending enrollment, and only the signed webhook makes it active.
- **Quiz answers stay on the server.** The browser never receives which option is correct before answering.
- **Video links are signed one at a time.** A lesson page signs only its own video, and a public preview works only for lessons marked as previews in published courses.
- **Certificates keep a copy of the course facts,** so they stay valid after a course is changed or deleted.
- **Uploads go straight to storage.** Each one is recorded first, so files that were never saved can be found and removed.

## Tech stack

| Area | Tools |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript |
| Interface | Tailwind CSS v4, shadcn/ui, Recharts, TipTap, dnd-kit |
| Data | PostgreSQL, Prisma 7 |
| Sign-in | better-auth with GitHub and email codes (Resend) |
| Payments | Stripe Checkout and webhooks |
| Protection | Arcjet, Zod |
| Files | Tigris (S3-compatible) with presigned URLs |

## Project layout

```text
app/
  (auth)/        Sign-in and email code
  (public)/      Home, catalog, course pages, certificates, legal
  dashboard/     Learner area
  admin/         Admin area
  api/           Auth, uploads, Stripe webhook, CSV export
  data/          Server-only data fetchers, grouped by who may call them
components/      Shared interface pieces
lib/             Auth, storage, Stripe, formatting, activity log, demo accounts
prisma/          Schema and demo content
```

## Run it locally

You need Node.js 22 or newer, pnpm, a PostgreSQL database (such as [Neon](https://neon.tech)), and test accounts for the services in `.env.example`. The [Stripe CLI](https://stripe.com/docs/stripe-cli) is only needed to test payments.

```bash
git clone https://github.com/billalben/KnowSphere.git
cd KnowSphere
pnpm install
cp .env.example .env        # then fill in the values
pnpm exec prisma db push    # create the tables
pnpm db:seed                # add demo courses, learners and activity
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). To test payments, run `pnpm stripe:listen` in a second terminal.

The seed only adds what is missing, and it refuses to run without a Stripe test key. `pnpm db:seed --refresh-dates` moves the demo activity to today.

### Environment variables

`lib/env.ts` checks them at startup and names any that are missing.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Session secret, and the public address of the site |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub sign-in |
| `RESEND_API_KEY`, `EMAIL_FROM` | Sending sign-in codes |
| `ARCJET_KEY` | Rate limits and bot protection |
| `AWS_*`, `NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES` | File storage |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments |
| `DEMO_MODE` | `true` shows the one-click demo accounts. Off by default. |

### Scripts

| Command | Does |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build`, `pnpm start` | Build and run for production |
| `pnpm lint`, `pnpm typecheck` | Check the code |
| `pnpm db:seed` | Add demo content |
| `pnpm stripe:listen` | Forward Stripe webhooks to your machine |

### Deploying

Set the variables above on your host, with `BETTER_AUTH_URL` as the public address. Point the GitHub callback to `/api/auth/callback/github` and a Stripe webhook to `/api/webhook/stripe`.

## Known limits

- Quiz results are shown but not saved.
- Certificates can be printed or saved as PDF from the browser; there is no separate download.
- There are no automated tests yet.

## License

[MIT](./LICENSE)
