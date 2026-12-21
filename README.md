# LPH-Marketing

Command center for Limperial Luxury and LP Home. Overview, Morning Brief, and Content Calendar.

Each showroom has its own months and posts. January 2027 is seeded for both Limperial Luxury and LP Home (13 posts each, eight multi-product boost candidates). Later months are left as the team saved them. Morning Briefs and Meta Performance are separate and are not replaced when the January calendar is rebuilt.

The published app stays private. People who can open it sign in to Grok Bot. The shared password gate is used if the app is later made public. People set their name in the browser so comments and edits show who made them.

Morning brief and performance updates use the same sign-in as the rest of the app. A private key does not authorize those calls.

Local development uses PGlite when `DATABASE_URL` is unset. Set `CONTENT_CALENDAR_PASSWORD` in the environment before starting the server. Do not commit that value or write it into a file in this repo.

```bash
npm install
npm run dev
```
