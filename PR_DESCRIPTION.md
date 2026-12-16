# CricWorldz foundation implementation

## Summary

This PR establishes the verified foundation for CricWorldz from the approved requirements and architecture. It adds the monorepo application shells, infrastructure services, initial data model, CI validation, and executable verification workflow.

This foundation includes frontend-only prototypes for UR-05 through UR-09 using explicitly simulated data. It deliberately excludes provider ingestion and account/payment/live service behavior until the external decisions and production-readiness gates recorded in `design-review.md` are complete.

## Changes Made

- Added `requirements.md` with functional, non-functional, acceptance, scope, and validation requirements.
- Added `architecture.md` with component/deployment diagrams, technology choices, data flows, failure modes, and requirements traceability.
- Added `design-review.md` with 17 findings, agreed decisions, open questions, and the production gate.
- Added `impl-plan.md` with 49 dependency-ordered tasks, blocked tasks, milestones, and parallel workstreams.
- Added `code-review.md` with peer-review findings, checklist evaluation, and dependency observations.
- Added `verification-report.md` with code, test, document, and environment verification results.
- Added `CHANGELOG.md` with foundation additions, changes, and known limitations.
- Added `README.md` with local setup and verification instructions.
- Added root `package.json` and `package-lock.json` for npm workspaces and `dev`, `build`, `test`, `lint`, `prisma:migrate`, and `verify` scripts.
- Added `.env.example` for local database, Redis, event bus, API, web, OIDC, and payment configuration.
- Added `.gitignore` for dependencies, build output, environment files, logs, tooling, and TypeScript build metadata.
- Added `docker-compose.yml` for PostgreSQL 17, Redis 7, and Redpanda with local/external broker listeners.
- Added `.github/workflows/ci.yml` for PostgreSQL-backed migration, lint, build, and test validation.
- Added `apps/api/package.json`, `tsconfig.json`, `tsconfig.build.json`, and `jest.config.js`.
- Added API workspace postinstall generation for Prisma Client.
- Added `apps/api/src/main.ts`, `app.module.ts`, `app.controller.ts`, and `infrastructure/infrastructure.module.ts`.
- Added Prisma schema and migration:
  - `apps/api/prisma/schema.prisma`
  - `apps/api/prisma/migrations/20261214000000_foundation/migration.sql`
  - `apps/api/prisma/migrations/migration_lock.toml`
- Added API unit coverage in `apps/api/test/app.controller.spec.ts`.
- Added HTTP integration coverage in `apps/api/test/app.integration.spec.ts`.
- Added `apps/web/package.json`, `tsconfig.json`, `next-env.d.ts`, `app/layout.tsx`, and `app/page.tsx`.
- Added `apps/web/app/globals.css` and a responsive, clearly labeled demo dashboard with fictional scores, commentary, and fixtures.
- Added `/profiles`, `/rankings`, `/news`, and `/alerts` demo routes with profile search, rankings filters, news categories, and session-only alert controls.
- Added `/series` and individual demo series routes with fixture lists, squads, standings, and computed Net Run Rate.
- Added shared site navigation in `apps/web/app/components/demo-shell.tsx`.
- Added `scripts/verify.ps1` and the `verify` package script.

## Test Evidence

The latest local verification suite produced:

```text
Test Suites: 2 passed, 2 total
Tests:       6 passed, 6 total
Snapshots:   0 total
Time:        5.511 s

PASS lint
PASS tests
PASS build
PASS prisma
FAIL dependency_audit
PASS documents
```

Additional evidence:

- [verification-report.md](./verification-report.md)
- [code-review.md](./code-review.md)
- CI configuration: [.github/workflows/ci.yml](./.github/workflows/ci.yml)

## Known Limitations

- The foundation is not a complete CricWorldz product implementation.
- Docker is unavailable in the current verification environment, so live container startup and migration deployment were not executed locally.
- Docker migration, Redis, Redpanda, and PostgreSQL runtime readiness require environment execution.
- No provider-backed live score, profile, ranking, schedule, series, editorial, account, subscription, or notification delivery behavior is implemented yet. Corresponding routes use fictional frontend data only.
- Demo NRR and points are calculated from fictional completed fixtures using illustrative rules; verify official competition rules before production use.
- Alert preferences are page-session state only and do not authenticate, persist, or send notifications.
- Live 4G/5G P95 latency, multi-AZ deployment, restore/recovery, provider replay, and notification race tests remain blocked or pending.
- `npm audit --omit=dev` reports 5 high and 1 moderate vulnerability; breaking Next.js/Prisma upgrades were not applied without compatibility validation.

## Reviewer Checklist

- [ ] Requirements and architecture scope are understood
- [ ] Foundation changes match the requested dependency-ordered MVP slice
- [ ] API liveness and readiness behavior is acceptable
- [ ] PostgreSQL, Redis, and Redpanda configuration is acceptable for local development
- [ ] Prisma schema and migration are consistent
- [ ] Unit and integration tests cover success and degraded/Not Found behavior
- [ ] Series fixtures, squads, points, and NRR calculation behavior are reviewed
- [ ] Demo routes are not represented as production-complete or official/live data
- [ ] CI migration, lint, build, and test steps execute successfully
- [ ] `.env` and private secrets are not committed
- [ ] CORS and production-origin configuration are planned before deployment
- [ ] Dependency vulnerabilities and upgrade implications are reviewed
- [ ] Docker migration/runtime checks are completed in a Docker-enabled environment
- [ ] External provider, OIDC, payment, and push decisions are tracked before the blocked implementation resumes
- [ ] PR scope is kept limited to foundation rather than unapproved product behavior
