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
| Backend  | Node.js, Express 4 |
| Database | MySQL 8 (`mysql2` driver) |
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
│       ├── data/           # mockData.js – demo data
│       ├── styles/         # Tailwind entry CSS
│       └── utils/
├── server/                 # Express REST API
│   ├── .env.example
│   └── src/
│       ├── index.js        # App entry, mounts /api routes
│       ├── config/db.js    # MySQL connection pool
│       ├── routes/
│       ├── controllers/
│       └── middleware/
├── db/
│   ├── migrations/         # 001_init.sql – schema
│   └── seeds/              # 001_seed.sql – sample data
├── docs/                   # API.md and project documentation
└── package.json            # Root helper scripts
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 18 or newer
- [MySQL](https://dev.mysql.com/downloads/) 8 (only needed for the backend)

### 1. Clone and install

```bash
git clone https://github.com/abhishekmanoli/skills-to-employment-portal.git
cd skills-to-employment-portal
npm run install:all
```

### 2. Run the frontend

```bash
npm run dev:client
```

Open **http://localhost:3000**. The frontend works on its own, using the demo data in `client/src/data/mockData.js`.

### 3. Set up the database (optional, for the backend)

```bash
mysql -u root -p < db/migrations/001_init.sql
mysql -u root -p < db/seeds/001_seed.sql
```

### 4. Run the backend (optional)

Copy `server/.env.example` to `server/.env`, fill in your MySQL credentials, then run:

```bash
npm run dev:server
```

The API runs on **http://localhost:5000**. Check it with http://localhost:5000/api/health.

---

## Demo Accounts

Log in with any of these emails (any password works in demo mode):

| Role     | Email |
|----------|-------|
| Student  | `alex.morgan@university.edu` |
| Employer | `sarah.jenkins@techcorp.io` |
| Admin    | `admin@skillbridge.edu` |

After logging in, use the **persona toolbar** to switch between roles.

---

## Scripts

Run these from the project root:

| Command              | What it does |
|----------------------|--------------|
| `npm run install:all`| Install client and server dependencies |
| `npm run dev:client` | Start the React dev server (port 3000) |
| `npm run dev:server` | Start the Express API with auto-reload (port 5000) |
| `npm run build`      | Production build of the client into `client/dist` |

---

## API

See [docs/API.md](docs/API.md).

| Method | Route           | Description                    |
|--------|-----------------|--------------------------------|
| GET    | `/api/health`   | Health check                   |
| GET    | `/api/jobs`     | List active jobs               |
| GET    | `/api/jobs/:id` | One job with its required skills |

---

## Database Schema

`users` · `student_profiles` · `student_skills` · `education` · `employer_profiles` · `jobs` · `job_skills` · `applications`

Full definitions are in [db/migrations/001_init.sql](db/migrations/001_init.sql).

---

## Deployment

The frontend deploys to **Vercel**. In your Vercel project settings, set **Root Directory** to `client`. `client/vercel.json` already rewrites every route to `index.html`, so React Router routes keep working when a page is refreshed.

---

## Roadmap

- [ ] Connect the client services to the Express API instead of mock data
- [ ] Authentication API (register/login with hashed passwords and JWT)
- [ ] API endpoints for students, applications and assessments
- [ ] Resume upload

---

## Team

| Name | GitHub |
|------|--------|
| Abhishek Manoli | [@abhishekmanoli](https://github.com/abhishekmanoli) |
| Karthik | |
