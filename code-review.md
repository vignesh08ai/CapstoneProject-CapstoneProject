# CricWorldz Foundation Code Review

## Scope

Peer review of the foundation implementation against:

- [architecture.md](./architecture.md)
- [design-review.md](./design-review.md)
- [requirements.md](./requirements.md)
- [impl-plan.md](./impl-plan.md)

The review covered the API and web scaffold, infrastructure configuration, CI, Prisma schema/migration, package scripts, health behavior, and the implementation diff.

## Review Summary

The foundation and the current frontend demo routes build successfully. The API tests cover health behavior; frontend routes are statically generated and have been checked for expected content and not-found behavior. The peer review found four infrastructure/runtime risks that required code or configuration changes:

1. Redpanda external and internal Kafka listeners
2. Prisma migration validation in CI and setup
3. Working lint/type-check scripts
4. Separate liveness and readiness behavior

All four findings have been addressed in the implementation.

## Findings

### CR-01 — Redpanda Advertises an Unresolvable Broker Address

**Severity:** High

**Original issue:** Host-run applications used `localhost:9092`, while Redpanda advertised `redpanda:9092`, which is resolvable only inside the Compose network.

**Resolution:** Configured separate internal and external Kafka listeners:

- Internal: `redpanda:9092`
- External: `localhost:19092`

`.env.example` now uses `localhost:19092`.

**Status:** Resolved

### CR-02 — Prisma Migrations Were Not Applied or Validated

**Severity:** High

**Original issue:** Setup generated the Prisma client but did not apply migrations, and CI did not validate migration deployment.

**Resolution:**

- Added `npm run prisma:migrate`
- Updated setup documentation
- Added migration lock file
- Added PostgreSQL service, Prisma generate, and `prisma migrate deploy` to CI

**Status:** Resolved

**Validation note:** Docker is unavailable in the current review environment, so migration deployment against a live PostgreSQL container could not be executed here. Prisma schema validation passed.

### CR-03 — Lint Scripts Did Not Match the Installed Toolchains

**Severity:** Medium

**Original issue:** API ESLint configuration was missing, and Next.js `next lint` is not a reliable non-interactive command for this Next.js setup.

**Resolution:** Both workspaces now use TypeScript `--noEmit` as a non-interactive lint/type-check step. Root lint and CI execute the API and web checks.

**Status:** Resolved

### CR-04 — Health Did Not Check Dependencies

**Severity:** High

**Original issue:** `/api/health` always reported success even when PostgreSQL, Redis, or Kafka was unavailable.

**Resolution:**

- `/api/live` is a process liveness endpoint.
- `/api/health` is infrastructure readiness and returns HTTP 503 with dependency state when PostgreSQL, Redis, or Kafka is unavailable.
- Readiness unit tests cover successful dependency checks.

**Status:** Resolved

## Additional Observations

The following items are intentionally outside the foundation implementation scope:

- Provider and normalized live-event behavior are blocked by provider selection.
- OIDC and payment providers are blocked by vendor decisions.
- Notification delivery and entitlement logic are blocked until account and billing contracts exist.
- UR-05 through UR-08 frontend routes show fictional in-memory demo content only. They are not connected to authoritative feeds, rankings, a CMS, or persistent profile/search services.
- UR-09 controls update page-session state only; no authenticated preference is stored and no notification is delivered.
- Demo NRR uses completed sample fixtures, 2 points per win, 1 per tie/no-result, and full quota overs for all-out innings. These are illustrative and must not replace competition-specific production rules.
- Multi-AZ infrastructure and restore drills require deployed infrastructure.
- Real 4G/5G load and P95 latency testing cannot be performed on the foundation scaffold.

## Validation Performed

- API and web TypeScript checks: passed
- API unit and HTTP integration tests: 6 passed
- API build: passed
- Web production build, including `/series`, `/profiles`, `/rankings`, `/news`, and `/alerts`: passed
- Prisma schema validation: passed
- API `/api/live` and `/api/health` behavior: unit and HTTP integration tested
- Demo route content and unknown-series not-found behavior: checked locally
- Docker Compose runtime validation: not possible because Docker is unavailable in the current environment

## PR Readiness

The foundation is suitable for a PR if the PR scope explicitly excludes live scoring and account/provider functionality. It should not be presented as a production-ready platform.

## Checklist Evaluation

| Review Area | Evaluation | Notes |
|---|---|---|
| Correctness | Prototype only for UR-05–UR-09 | Demo pages provide simulated series, profile, ranking, news, and alert interactions. They do not fulfill the provider-backed production stories. |
| Security | Pass for current demo scope; production hardening required | Secrets remain excluded. Search and filters run locally; alerts accept only browser-local select/checkbox values and do not call a server. Real account authorization, input validation, CORS origin controls, and provider/payment security remain future work. |
| Error Handling | Partial | API readiness reports dependency failures and liveness is independent. Unknown series slugs return 404. Provider failures, missing provider fields, and backend domain errors are not implemented. |
| Test Coverage | Partial | API unit/integration suites cover health and 404; route smoke checks cover content. Browser interaction, NRR boundary cases, missing provider fields, and real alert-delivery races are not covered by automated UI tests. |
| Code Clarity | Pass | Controller, provider, health, liveness, and infrastructure names are descriptive and the current flow is easy to follow. |
| DRY Principle | Pass for current size | Infrastructure checks are small and intentionally separate. When domain APIs are added, shared validation, error, pagination, and provider-adapter helpers should be extracted rather than duplicated. |
| Dependency Safety | Blocked / findings remain | `npm audit --omit=dev` reports 6 vulnerabilities: 5 high and 1 moderate. Affected direct areas include Next/PostCSS and Prisma deepmerge/effect dependencies. No broad `npm audit fix --force` was applied because it proposes breaking Next and Prisma upgrades. |

## Dependency and Test Notes

- Direct installed versions include Next 15.5.29 and Prisma 6.19.3.
- Known advisories require major-upgrade evaluation: Next 16.5.1 and Prisma 7.10.1 are suggested by audit, but neither upgrade was applied without compatibility testing.
- The foundation test suite now also verifies Redis degradation through the readiness endpoint.
- UR-05 through UR-09 demo behavior and production gaps are summarized above and in [requirements.md](./requirements.md).
