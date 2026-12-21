# LPH-Marketing

Command center for Limperial Luxury and LP Home. Overview, Morning Brief, and Content Calendar.

The app is a static site for **GitHub Pages**. Sign-in and live team data use **Firebase Authentication (Email/Password)** and **Cloud Firestore** on the free Spark plan. Showroom data stays private behind sign-in.

January 2027 is seeded for both Limperial Luxury and LP Home (13 posts each, eight multi-product boost candidates). If Firestore is empty on first signed-in load, the app writes that verified calendar, the team list, and the Meta performance snapshots. If Firestore cannot be reached, the same January calendar is shown locally so nothing is lost.

## Local development

```bash
cp .env.example .env.local
# fill in the Firebase web config
npm install
npm run dev
```

Production static build:

```bash
npm run build
```

The site is written to `out/`.

## Environment variables

Set these as GitHub Actions secrets, and in `.env.local` for local work:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_BASE_PATH` — `/<repo>` on a GitHub Pages project site, or empty for a custom domain

The GitHub Pages workflow sets `NEXT_PUBLIC_BASE_PATH` to `/<repository-name>` automatically.

## Firebase setup (Spark plan)

Create the Firebase project under `limperialhome.mkt2@gmail.com`.

1. Open [Firebase Console](https://console.firebase.google.com/) and create a project. Stay on the free Spark plan.
2. Add a **Web** app and copy the config values into the environment variables above.
3. Enable **Authentication → Sign-in method → Email/Password**.
4. Create **Cloud Firestore** in production mode.
5. Publish `firestore.rules`. Signed-in teammates can read and write showroom data. Meta performance snapshots stay readable to signed-in users, and only `limperialhome.mkt2@gmail.com` can write them. From this repo:

   ```bash
   npx firebase-tools login
   npx firebase-tools use <project-id>
   npx firebase-tools deploy --only firestore:rules
   ```

6. In Authentication → Settings → Authorized domains, add:
   - `localhost`
   - `<user>.github.io`
   - any custom domain
7. Create team accounts in Authentication, or let a teammate use **Need an account? Create one** on the sign-in screen. After the team is in, you can disable public sign-up in Firebase if you prefer to add users yourself.

## GitHub Pages handoff

1. Push this repository to GitHub.
2. In the repo, open **Settings → Pages** and set the source to **GitHub Actions**.
3. Add the six `NEXT_PUBLIC_FIREBASE_*` values as **Settings → Secrets and variables → Actions** secrets.
4. Merge to `main`. `.github/workflows/deploy-pages.yml` builds the static site and deploys it.
5. Open `https://<user>.github.io/<repo>/` and sign in.

The marketing team can then update calendar posts and Morning Briefs from the signed-in app. Social & Ad Performance stays read-only for teammates. The daily Meta sync signs in as `limperialhome.mkt2@gmail.com` and saves snapshots from the unlinked `/sync/meta/` path. No Grok Bot hosting is required.

## What stays the same

- Both showrooms, January 2027 peak-day posts, recommended GMT+7 times, Drive photo links, and workload credits
- Captions credited to Sopheak or Vakhim; Mengheang credited for photography
- Confidentiality rules that hide prices, stock, and internal product codes
