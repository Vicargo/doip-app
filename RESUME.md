# Resume / Handoff — Phase 2 (NeonDB migration pending)

> Working notes to continue the project from another machine **outside the corporate proxy**.
> Last updated: 2026-06-18.

## TL;DR
The monorepo skeleton (Phase 2) is **complete and pushed to GitHub**. The only thing left to close Phase 2 is **running the first Prisma migration against NeonDB**, which was blocked on the corporate network (firewall blocks PostgreSQL port 5432). Do it from a network without the proxy.

## Current state
- Repo: https://github.com/Vicargo/doip-app.git — branch `main`, working tree clean.
- `yarn build` (Turborepo) is green across all packages.
- The NestJS API boots with the 7 isolated engine modules and the `/health` endpoint.
- `/health` currently returns `{"status":"ok","database":"down"}` because no migration/DB connection exists yet.

## Why it was paused (the blocker)
The corporate firewall/proxy (`http://172.18.251.1:3128`) **blocks outbound TCP port 5432** (native PostgreSQL) to `*.neon.tech`. Only HTTP/HTTPS pass through the proxy, so `prisma migrate dev` fails with `P1001: Can't reach database server`.
Decision: resume from a machine **outside** the corporate network, where 5432 is open and Prisma works normally.

## Environment notes (corporate machine only — may NOT apply elsewhere)
These were workarounds for the corporate environment. On a normal network you likely won't need them:
- **Package manager is yarn (classic 1.x), NOT pnpm.** The corporate Nexus served a corrupted pnpm tarball (`EINTEGRITY`). On a normal network pnpm would work, but the repo is standardized on yarn (see ADR-002). Keep using `yarn`.
- **Prisma binary downloads** were blocked by the proxy's TLS interception. Fixed with `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt`. Outside the corporate network this env var is **not needed**.
- `@nestjs/cli` was removed (its `@angular-devkit` dep was missing from Nexus); the API builds with plain `tsc`. This is fine everywhere.

## Steps to resume (run from a non-corporate network)

```bash
# 1. Clone and install
git clone https://github.com/Vicargo/doip-app.git
cd doip-app
yarn install

# 2. Create the .env files (they are gitignored — NOT in the repo).
#    Use the templates and fill in the real NeonDB credentials:
#      packages/database/.env   <- from packages/database/.env.example
#      apps/api/.env            <- from apps/api/.env.example
#    Need BOTH:
#      DATABASE_URL  -> pooled host  (…-pooler.…neon.tech)  for the app runtime
#      DIRECT_URL    -> direct host  (no "-pooler")          for Prisma Migrate

# 3. Generate the Prisma client
yarn workspace @doip/database db:generate

# 4. Run the first migration (creates the 6 tables in NeonDB)
yarn workspace @doip/database db:migrate   # = prisma migrate dev --name init

# 5. Verify end-to-end
yarn workspace @doip/api build
yarn workspace @doip/api start
#   then: curl http://localhost:3001/health  -> expect "database":"up"

# 6. Commit the generated migration folder and push
git add packages/database/prisma/migrations
git commit -m "feat(db): initial NeonDB migration (Company Repository)"
git push
```

This **closes Phase 2**.

## Security reminder
The NeonDB dev credential was shared in chat. **Rotate it** in the Neon dashboard before production, and keep `.env` files out of git (they are already gitignored).

## What's next after the DB is connected
Recommended order:
1. **Company Repository** engine — append-only CRUD over the `Company` + snapshot tables (see `DATA_MODEL.md`).
2. **Discovery Engine** — top-of-funnel intake.
Alternatives: Next.js + shadcn/ui frontend (`apps/web`), or BullMQ + Redis queues (ADR-005).

## Key reference docs (repo root)
- `PRODUCT.md`, `FOUNDATION.md` — vision & principles.
- `SYSTEM_DESIGN.md` — the 7 logical engines.
- `ARCHITECTURE.md` — tech stack, Railway deploy, queues.
- `SCORING.md` — score formulas & feedback loop.
- `DATA_MODEL.md` — Company Repository data model (append-only).
- `DECISIONS.md` — ADR-001..006 (006 = auth/Clerk deferred to Phase 3).
