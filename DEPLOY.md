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
- KV binding: `REQUESTS` (namespace `grar-requests`, id `b95f9f4290d44d688852b2239dc6d096`). Set it in the Pages project settings (Settings > Functions > KV namespace bindings) for both Production and Preview.
- Environment variable: `COLLECTOR_CODE=2468` (collector screen gate). Set it in the Pages project settings.
- `wrangler.toml` in the repo root mirrors both; keep them in sync if the project is deployed through Wrangler instead of git.

## Notes
- Everything is self-hosted: fonts in `public/fonts`, images in `public/img`. No external CDN calls at runtime.
- The PWA service worker is `public/sw.js`; bump `VERSION` there when cached assets change.
- Money lives in one place: `MONEY` in `lib/config.ts`, mirrored in `functions/api/[[route]].ts`. Brand and domain live in the same file.
