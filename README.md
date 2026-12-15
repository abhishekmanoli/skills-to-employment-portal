# SkillBridge – Skills to Employment Portal

SkillBridge connects students with employers through **verified skills**. Students build a profile, take skill assessments, see the gap between their skills and a job's requirements, and apply to matching jobs and internships. Employers post vacancies and shortlist candidates ranked by match score. Admins oversee the platform.

> Software Engineering Mini Project – KLE Technological University, 3rd Semester

---

## Features

### Student
- **Dashboard** – profile completion, verified skills, recent applications
- **Profile** – education, skills, projects, certifications, experience, resume
- **Skill Assessments** – take quizzes to earn verified skill badges
- **Skill Gap Analysis** – rule-based comparison of your skills against a job's required proficiency
- **Job Discovery** – browse and filter jobs and internships, with a match score for each
- **My Applications** – track status (Applied → Under Review → Shortlisted → Interview → Selected / Rejected)

### Employer
- **Dashboard** – hiring overview and pipeline stats
- **Manage Jobs** – create, edit and close vacancies with required skills
- **Candidate Management** – review applicants, sorted by match score, and update their status
- **Company Profile** – company branding and details

### Admin
- **System Dashboard** – platform-wide users, jobs and activity overview

---

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18 (JavaScript/JSX), Vite 6, React Router 6, Tailwind CSS 3, Recharts, Lucide icons |
| Backend  | Node.js, Express 4, JWT, bcrypt, Multer, Nodemailer |
| Database | MongoDB Atlas + Mongoose 8 |
| Hosting  | Vercel (frontend) |

---

## Folder Structure

```
skills-to-employment-portal/
├── client/                 # React frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx        # App entry point
│       ├── App.jsx
│       ├── routes/         # AppRoutes.jsx – all page routes
│       ├── layouts/        # Public / Student / Employer / Admin layouts
│       ├── pages/          # public, auth, student, employer, admin pages
│       ├── components/     # ui/ (Button, Card, Modal…), layout/, common/
│       ├── context/        # AuthContext (logged-in user and role)
│       ├── services/       # auth, job, student, employer, skill, application services
││       ├── styles/         # Tailwind entry CSS
│       └── utils/
├── server/                 # Express REST API (MVC) + MongoDB
│   ├── .env.example        # copy to .env and fill in MONGO_URI, JWT_SECRET
│   ├── tests/api.test.js   # TC01–TC12 from the report (node:test + supertest)
│   └── src/
│       ├── server.js       # entry point (connects to MongoDB, starts Express)
│       ├── app.js          # middleware: helmet, cors, NoSQL-injection guard, errors
│       ├── config/db.js    # Mongoose connection
│       ├── models/         # users, profiles, employers, vacancies, trainings, enrollments,
│       │                   # referrals, supportservices, notifications, assessments, learningtopics
│       ├── routes/         # all /api routes (report §6.6)
│       ├── controllers/    # auth, profile, vacancy, match, referral, training, learning, misc
│       ├── services/       # matchService (FR5), youtubeService, notificationService
│       └── seed/           # seed.js, fetchVideos.js, parseTopics.js, data/
├── docs/API.md             # API reference
└── package.json            # Root helper scripts
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 20 or newer
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (free tier is fine)

### 1. Install

```bash
npm run install:all
```

### 2. Configure the backend

Copy `server/.env.example` to `server/.env` and set:

- `MONGO_URI` – your Atlas connection string. **URL-encode special characters in the password** (`$` → `%24`, `@` → `%40`).
- `JWT_SECRET` – any long random string.
- Optional: `YOUTUBE_API_KEY` (YouTube Data API v3). Without it the server reads public YouTube search results.
- Optional: `SMTP_*` for email notifications (in-app notifications always work).

In Atlas → *Network Access*, allow your IP address.

### 3. Seed the database

```bash
npm run seed --prefix server      # demo users, vacancies, trainings, support centres, assessments, 381 learning topics
npm run videos --prefix server    # fetch YouTube videos for every topic and STORE the links in MongoDB (~10 min)
```

Videos are also fetched on demand: the first time anyone opens a topic, the server searches YouTube and saves the links.

### 4. Run

```bash
npm run dev:server   # http://localhost:5000/api
npm run dev:client   # http://localhost:3000  (proxies /api to the server)
```

### 5. Test

```bash
npm test --prefix server   # runs TC01–TC12 against a separate skillbridge_test database
```

---

## Demo Accounts

Password for all: **`SkillBridge2026!`**

| Role     | Name | Email |
|----------|------|-------|
| Student  | Aarav Sharma | `aarav.sharma@example.com` |
| Student  | Priya Patil | `priya.patil@example.com` |
| Student  | Rohan Desai | `rohan.desai@example.com` |
| Student  | Sneha Kulkarni | `sneha.kulkarni@example.com` |
| Student  | Vikram Naik | `vikram.naik@example.com` |
| Employer | Ananya Iyer — Kaveri Tech Solutions (verified) | `ananya.iyer@kaveritech.example` |
| Employer | Ravi Kulkarni — Udyog Setu Foundation (NGO, unverified) | `ravi.kulkarni@udyogsetu.example` |
| Employer | Meera Joshi — Sahyadri Agro Foods (unverified) | `meera.joshi@sahyadriagro.example` |
| Admin    | Rajesh Hiremath | `admin@skillbridge.example` |

### Admin portal

| Page | What the admin does |
|------|---------------------|
| `/admin/dashboard` | Platform numbers, referral pipeline, sign-ups, most demanded skills and most common skill gaps |
| `/admin/vacancies` | Approve / reject vacancies (with reason) — only approved ones reach seekers (UC11) |
| `/admin/employers` | Verify, decline or revoke employers and NGOs |
| `/admin/users` | Search users, deactivate / reactivate accounts |
| `/admin/referrals` | All applications with status timeline; correct a status |
| `/admin/trainings` | Add, edit, deactivate free trainings (UC12) |
| `/admin/services` | Add, edit, remove support centres shown on the map |
| `/admin/learn` | Video coverage per category, fetch missing videos, re-search or pin exact YouTube links |

---

## Main features → report mapping

| Report | Where |
|--------|-------|
| FR1 JWT auth, bcrypt, 3 roles | `/api/auth/*`, protected React routes |
| FR2 Skills profile, resume PDF ≤ 2 MB, completeness % | Profile page, `/api/profile/me` |
| FR3 Free training catalogue + enroll + progress | *Free Training* page, `/api/trainings` |
| FR4 Admin-verified vacancies | Employer posts → admin approves in *System Administration* |
| FR5 Match score = matched ÷ required × 100, missing skills, suggested training | `/api/match`, Job Discovery, Skill Gap Analysis |
| FR6 Referral tracking with status timeline | *My Applications*, `/api/referrals` |
| FR7 Support services on a map (2dsphere, 10 km) | *Support Centres* page (Leaflet + OpenStreetMap) |
| FR8 In-app + email notifications | Bell icon, `/api/notifications/me` |
| FR9 Admin dashboard: verification queue, statistics | `/admin/dashboard` |
| Learning Library (youth-employability topics) | *Learning Library* page — embedded YouTube videos stored in MongoDB |
| Future scope: skill extraction from resumes | *Profile → Resume → Read my resume (OCR)* (pdf.js + Tesseract.js, in the browser) |

---

## Deployment

- **Frontend → Vercel**: Root Directory `client`, env `VITE_API_URL=https://<your-render-app>.onrender.com/api`.
- **Backend → Render**: Root Directory `server`, start command `npm start`, env vars from `.env.example` (`CLIENT_ORIGIN` = your Vercel URL).
- **Database → MongoDB Atlas**.

---

## Team

| Name | GitHub |
|------|--------|
| Abhishek Manoli | [@abhishekmanoli](https://github.com/abhishekmanoli) |
| Karthik | |
