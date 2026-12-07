# GramSetu – Frontend (React + Vite)

Talks to the GramSetu backend through `/api`. Start the backend first (see `gramsetu-backend`).

```bash
npm install        # or pnpm install
npm run dev        # http://localhost:8443  (proxies /api -> http://localhost:5000)
npm run build      # production build in dist/
```

* Backend on another host/port in dev: `API_URL=http://localhost:4000 npm run dev`
* Deployed build: set `VITE_API_URL=https://your-backend` at build time, and add this site's
  URL to `CLIENT_ORIGIN` in the backend `.env`.

## Pages
| Area | Who | URL |
|---|---|---|
| Home, Schemes, Crop Prices, Announcements | everyone | `/`, `/schemes`, `/prices`, `/announcements` |
| Ask questions / see replies | Villager | `/queries` |
| Dashboard, schemes, announcements, replies | Panchayat Admin | `/admin/*` |
| Dashboard, prices, advisories, history | Agriculture Officer | `/officer/*` |

Guests are redirected to `/login` and returned afterwards; a wrong role is redirected to its own home.

## Troubleshooting
* **Blank page** – fixed: `ScrollToTop` used to return a Promise from `useEffect` (`window.scrollTo` returns one in
  current Chrome), which crashed React. An error boundary now shows a message instead of a blank screen.
* The tab shows **GramSetu** with the bridge-and-sprout icon (`public/favicon.svg`, PNG/ICO variants alongside).
