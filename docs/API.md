# API Reference

Base URL: `http://localhost:5000/api` · JSON bodies · auth header `Authorization: Bearer <JWT>`

| Method | Route | Role | Description |
|--------|-------|------|-------------|
| GET | /health | public | Health check |
| POST | /auth/register | public | Register (student / employer) → `{ token, user }` |
| POST | /auth/login | public | Login → `{ token, user }` (401 `Invalid credentials`) |
| GET | /auth/me | any | Current user |
| POST | /auth/forgot-password, /auth/reset-password | public | Password reset |
| GET | /bootstrap | any | All data the signed-in role needs (used by the React app) |
| GET / PUT | /profile/me | student | Skills profile (completeness % computed server-side) |
| POST / GET | /profile/me/resume | student | Upload PDF resume (≤ 2 MB, `%PDF-` verified, Vercel Blob) / stream own resume |
| PUT | /profile/me/saved-jobs/:jobId | student | Toggle bookmark |
| GET | /trainings?skill=&mode=&location=&q= | public | Free trainings (cost = 0) |
| GET | /trainings/:id | public | Training + stored YouTube videos |
| POST / PUT / DELETE | /trainings[/:id] | admin | Manage trainings (DELETE deactivates) |
| POST | /trainings/:id/enroll | student | Enroll (returns existing enrollment if already enrolled) |
| GET | /trainings/enrollments/me | student | My enrollments |
| PATCH | /trainings/enrollments/:id | student | `{ progress }` or `{ completedVideoId }` |
| GET | /vacancies?q=&skill=&location=&type=&mine=1&verified= | public / employer / admin | Seekers see verified + active only |
| POST | /vacancies | employer | Post vacancy (saved with `verified=false`) |
| PUT | /vacancies/:id | owner / admin | Edit (edits send it back for verification) |
| PATCH | /vacancies/:id/close | owner / admin | Close |
| DELETE | /vacancies/:id | owner / admin | Delete |
| PATCH | /vacancies/:id/verify | admin | `{ approved, reason }` |
| GET | /match | student | Vacancies ranked by match score + missing skills + suggested trainings |
| GET | /match/:vacancyId/learning | student | Gap for one vacancy + trainings + YouTube videos per skill |
| POST | /referrals | student | Apply `{ vacancyId }` (409 if already applied) |
| GET | /referrals/me | student | My referrals with `history[]` timeline |
| GET | /referrals/:id/resume | owner employer / admin | Stream applicant's uploaded PDF resume (authenticated) |
| PATCH | /referrals/:id/status | owner employer / admin | `{ status, notes }` → notifies seeker |
| GET | /employer/applicants?vacancyId= | employer / admin | Applicants for my vacancies |
| GET / PUT | /employers/me | employer | Organisation profile (cannot self-verify) |
| GET | /admin/employers | admin | All employers / NGOs |
| PATCH | /admin/employers/:id/verify | admin | `{ approved, reason }` |
| GET | /admin/users, /admin/stats | admin | Users, platform statistics |
| GET | /admin/analytics | admin | Chart data: referral pipeline, monthly sign-ups, demanded / missing skills, popular trainings |
| PATCH | /admin/users/:id/status | admin | `{ active }` — deactivate or reactivate an account (deactivated users get 403) |
| GET | /services?all=1 | admin | Includes inactive services |
| POST | /learning/categories/:slug/fetch-videos | admin | Fetch videos in the background for topics that have none (202) |
| GET | /services?lat=&lng=&radiusKm=&type= | public | Support services (geo query, default 10 km) |
| POST / PUT / DELETE | /services[/:id] | admin | Manage support services |
| GET | /notifications/me | any | My notifications |
| PATCH | /notifications/:id/read, /notifications/read-all | any | Mark read |
| GET | /assessments | any | Assessments (no answer key) |
| POST | /assessments/:id/submit | student | `{ answers: { questionId: index } }` → graded on server |
| GET | /assessments/results/me | student | My results |
| GET | /videos?topic=&max= | public | Related YouTube videos (cached in MongoDB) |
| GET | /learning/categories | public | Learning-library categories with counts |
| GET | /learning/topics?category=&q= | public | Topics |
| GET | /learning/topics/:slug | public | One topic — fetches + stores YouTube links on first open (`?refresh=1` admin) |
| PUT | /learning/topics/:slug | admin | `{ searchQuery }` or pin `{ videoUrls: [...] }` |

Each stored video: `{ videoId, title, channel, duration, views, thumbnail, url, embedUrl }` — `embedUrl` is used as the `<iframe src>`.
