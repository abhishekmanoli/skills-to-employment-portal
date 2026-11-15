# SkillBridge – Skills to Employment Portal

## Folder structure

| Folder    | Purpose |
|-----------|---------|
| `client/` | React (JavaScript) + Vite + Tailwind frontend |
| `server/` | Node.js + Express REST API (`/api/*`) |
| `db/`     | MySQL schema migrations (`db/migrations`) and seed data (`db/seeds`) |
| `docs/`   | Project documentation (SRS, diagrams, API notes) |

## Getting started

1. `npm run install:all`
2. Create the database:
   - `mysql -u root -p < db/migrations/001_init.sql`
   - `mysql -u root -p < db/seeds/001_seed.sql`
3. Copy `server/.env.example` to `server/.env` and fill in your DB credentials.
4. Run `npm run dev:server` (port 5000) and `npm run dev:client` (port 5173).

See [docs/API.md](docs/API.md) for endpoints.
