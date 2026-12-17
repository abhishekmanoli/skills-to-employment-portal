# SkillBridge — Skills-to-Employment Support Portal

SkillBridge connects job seekers with verified employers and NGOs through **verified skills, rule-based skill gap diagnostics, free training recommendations, curated learning pathways, and local support services**.

> Software Engineering & Web Technology Project — KLE Technological University

---

## Overview

Many entry-level candidates hold practical abilities without formal verification, while employers struggle to screen skill readiness consistently. SkillBridge solves both sides in one unified portal:

- **Job Seekers (Students):** Build structured profiles, upload resumes with browser-side OCR skill extraction, complete skill assessments to earn verified badges, view transparent match scores and missing skills per job, enroll in free training, explore a 381-topic YouTube Learning Library, and locate nearby support centres on an interactive map.
- **Employers & NGOs:** Maintain verified organization profiles, post vacancies (moderated by admins before publishing), review ranked applicants sorted by match readiness, download candidate resumes securely, and track hiring pipeline updates.
- **Administrators:** Govern platform quality through employer and vacancy verification queues, user management, referral oversight, training/support-centre administration, Learning Library curation, and analytics dashboards.

---

## Features

### Student Portal (`/student/*`)
- **Career Dashboard:** Profile completion tracking, verified vs. self-reported skills, recent applications, and top-matched vacancies.
- **Profile & Resume Management:** Education, technical skills, projects, certifications, experience, PDF resume upload (`≤ 2 MB`), authenticated PDF viewing, and **OCR Resume Scanner** (powered by `pdfjs-dist` + `tesseract.js` in the browser).
- **Skill Assessments:** Timed quizzes graded server-side that award verified skill badges.
- **Skill Gap Analysis:** Rule-based skill matching (`matched ÷ required × 100`) showing proficiency gaps and targeted training/video suggestions.
- **Job Discovery & Application Tracking:** Filter active verified vacancies by type, location, or match score; bookmark roles; apply and track status timelines (`Applied → Under Review → Shortlisted → Interview Scheduled → Selected / Rejected`).
- **Free Training & Support Centres:** Enroll in zero-cost courses with progress tracking and discover nearby skill centres, counselling hubs, and employment exchanges via geospatial search (`2dsphere` + Leaflet).
- **Learning Library (`/learn`, `/student/learn`):** 25 employability and life-readiness categories covering 381 topics with cached YouTube video embeds.

### Employer Portal (`/employer/*`)
- **Workspace Overview:** Active vacancy metrics, candidate pipeline summary, and verification status.
- **Vacancy Management:** Create, edit, and close job/internship postings with required skill tags.
- **Candidate Pipeline:** Search and filter applicants by status or match score, inspect candidate readiness, retrieve applicant resumes securely, and update hiring statuses (triggers real-time in-app and optional email notifications).
- **Company Profile:** Organization branding and verification status management.

### Admin Portal (`/admin/*`)
- **Platform Analytics:** User sign-ups, referral pipeline breakdown, top demanded skills, common skill gaps, and training engagement charts (`Recharts`).
- **Moderation Queues:** Approve or reject employer/NGO registrations and job vacancies before they become visible to job seekers.
- **Catalog & User Governance:** Activate/deactivate user accounts, curate free trainings and geospatial support services, audit referrals, and manage/pin YouTube videos in the Learning Library.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18 (JSX), Vite 6, React Router 6, Tailwind CSS 3, Lucide Icons, Recharts, Leaflet, `pdfjs-dist`, `tesseract.js` |
| **Backend** | Node.js (≥ 20), Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, Multer (memory storage), Helmet, CORS, `express-rate-limit`, Nodemailer |
| **Database** | MongoDB Atlas (separate `skillbridge`, `skillbridge_dev`, and `skillbridge_test` databases) |
| **File Storage** | Vercel Blob (`@vercel/blob`, private access via authenticated API streams) with local fallback for development |
| **Deployment** | Vercel (Static Vite SPA for `client/` + Vercel Node.js Serverless Functions for `server/`) |

---

## Architecture

```
┌───────────────────────────┐         HTTPS + JWT         ┌──────────────────────────────────┐
│  React + Vite SPA         │ ──────────────────────────▶ │  Express API (server/)           │
│  client/                  │   VITE_API_URL or /api      │  - Vercel adapter: api/index.js  │
│  - Browser OCR (pdf/ocr)  │ ◀────────────────────────── │  - Cached MongoDB connector      │
└───────────────────────────┘      JSON / PDF stream      │  - RBAC, Match Engine, Auth      │
                                                          └───────────┬──────────────┬───────┘
                                                                      │              │
                                                      Mongoose 8      ▼              ▼  @vercel/blob
                                                            ┌──────────────┐  ┌──────────────┐
                                                            │ MongoDB Atlas│  │ Vercel Blob  │
                                                            └──────────────┘  └──────────────┘
```

- **State & Caching Strategy:** After login or session restore, the frontend hydrates role-scoped data from `GET /api/bootstrap` into client storage and syncs optimistic mutations back to the Express API.
- **Resume Security:** PDFs are uploaded in memory (`≤ 2 MB`, `%PDF-` magic-byte verified), stored privately in Vercel Blob, and streamed exclusively through authenticated endpoints (`/api/profile/me/resume` and `/api/referrals/:id/resume`).

---

## Folder Structure

```text
SkillBridge/
├── .claude/
│   └── launch.json                 # Local IDE dev server launch definitions
├── client/                         # React + Vite frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/             # common/, layout/, ui/
│   │   ├── context/                # AuthContext (JWT session & bootstrap sync)
│   │   ├── layouts/                # PublicLayout, StudentLayout, EmployerLayout, AdminLayout
│   │   ├── pages/                  # public/, auth/, student/, employer/, admin/, learning/
│   │   ├── routes/                 # AppRoutes.jsx
│   │   ├── services/               # REST API client, dataStore, domain services
│   │   ├── styles/                 # Tailwind entry CSS & responsive layout classes
│   │   └── utils/                  # cn.js, resumeReader.js (browser OCR)
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tailwind.config.js
│   ├── vercel.json                 # SPA rewrite rules
│   └── vite.config.js
├── server/                         # Express + Mongoose REST API
│   ├── api/
│   │   └── index.js                # Vercel serverless handler exporting Express app
│   ├── src/
│   │   ├── config/db.js            # Cached Mongoose connector (serverless-safe)
│   │   ├── controllers/            # auth, profile, vacancy, match, referral, training, learning, misc
│   │   ├── middleware/             # JWT auth, role guards, mongoSanitize, error handler
│   │   ├── models/                 # 11 Mongoose schemas
│   │   ├── routes/                 # /api route definitions
│   │   ├── seed/                   # Seed data, learning topic parser, YouTube fetcher
│   │   ├── services/               # matchService, notificationService, profileService, resumeStorageService, youtubeService
│   │   ├── utils/                  # HTTP helpers & input sanitizers
│   │   ├── app.js                  # Express app factory (CORS, Helmet, trust proxy, DB guard)
│   │   └── server.js               # Standalone HTTP entrypoint for local development
│   ├── tests/
│   │   └── api.test.js             # 18 automated integration & security tests (node:test + supertest)
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── vercel.json                 # Serverless rewrite rules
├── docs/
│   └── API.md                      # REST API endpoint reference
├── .gitignore
├── package.json                    # Monorepo root helper scripts
└── README.md
```

---

## Installation

### Prerequisites
- **Node.js** `20.x` or newer (`npm` included)
- A **MongoDB Atlas** cluster (M0 free tier works)

### Install All Dependencies

```bash
npm run install:all
```

This runs `npm install` in both `client/` and `server/`.

---

## Environment Setup

Environment files containing secrets (`.env`, `.env.*`) are gitignored. Never commit credentials.

### 1. Backend (`server/.env`)

Copy [server/.env.example](server/.env.example) to `server/.env`:

```bash
cp server/.env.example server/.env
```

Configure the required variables:
- `PORT` — Standalone backend port (`5000` default; use `5001` on macOS if AirPlay Receiver occupies port `5000` — `client/vite.config.js` automatically reads `server/.env`'s `PORT` for the `/api` dev proxy).
- `MONGO_URI` — MongoDB Atlas URI pointing to `skillbridge_dev` for local development (URL-encode special password characters such as `$` → `%24`, `@` → `%40`).
- `JWT_SECRET` — Long random string (`64+` characters recommended).
- `JWT_EXPIRES_IN` — Token lifetime (e.g., `7d`).
- `CLIENT_ORIGIN` — Frontend URL (`http://localhost:3000` locally; comma-separated origins supported, with the first origin used for password-reset links).
- `BLOB_READ_WRITE_TOKEN` & `BLOB_ACCESS=private` — Required in Vercel production for persistent PDF resume uploads; leave blank locally to use the development fallback.
- `YOUTUBE_API_KEY`, `SMTP_*`, `MAIL_FROM` — Optional; YouTube falls back to public search parsing and notifications remain available in-app if unset.

### 2. Frontend (`client/.env`, optional locally)

See [client/.env.example](client/.env.example):
- `VITE_API_URL` — Leave unset in local dev to use Vite's `/api` proxy, or set to `https://<your-backend>.vercel.app/api` in production.
- `VITE_APP_TITLE` / `VITE_APP_DESCRIPTION` — Display metadata.
- `VITE_ENABLE_DEV_TOOLBAR` — Set to `"false"` in production; in local dev mode, `DevPersonaToolbar` enables quick switching between Student, Employer, and Admin demo personas.

---

## Running Frontend and Backend

### Optional: Seed Local Development Database

> Only run against your development database (`skillbridge_dev`), never unapproved against production.

```bash
npm run seed --prefix server     # Demo accounts, vacancies, trainings, support centres, assessments, 381 topics
npm run videos --prefix server   # Optional: prefetch YouTube video metadata into MongoDB
```

Seeded demo accounts share password `SkillBridge2026!` (`aarav.sharma@example.com`, `ananya.iyer@kaveritech.example`, `admin@skillbridge.example`, and additional Indian student/employer personas).

### Start Development Servers

Run in two terminals:

```bash
npm run dev:server   # Starts Express API on http://localhost:<PORT>/api
npm run dev:client   # Starts Vite React app on http://localhost:3000
```

### Build Frontend for Production

```bash
npm run build        # Outputs production bundle to client/dist/
```

---

## Testing & Code Quality

| Command | Scope | Notes |
|---|---|---|
| `npm run lint --prefix client` | Frontend ESLint (`client/eslint.config.js`) | Enforces React, Hooks, and JS rules (`0` warnings/errors) |
| `npm run build` | Vite production bundle check | Verifies client bundling (`dist/`) |
| `npm test --prefix server` | Backend API & security suite (`server/tests/api.test.js`) | Runs 18 tests (`node:test` + `supertest`) against an **isolated `skillbridge_test` database**, leaving `skillbridge` and `skillbridge_dev` untouched |

---

## API Documentation

Full endpoint documentation—including authentication, profile/resume streams, vacancy verification, matching engine, referrals, free trainings, geospatial support centres, notifications, Learning Library, and admin analytics—is maintained in [docs/API.md](docs/API.md).

---

## Vercel Deployment

Deploy `client/` and `server/` as **two separate Vercel projects** linked to the same repository:

1. **Create a Private Vercel Blob Store** in Vercel Storage and copy `BLOB_READ_WRITE_TOKEN`.
2. **Backend Project (`server`):**
   - **Root Directory:** `server`
   - **Framework Preset:** Express / Node.js (`>= 20`)
   - **Environment Variables:** Set rotated production `MONGO_URI` (pointing to `/skillbridge`), rotated `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_ORIGIN=https://<frontend-domain>.vercel.app`, `BLOB_READ_WRITE_TOKEN`, and `BLOB_ACCESS=private`.
3. **Frontend Project (`client`):**
   - **Root Directory:** `client`
   - **Framework Preset:** Vite (`npm run build`, output `dist`)
   - **Environment Variables:** `VITE_API_URL=https://<backend-domain>.vercel.app/api`, `VITE_APP_TITLE=SkillBridge`, `VITE_APP_DESCRIPTION=Skills-to-Employment Support Portal`.
4. After deploying the frontend, confirm `CLIENT_ORIGIN` on the backend matches the exact deployed frontend origin and redeploy the backend if updated.

---

## Contributor Guidelines

1. **Branching:** Create feature/fix branches off `main`; open Pull Requests into `main` rather than pushing directly to `main`.
2. **Before Opening a PR:**
   - Run `npm run lint --prefix client`
   - Run `npm run build`
   - Run `npm test --prefix server`
3. **Environment Hygiene:** Never commit `.env` files, API keys, or MongoDB URIs; update `.env.example` when introducing new configuration keys.
4. **Architecture Conventions:** Keep frontend components modular inside `client/src/` using the neutral minimalist Tailwind design system, and keep backend business logic separated into controllers, services, and Mongoose models under `server/src/`.

---

## Team

| Name | GitHub |
|---|---|
| Abhishek Manoli | [@abhishekmanoli](https://github.com/abhishekmanoli) |
| Karthik | [@Cartlal](https://github.com/Cartlal) |
