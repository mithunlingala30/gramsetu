# GramSetu – Backend

Express + Firebase Firestore backend for **GramSetu**.

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5000 (use `npm start` for production)
```

### API Documentation (Swagger UI)

- **Interactive Docs:** `http://localhost:5000/api-docs`
- **Raw OpenAPI Spec:** `http://localhost:5000/api-docs.json`

To test protected endpoints in Swagger UI:
1. Log in via `POST /api/auth/login`.
2. Copy the returned `token`.
3. Click **Authorize** and paste the token.

---

## Local Development & Demo Accounts

Without Firebase keys configured, the server falls back to storing data locally in `data/dev-db.json` (a warning is printed on startup). On first start in non-production mode, it seeds demo accounts and sample data:

| Role | Login | Password |
| --- | --- | --- |
| Panchayat Admin | `admin@gramsetu.in` | `Admin@12345` |
| Agriculture Officer | `officer@gramsetu.in` | `Officer@12345` |

> **Note:** Villagers register through the frontend. Update the `SEED_*` values in `.env` before deploying.

---

## Firebase Firestore Setup

1. Open the **Firebase Console**, create a project, and go to **Firestore Database → Create database**.
2. Go to **Project settings → Service accounts → Generate new private key**, and save the file as `serviceAccountKey.json` in `gramsetu-backend/`.
3. Update `.env`:
   - `GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json`
   - `JWT_SECRET` (set to a long random string)
   - `DB_DRIVER=firestore` *(optional)*
4. Seed staff accounts and sample data in Firestore:
   ```bash
   npm run seed
   ```
5. Publish `firestore.rules` (blocks direct browser access so only this API accesses Firestore).

**Firestore Collections:** `users`, `schemes`, `announcements`, `prices`, `advisories`, `queries`.

> **Security:** Never commit `.env` or `serviceAccountKey.json`.

---

## CORS Configuration

`CLIENT_ORIGIN` in `.env` must list the frontend origin(s), for example:

```env
CLIENT_ORIGIN=http://localhost:8443
```

---

## API Endpoints (`/api`)

Roles are enforced on the server (`401` if not logged in, `403` if wrong role).

| Resource | Endpoints | Access / Write Role |
| --- | --- | --- |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | Public / Authenticated |
| **Schemes** | `GET`, `POST`, `PUT`, `DELETE /schemes` | Write: `admin` |
| **Announcements** | `GET`, `POST`, `DELETE /announcements` | Write: `admin` |
| **Prices** | `GET /prices`, `GET /prices/history`, `POST`, `PUT`, `DELETE /prices` | Write: `officer` |
| **Advisories** | `GET`, `POST`, `DELETE /advisories` | Write: `officer` |
| **Queries** | `POST /queries`, `GET /queries/mine` | `villager` |
| **Queries (Admin)** | `GET /queries`, `POST /queries/:id/reply` | `admin` |
| **Stats** | `GET /stats` | `admin`, `officer` |
| **System** | `GET /health`, `GET /meta` | Public |
