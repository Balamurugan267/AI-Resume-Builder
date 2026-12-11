# Resumely – AI Resume Builder (MERN)

Create resumes, let AI polish them, and export to PDF.

**Stack:** MongoDB · Express · React (Vite) · Node.js · Anthropic API (Claude)

## Features
- Sign up / log in (JWT, bcrypt)
- Create, edit, delete multiple resumes with autosave
- Live A4 preview with two templates (Classic, Modern)
- AI tools: write a summary, turn rough notes into bullet points, suggest skills, and check keyword match against a job description
- Download as PDF (browser print dialog → "Save as PDF")

## Setup
1. Install Node 18+ and MongoDB (local, or a free MongoDB Atlas cluster).
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Configure the server:
   ```bash
   cp server/.env.example server/.env
   ```
   Then edit `server/.env`: set `MONGO_URI`, a long random `JWT_SECRET`, and your `ANTHROPIC_API_KEY` (from console.anthropic.com).
4. Run both apps:
   ```bash
   npm run dev
   ```
   Client: http://localhost:5173 · API: http://localhost:5000

## Production
```bash
npm run build   # builds client/dist
npm start       # Express serves API + built client on PORT
```

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Auth, returns JWT |
| GET | /api/auth/me | Current user |
| GET/POST | /api/resumes | List / create |
| GET/PUT/DELETE | /api/resumes/:id | Read / update / delete |
| POST | /api/ai/summary, /improve, /skills, /match | AI helpers |

## Structure
```
server/  config, models (User, Resume), middleware (JWT), routes (auth, resumes, ai)
client/  src/pages (Auth, Dashboard, Editor), components/ResumePreview, context/AuthContext
```
