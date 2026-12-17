# LPH-Marketing

Command center for Limperial Luxury and LP Home. Overview, Morning Brief, and Content Calendar.

Each showroom has its own months and posts. The January 2027 Limperial Luxury plan is seeded. LP Home starts empty and grows by spreadsheet upload or by adding posts. Morning Briefs are shared by the team and start empty.

The published app stays private. People who can open it sign in to Grok Bot. The shared password gate is used if the app is later made public. People set their name in the browser so comments and edits show who made them.

A daily job can replace one day's brief with `POST /api/morning-briefs`. Send `Authorization: Bearer` set to `MORNING_BRIEF_API_TOKEN`, or to `CONTENT_CALENDAR_PASSWORD` when that token is unset. The body is `{ "date": "YYYY-MM-DD", "summary": "optional", "items": [{ "category": "competitors|cambodia|platforms|trends", "title": "", "summary": "", "takeaway": "", "showroom": "lpl|lph|both", "publishedOn": "YYYY-MM-DD", "sourceUrl": "https://...", "sourceLabel": "" }] }`. The call replaces that day's items and keeps the team's notes. While the app is private, the host answers before this route runs unless the caller is signed in, so the job cannot reach it until the app is public.

Local development uses PGlite when `DATABASE_URL` is unset. Set `CONTENT_CALENDAR_PASSWORD` in the environment before starting the server. Do not commit that value or write it into a file in this repo.

```bash
npm install
npm run dev
```
