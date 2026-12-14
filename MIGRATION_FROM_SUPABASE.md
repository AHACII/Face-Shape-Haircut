# Mn Supabase l server dyalek (Node.js + PostgreSQL)

## Chno tbddl
- `supabase/` w `src/lib/supabase.ts` tmsho7o, w `@supabase/supabase-js` t7ayd.
- `server/` jdid: Express + `pg`. Nfs l-table `customers` (`server/migrations/001_...sql`).
- `src/services/customerService.ts` daba kaysift `fetch` l `/api/customers`.
- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` ma b9awch khasin.

## Tashghil (local)
```bash
docker compose up -d                 # ola 3ndk PostgreSQL deja
cp server/.env.example server/.env   # 3dl DATABASE_URL ila khssk
npm run setup                        # install (frontend + server)
npm run migrate                      # kay5lq table customers
npm run server                       # API 3la :3001
npm run dev                          # frontend 3la :5173 (proxy /api -> :3001)
```

## Production
```bash
npm run build                        # kay5lq dist/
cd server && npm install && npm start
```
Ila `dist/` kayn, nfs l-server kaykhdem l-frontend m3a `/api` (domain wa7d).
Ila l-frontend f domain akhor: dir `VITE_API_URL=https://api.example.com/api` 9bl build w `CORS_ORIGIN` f `server/.env`.

## Nql l-data l9dima mn Supabase
Jib l-connection string dyal Supabase (Project Settings -> Database), w:
```bash
pg_dump --data-only --table=public.customers "SUPABASE_DB_URL" > customers_data.sql
psql "$DATABASE_URL" -f customers_data.sql   # morra mn ma dwwr npm run migrate
```

## Mola7ada 3la l-amn
F Supabase l-policies kanu kaydiro "Anyone" (anon y9dr y9ra/yktb/ymsa7). Daba l-API 3la nfs l-hal:
ay wa7d y3rf l-URL y9dr ykhdem. Ila l-app ghadi tkon 3la l-internet, zid login (wla API key 3la l-9ll) 9bl.
