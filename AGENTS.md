# AGENTS.md

Meu Barbeiro: booking and management for barbershops, multi-tenant. pnpm monorepo with `api/` (Express, Prisma, PostgreSQL) and `web/` (React 19, Vite, Tailwind v4, Sonido).

## Commands

```bash
pnpm install                # also runs prisma generate
pnpm dev                    # web on :5173 in demo mode, no API or database
pnpm dev:full               # web and API; needs PostgreSQL and api/.env
pnpm lint                   # web only, zero warnings allowed
pnpm test                   # api (node:test through tsx) and web (Vitest)
pnpm build                  # tsc for the api, tsc and vite build for the web
pnpm test:e2e               # Playwright in demo mode, starts the web on :5173
pnpm --filter api prisma:migrate        # create a migration
pnpm --filter api exec tsx src/seed.ts  # demo barbershop in the database
```

One file: `cd api && npx tsx --test src/lib/schedule.test.ts`, or `cd web && npx vitest run src/lib/hours.test.ts`. For E2E without a downloaded browser, set `PLAYWRIGHT_CHROME_PATH`.

## Map

- `api/src/app.ts`: middleware and route registration. `api/src/server.ts`: startup and periodic jobs.
- `api/src/routes/*.routes.ts`: one file per area, tests beside them. `api/src/lib/` and `api/src/domain/`: pure rules, tested without a database.
- `api/src/services/`: reminders, recurring bookings, Telegram. `api/src/integrations/mercado-pago.ts`: payments.
- `api/src/middleware/`: session, tenant (`barbershop.ts`) and expired-plan lock (`subscription.ts`).
- `web/src/lib/repository.ts`: every data call of the web, with two implementations: API and demo.
- `web/src/features/<area>/`: screens (client, barber, admin, public, onboarding). `web/src/components/ui/`: Navalha components over Sonido; see `docs/DESIGN_SYSTEM.md`.
- `local/`: Mercado Pago mock (`mp-mock/`), smoke script and test personas.

## Rules

- Every query is scoped to the barbershop in the request. A route that reads or writes by id must also filter by `barbershopId`.
- A new `repository.ts` method needs both branches: `mockEnabled` and API. The E2E suite only sees the demo one.
- Dates belong to the barbershop's time zone, not to the browser or the server.
- A booking can be taken while the user decides. Conflict checks live in the API; never trust the slots shown by the web.
- Prices are in cents in `*Cents` columns. Payment status changes only through the verified webhook.
- Schema changes need a migration in `api/prisma/migrations/`. Never edit one that was applied.
- User-facing text in Brazilian Portuguese. Check screens at 390 px and in both themes.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.

## Gotchas

- Demo accounts exist only in `vite dev`; `import.meta.env.DEV` removes them from the build. Do not import mock data elsewhere.
- Vite allows one dev server per folder: stop `pnpm dev` before `pnpm test:e2e`.
- Reminders need both `TELEGRAM_BOT_TOKEN` and `REMINDERS_ENABLED=true`. Never set them locally with a real token.
- In `production`, the API requires `SESSION_SECRET` and an `ADMIN_PASSWORD` of 12 characters or more.
- Environment variables are listed in `docs/CONFIGURATION.md`. Update it with the `.env.example` files, and never commit real values.
- A push to `master` publishes the web and API images (`docker-build.yml`).
