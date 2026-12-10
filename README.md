# zbalty

Pickup service site: a Next.js static export in `app/`, plus one Pages Function
API (Hono) at `functions/api/[[route]].ts`.

Build and deploy notes are in [DEPLOY.md](DEPLOY.md).

Cloudflare Pages builds this repository on every push to `main`
(`npm run build`, output `out`) and serves it at https://zbalty.pages.dev.
