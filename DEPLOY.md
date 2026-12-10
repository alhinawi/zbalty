# zbalty — build and deploy notes

Static Next.js export plus one Pages Function for the API. No server, no database server, no paid services.

## Build
- Install: `npm ci`
- Build: `npm run build`  (Next 15.5.4, static export)
- Output directory: `out`
- Node 20 or 22.

## Cloudflare Pages
- Framework preset: none (or Next.js static). Build command `npm run build`, output `out`.
- The API is a Pages Function at `functions/api/[[route]].ts` (Hono). It is compiled by Pages automatically from that folder; nothing extra to configure.
- KV binding: `REQUESTS` (namespace `zbalty-requests`, id `3bb6f7927acb4eae996840af8e05df05`). Set it in the Pages project settings (Settings > Functions > KV namespace bindings) for both Production and Preview.
- Environment variable: `COLLECTOR_CODE=2468` (collector screen gate). Set it in the Pages project settings.
- `wrangler.toml` in the repo root mirrors both.
- **Sync trap:** Cloudflare Pages reads `wrangler.toml` and writes it into the project settings on **every build**. Anything set only in the dashboard (a binding, a variable, a compatibility flag) is overwritten by the next build from `main` without any warning. So `wrangler.toml` is the source of truth: change a binding or variable there and commit it, never only in the dashboard. A dashboard-only change looks fine until the next deploy silently reverts it.

## Known debt
- Password hashing uses PBKDF2-SHA256 with 10000 iterations (`PBKDF2_ITERATIONS` in `functions/api/[[route]].ts`). That is low, kept there only to stay inside the free plan's per-request CPU limit. Raise it first if the plan ever allows more CPU.

## Notes
- Everything is self-hosted: fonts in `public/fonts`, images in `public/img`. No external CDN calls at runtime.
- The PWA service worker is `public/sw.js`; bump `VERSION` there when cached assets change.
- Money lives in one place: `MONEY` in `lib/config.ts`, mirrored in `functions/api/[[route]].ts`. Brand and domain live in the same file.
