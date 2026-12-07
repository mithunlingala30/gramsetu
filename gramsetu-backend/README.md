# GramSetu – Backend (Express + Firebase Firestore)

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5000   (npm start for production)
```

**Swagger UI (interactive API docs): http://localhost:5000/api-docs** (raw spec: `/api-docs.json`).
Log in via `POST /api/auth/login`, copy the `token`, click **Authorize** and paste it to try protected endpoints.

Without Firebase keys it stores data in `data/dev-db.json` (a warning is printed). On first start
(non-production) it creates demo accounts and sample data:

| Role | Login | Password |
|---|---|---|
| Panchayat Admin | admin@gramsetu.in | Admin@12345 |
| Agriculture Officer | officer@gramsetu.in | Officer@12345 |

Villagers register through the frontend. Change the `SEED_*` values in `.env` before deploying.

## Save data in Firebase
1. Firebase console → create project → Firestore Database → Create database.
2. Project settings → Service accounts → Generate new private key → save as `serviceAccountKey.json` here.
3. In `.env`: `GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json`, a long random `JWT_SECRET`,
   optionally `DB_DRIVER=firestore`.
4. `npm run seed` (creates staff accounts + sample data in Firestore).
5. Publish `firestore.rules` (blocks direct browser access; only this API touches Firestore).

Collections: `users`, `schemes`, `announcements`, `prices`, `advisories`, `queries`.
Never commit `.env` or `serviceAccountKey.json`.

## CORS
`CLIENT_ORIGIN` must list the frontend's origin(s), e.g. `http://localhost:8443`.

## API (`/api`)
`POST auth/register|login`, `GET auth/me` · `GET/POST/PUT/DELETE schemes` (write: admin) ·
`GET/POST/DELETE announcements` (write: admin) · `GET prices`, `GET prices/history`, `POST/PUT/DELETE prices` (write: officer) ·
`GET/POST/DELETE advisories` (write: officer) · `POST queries`, `GET queries/mine` (villager) ·
`GET queries`, `POST queries/:id/reply` (admin) · `GET stats` (admin/officer) · `GET health`, `GET meta`.
Roles are enforced on the server (`401` not logged in, `403` wrong role).
