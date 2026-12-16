# LPH-Marketing

Shared monthly social calendar for Limperial Luxury (LPL) and LP Home (LPH). Content Calendar is the first section.

Each showroom has its own months and posts. The January 2027 Limperial plan is seeded. LP Home starts empty and grows by spreadsheet upload or by adding posts.

The published app is meant to be public, opened with the shared password from the team secrets. People type their name once in the browser so comments and edits show who made them.

Local development uses PGlite when `DATABASE_URL` is unset. Set `CONTENT_CALENDAR_PASSWORD` in the environment before starting the server. Do not commit that value or write it into a file in this repo.

```bash
npm install
npm run dev
```
