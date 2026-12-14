# CricWorldz Foundation Code Review

## Scope

Peer review of the foundation implementation against:

- [architecture.md](./architecture.md)
- [design-review.md](./design-review.md)
- [requirements.md](./requirements.md)
- [impl-plan.md](./impl-plan.md)

The review covered the API and web scaffold, infrastructure configuration, CI, Prisma schema/migration, package scripts, health behavior, and the implementation diff.

## Review Summary

The foundation is buildable and the API unit tests pass. Four release risks identified by the review required code or configuration changes:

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
- Multi-AZ infrastructure and restore drills require deployed infrastructure.
- Real 4G/5G load and P95 latency testing cannot be performed on the foundation scaffold.

## Validation Performed

- API and web TypeScript checks: passed
- API unit tests: 2 passed
- API build: passed
- Web production build: passed
- Prisma schema validation: passed
- API `/api/live` and `/api/health` behavior: unit tested
- Docker Compose runtime validation: not possible because Docker is unavailable in the current environment

## PR Readiness

The foundation is suitable for a PR if the PR scope explicitly excludes live scoring and account/provider functionality. It should not be presented as a production-ready platform.

## Checklist Evaluation

| Review Area | Evaluation | Notes |
|---|---|---|
| Correctness | Partially meets foundation scope | The API health, liveness, web shell, infrastructure wiring, and initial schema are implemented. Live match, schedule, profile, ranking, editorial, account, alert, and subscription behavior are intentionally not implemented and remain blocked by the plan. |
| Security | Pass for current scope; hardening required | `.env`, private environment files, dependencies, build output, and logs are excluded or not introduced in source. `.env.example` contains placeholders and local-only Compose credentials only. No user-input endpoints exist yet. CORS and infrastructure configuration still require production origin and secret validation. |
| Error Handling | Needs more coverage | The readiness endpoint gracefully reports dependency failures and liveness remains independent. Missing-file/repository behavior is not applicable to the current foundation. API 404 behavior and user/API validation cases must be added before feature endpoints. |
| Test Coverage | Partial | Tests cover successful readiness and liveness plus Redis readiness degradation. Missing-field, 404, and provider-failure tests will only be applicable after domain endpoints and provider adapters exist. |
| Code Clarity | Pass | Controller, provider, health, liveness, and infrastructure names are descriptive and the current flow is easy to follow. |
| DRY Principle | Pass for current size | Infrastructure checks are small and intentionally separate. When domain APIs are added, shared validation, error, pagination, and provider-adapter helpers should be extracted rather than duplicated. |
| Dependency Safety | Blocked / findings remain | `npm audit --omit=dev` reports 6 vulnerabilities: 5 high and 1 moderate. Affected direct areas include Next/PostCSS and Prisma deepmerge/effect dependencies. No broad `npm audit fix --force` was applied because it proposes breaking Next and Prisma upgrades. |

## Dependency and Test Notes

- Direct installed versions include Next 15.5.29 and Prisma 6.19.3.
- Known advisories require major-upgrade evaluation: Next 16.5.1 and Prisma 7.10.1 are suggested by audit, but neither upgrade was applied without compatibility testing.
- The foundation test suite now also verifies Redis degradation through the readiness endpoint.
